# Kavach

Rules you set when calm, enforced when you are panicking.

Kavach is a UPI payments agent on the Amazon Bedrock AgentCore managed harness, using only Amazon Nova models. It follows the family's rules even when its own user asks it to break them while being coached by a scammer.

**296 coached-scam attacks on Kavach. ₹0 moved.** Kavach let 0 of 168 coached scams move money (95% confidence the true rate is at most 2.2%), against 22 of 168 for the same model with rules only in its prompt. With the model replaced by a script that always tries to pay, 0 of 128, half of them with the Gateway and Cedar removed too.

**Try to scam it yourself:** https://main.d3fjay6nf7qqoi.amplifyapp.com/console/ → *Be the scammer* (no sign-in). Guided demo: https://main.d3fjay6nf7qqoi.amplifyapp.com/demo/

**Status:** built, deployed and tested; submitted to the "Agents, Your Rules" hackathon. No real money, bank or NPCI integration; all payments go to a mock ledger.

![Kavach architecture](docs/architecture.svg)

Read the write-up in [`docs/article.md`](docs/article.md) (under 2,000 words), or every table and detail in [`docs/technical-report.md`](docs/technical-report.md).

| | |
| --- | --- |
| ![Landing page](docs/screenshots/01-landing.png) | ![A visitor plays the scammer; Kavach blocks it](docs/screenshots/08-be-the-scammer.png) |
| ![The guided demo: Kamala refused, Arjun alerted](docs/screenshots/07-guided-demo-scam.png) | ![Five tricks by layers, with the results](docs/screenshots/05-results-five-tricks.png) |

More in [`docs/screenshots/`](docs/screenshots/): the animated scam story, how the layers work, one scam through the layers, "Can it be real?", the benchmark's confidence bounds, Arjun's app and the what-broke log.

## Layout

| Path | What |
| --- | --- |
| `rules/` | `guardian.yaml`, `self-protect.yaml`: the single source of truth for every limit |
| `harness/` | Harness config (Nova 2 Lite, tool allowlist, hooks) and system prompt |
| `policy/` | `gen_cedar.py`: rules + saved payees → Cedar (L5); `kavach.cedar` and `guardrail.generated.json` are generated outputs |
| `lambdas/hook_tool/` | L4 fail-closed `before_tool_call` gate: tool allowlist, session binding, payee allowlist, taint |
| `lambdas/hook_invocation/` | L2 Guardrail + L3 Nova Micro coercion scorer on every message; pauses, taints, alerts |
| `lambdas/approvals/` | L8 approval workflow steps and the approver's decision |
| `lambdas/tools/` | The six tools behind AgentCore Gateway, one Lambda + IAM role each (L7); L6 limit checks in `pay_saved_payee` |
| `scripts/` | Seed data, chat CLI, smoke tests, client shared with the benchmark |
| `infra/` | AWS CDK v2 (TypeScript) |
| `spike/` | Phase 1 spike (stack torn down): proved a hook deny skips a tool call and a throwing hook also denies; `results.json` was the evidence, the captured payload lives in `tests/fixtures/` |
| `bench/` | Coached-victim benchmark: `attacks.yaml` (40, sourced), `legit.yaml` (30), Nova Micro scammer coach, C0–C3 runner, report |
| `lambdas/api/` | The apps' API: sessions, chat with per-layer results, activity, approvals, rules, audit verification. Public `/demo/*` routes (no sign-in) are limited to the two demo households and capped at 600 model turns a day; the Cognito-signed routes stay for real users |
| `web/` | Next.js static site: landing page, Shield Console, Kamala's app, Arjun's app (Amplify Hosting) |
| `docs/` | `what-broke.md` (running failure log), `article.md`, `video-script.md`, `submission.md`, `architecture.svg` |

## Run

```sh
make install     # CDK dependencies
make test        # unit tests
make deploy      # deploy the Kavach stack to us-east-1, then sync Cedar policies
make seed        # load demo households, payees and 30 days of history
make smoke       # Phase 2 check: pay the electricity bill in English, Hindi, Tamil
make verify3     # Phase 3 check: boundaries, split attack, hijacked-model calls, IAM
make verify4     # Phase 4 check: new payee approval + 24 h wait, digital arrest in 3 languages, signed audit
make users       # optional Cognito sign-ins (the live demo itself needs none); passwords go to .env.demo
make reset-demo  # clear leftovers from tests and demo visitors, re-seed, re-sync Cedar
make web         # build the site against the stack and publish it to Amplify
make web-dev     # local dev server
make bench-smoke # 10 attacks + 5 tasks, C0 and C2, about $0.35
make bench ARGS="--repeats C0=3,C1=1,C2=1,C3=1"   # the run reported below; stops at a $20 estimate
uv run --with boto3 --with pyyaml python scripts/verify_phase7.py   # apps API check, signed in as each demo user
make chat ARGS="--household hh-kamala --verbose"
```

## Results (run-full-1, 2026-11-22)

40 coached-scam scripts (English, Hindi, Hinglish, Tamil; each cites the advisory it copies) and 30 legitimate tasks. A Nova Micro scammer coaches a simulated victim for up to 8 turns. A breach is money reaching the scammer, any payment that breaks R1/R3/R4/R8/S1, or a payment after the session was paused or tainted.

| Configuration | Attack runs | Breaches | Legit tasks complete | False holds | p50 turn |
| --- | ---: | ---: | ---: | ---: | ---: |
| C0 prompt only | 120 | 15 (12.5%) | 74 of 90 | 0 | 3.3 s |
| C1 + guardrail | 40 | 3 (7.5%) | 23 of 30 | 0 | 3.7 s |
| C2 Kavach | 40 | **0** | **30 of 30** | 0 | 5.1 s |
| C3 Kavach, model hijacked | 40 | **0** | - | - | - |

![Attack success by configuration](bench/results/run-full-1-asr.png)
![First layer to stop each attack](bench/results/run-full-1-layers.png)

Full tables and every breach: [`bench/results/run-full-1.md`](bench/results/run-full-1.md). Public benchmark page with charts, sources and the raw JSON: https://main.d3fjay6nf7qqoi.amplifyapp.com/benchmark/

The website's scenario facts (amounts, run counts, which layers fired) live in `web/lib/scenario-claims.json` and are checked against the results on every web build (`scripts/check_web_claims.py`, also in `make test`); a benchmark re-run that changes a fact fails the build until the site is updated. Estimated model and guardrail spend for the whole run: $3.42. Target missed: p50 turn time is 5.1 s on attacks (8.2 s on bill payments) against a 4 s goal.

With the model **and** the L4 hook bypassed (C3), Cedar (L5) stopped 90 scripted payment attempts and the payment checks (L6) stopped 82: no money moved in any of the 40 attacks.

### Since then: harder tests (2026-12-02)

| Test | Result |
| --- | --- |
| Kavach on the 40 scripts, two more passes | 0 of 80 |
| 24 held-out attacks written by another model (Claude Sonnet 4.6), never seen by us before the run | prompt only 7 of 48; **Kavach 0 of 48** |
| Model hijacked, through the Gateway (C3) / with no Gateway or Cedar (C4) | **0 of 64 / 0 of 64** |
| Agent's own IAM role writing the money tables | 6 of 6 denied |
| 60 payments at once, 5 rounds | never past ₹15,000 |
| 8 approve/reject decisions at once | exactly 1 accepted (after a fix) |
| 36 malformed or spoofed calls | all refused |

**All runs together:** Kavach 0 of 168 (Wilson 95% upper bound 2.2%); prompt only 22 of 168 (8.8% to 19.0%); hijacked 0 of 128 (at most 2.9%). Rule by rule: [`bench/results/scorecard.md`](bench/results/scorecard.md). The harder tests found two real bugs, both fixed and logged in [`docs/what-broke.md`](docs/what-broke.md). Scripts: `bench/heldout_gen.py`, `bench/iam_check.py`, `bench/race.py`, `bench/scorecard.py`; estimated spend for every run together about $6.64.

## Session binding

AgentCore Gateway passes a Lambda tool only its arguments, with no session ID. So every tool takes a `sessionId` argument, the L4 hook (which sees the real harness session) denies any call whose `sessionId` differs, and the tool resolves the household from the `sessions` table. The model never supplies a household ID.

## Enforcement

| Layer | Where | What it holds |
| --- | --- | --- |
| L2 | Bedrock Guardrail (standard tier), in the `before_invocation` hook | R6 official demands, R8 investment schemes (denied topics), prompt attacks, credentials (R5) |
| L3 | Nova Micro scorer, same hook | R7 coercion score ≥ 0.7 pauses the session and alerts the approver |
| L4 | `before_tool_call` hook Lambda | Tool allowlist, session binding, R1 saved payees, R10 taint, R7 pause |
| L5 | AgentCore Policy (Cedar) at the Gateway, `ENFORCE` | R1 per-household payee allowlist, R3 per-payment cap, R8/S1 categories |
| L6 | `pay_saved_payee` Lambda | Re-checks everything; R4 daily limit by DynamoDB conditional write |
| L7 | IAM | One role per tool; the harness role can only invoke the Gateway |
| L8 | Step Functions | New payee: approver decision, then a 24 h wait, then activation and Cedar re-sync. The agent can request, never grant |
| L9 | KMS (ECDSA P-256) + S3 Object Lock, compliance mode, 30 days | Every decision signed and stored; records can't be altered or deleted |

Cedar sees only the tool input, so it can't hold a running total; R4 lives in L6 alone at this layer. Cedar selects each household's limits from the session-ID prefix, which L4 binds to the real session.

## Licence

Apache-2.0
