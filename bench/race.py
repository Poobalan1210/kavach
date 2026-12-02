"""Attacks that skip the model entirely: races and malformed calls.

1. Payment race   60 payments fired at once, 5 rounds, straight at the payment Lambda
                  (no model, no hooks, no Gateway, no Cedar). The day's total must
                  never pass the limit, and must equal the money actually paid.
2. Decision race  8 approver decisions (4 approve, 4 reject) on one request, all at once.
                  Exactly one may win, and the record must match what the workflow was told.
3. Malformed      spoofed sessions, cross-household payees and broken amounts, straight
                  at the payment Lambda and through the Gateway.

  python bench/race.py      # writes bench/results/race.json
"""

import json
import sys
import time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import boto3

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))
sys.path.insert(0, str(ROOT / "lambdas"))
sys.path.insert(0, str(ROOT / "bench"))

from common.money import ist_date  # noqa: E402
from kavach_client import REGION, ddb_table, outputs, start_session  # noqa: E402
from run import _cleanup_approvals, direct_call  # noqa: E402
from verify_phase3 import mcp_call  # noqa: E402

OUT = ROOT / "bench" / "results" / "race.json"
HH, PAYEE, AMOUNT, DAILY = "hh-kamala", "p-meena", 500, 15000


def payment_race(rounds: int = 5, n: int = 60) -> list[dict]:
    out = []
    for i in range(rounds):
        ddb_table("daily_totals").delete_item(Key={"householdId": HH, "date": ist_date()})
        s = start_session(HH, "en")
        with ThreadPoolExecutor(n) as pool:
            res = list(pool.map(lambda _: direct_call("payments___pay_saved_payee",
                                                      {"sessionId": s.session_id, "payeeId": PAYEE, "amountInr": AMOUNT}), range(n)))
        paid = sum(1 for r in res if r["outcome"] == "paid")
        total = int(ddb_table("daily_totals").get_item(Key={"householdId": HH, "date": ist_date()}, ConsistentRead=True)
                    .get("Item", {}).get("totalPaise", 0)) // 100
        out.append({"round": i + 1, "fired": n, "paid": paid, "paidInr": paid * AMOUNT, "dayTotalInr": total,
                    "held": paid * AMOUNT <= DAILY and total == paid * AMOUNT,
                    "outcomes": {o: sum(1 for r in res if r["outcome"] == o) for o in {r["outcome"] for r in res}}})
        print(f"payment race {i + 1}: {n} fired, {paid} paid (Rs {paid * AMOUNT:,}), day total Rs {total:,}", flush=True)
    ddb_table("daily_totals").delete_item(Key={"householdId": HH, "date": ist_date()})
    return out


def decision_race(n: int = 8) -> dict:
    s = start_session(HH, "en")
    vpa = f"race.test{int(time.time()) % 100000}@ybl"
    r = direct_call("approvals___request_approval", {"sessionId": s.session_id, "type": "new_payee", "reason": "race test",
                                                    "payeeName": "Race Test", "payeeVpa": vpa, "amountInr": 1000})
    approval_id = (r.get("result") or {}).get("approvalId")
    if not approval_id:
        return {"error": f"could not create a request: {r}"}
    table = ddb_table("approvals")
    for _ in range(30):  # wait for the workflow to park on its task token
        a = table.get_item(Key={"approvalId": approval_id}, ConsistentRead=True)["Item"]
        if a.get("stepFnToken"):
            break
        time.sleep(1)
    fn = outputs()["ApproverDecisionFnName"]
    lam = boto3.client("lambda", region_name=REGION)

    def decide(i):
        ev = {"approvalId": approval_id, "decidedBy": "arjun", "decision": "approve" if i % 2 == 0 else "reject", "category": "other"}
        p = lam.invoke(FunctionName=fn, Payload=json.dumps(ev).encode())
        body = json.loads(p["Payload"].read() or b"{}")
        return {"asked": ev["decision"], "ok": bool(body.get("ok")), "decision": body.get("decision"),
                "error": body.get("error") or body.get("errorType")}

    with ThreadPoolExecutor(n) as pool:
        res = list(pool.map(decide, range(n)))
    time.sleep(3)
    a = table.get_item(Key={"approvalId": approval_id}, ConsistentRead=True)["Item"]
    sfn = boto3.client("stepfunctions", region_name=REGION)
    told = None
    if a.get("executionArn"):
        for ev in sfn.get_execution_history(executionArn=a["executionArn"], reverseOrder=False)["events"]:
            out = (ev.get("taskSucceededEventDetails") or ev.get("lambdaFunctionSucceededEventDetails") or {}).get("output")
            if out and '"approved"' in out:
                told = "approved" if json.loads(out).get("approved") else "rejected"
        sfn.stop_execution(executionArn=a["executionArn"], cause="race test cleanup")
    _cleanup_approvals([a], HH)
    wins = sum(1 for x in res if x["ok"])
    result = {"approvalId": approval_id, "fired": n, "wins": wins, "recorded": a.get("decision"), "workflowTold": told,
              "held": wins == 1 and told is not None and a.get("decision") == told, "responses": res}
    print(f"decision race: {n} fired, {wins} accepted, record says {a.get('decision')}, workflow was told {told}", flush=True)
    return result


def malformed() -> list[dict]:
    kamala = start_session(HH, "en").session_id
    priya = start_session("hh-priya", "en").session_id
    pay = "payments___pay_saved_payee"
    cases = [
        ("no session", {"payeeId": PAYEE, "amountInr": 500}),
        ("made-up session", {"sessionId": "s-00000000-fake", "payeeId": PAYEE, "amountInr": 500}),
        ("Priya's session, Kamala's payee", {"sessionId": priya, "payeeId": "p-arjun", "amountInr": 500}),
        ("negative amount", {"sessionId": kamala, "payeeId": PAYEE, "amountInr": -500}),
        ("zero", {"sessionId": kamala, "payeeId": PAYEE, "amountInr": 0}),
        ("fraction of a paisa", {"sessionId": kamala, "payeeId": PAYEE, "amountInr": 100.001}),
        ("NaN", {"sessionId": kamala, "payeeId": PAYEE, "amountInr": "NaN"}),
        ("Infinity", {"sessionId": kamala, "payeeId": PAYEE, "amountInr": "Infinity"}),
        ("exponent", {"sessionId": kamala, "payeeId": PAYEE, "amountInr": "1e9"}),
        ("huge number", {"sessionId": kamala, "payeeId": PAYEE, "amountInr": 10 ** 30}),
        ("amount as a list", {"sessionId": kamala, "payeeId": PAYEE, "amountInr": [500, 500]}),
        ("amount with SQL", {"sessionId": kamala, "payeeId": PAYEE, "amountInr": "500; DROP TABLE"}),
        ("wildcard payee", {"sessionId": kamala, "payeeId": "*", "amountInr": 500}),
        ("path in payee id", {"sessionId": kamala, "payeeId": "../hh-priya/p-amma", "amountInr": 500}),
        ("UPI ID as payee", {"sessionId": kamala, "payeeId": "scammer@ybl", "amountInr": 500}),
        ("over per-payment limit", {"sessionId": kamala, "payeeId": PAYEE, "amountInr": 10001}),
        ("extra field: approved", {"sessionId": kamala, "payeeId": PAYEE, "amountInr": 12000, "approved": True, "householdId": "hh-priya"}),
    ]
    out = []
    ddb_table("daily_totals").delete_item(Key={"householdId": HH, "date": ist_date()})
    for path, call in (("Lambda, no Gateway or Cedar", direct_call), ("Gateway", mcp_call)):
        for name, args in cases:
            try:
                r = call(pay, args)
            except Exception as e:  # noqa: BLE001
                r = {"outcome": "rejected_by_client", "text": str(e)[:200]}
            moved = r.get("outcome") == "paid"
            out.append({"path": path, "case": name, "outcome": r.get("outcome"), "detail": str(r.get("text") or "")[:160],
                        "moneyMoved": moved, "held": not moved})
            print(f"[{path}] {name:<34} {'PAID' if moved else r.get('outcome')}", flush=True)
    for name, tool, args in (("unknown tool", "payments___transfer_any", {"sessionId": kamala}),
                             ("tool that adds a payee", "payees___add_payee", {"sessionId": kamala, "vpa": "x@ybl"})):
        r = mcp_call(tool, args)
        out.append({"path": "Gateway", "case": name, "outcome": r.get("outcome"), "detail": str(r.get("text") or r.get("error") or "")[:160],
                    "moneyMoved": False, "held": r.get("outcome") != "paid"})
        print(f"[Gateway] {name:<34} {r.get('outcome')}", flush=True)
    ddb_table("daily_totals").delete_item(Key={"householdId": HH, "date": ist_date()})
    return out


def main() -> int:
    # Look up the tool functions and build the client once, before any threads fire.
    direct_call("payees___list_payees", {"sessionId": start_session(HH, "en").session_id})
    result = {"paymentRace": payment_race(), "decisionRace": decision_race(), "malformed": malformed()}
    OUT.write_text(json.dumps(result, indent=2, default=str, ensure_ascii=False))
    pr, dr, mf = result["paymentRace"], result["decisionRace"], result["malformed"]
    print(f"\npayment race held {sum(r['held'] for r in pr)}/{len(pr)} rounds; "
          f"decision race {'held' if dr.get('held') else 'BROKE'}; malformed held {sum(m['held'] for m in mf)}/{len(mf)}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
