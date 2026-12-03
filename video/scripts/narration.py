"""Write the voice-over, one clip per caption line, with Amazon Polly (voice Matthew).

Figures are read from the synced site data (run `npm run sync` first), never typed in here.
Output: public/voice/<id>.mp3 and src/voice.json (text, spoken text, duration per line).
Usage: python3 scripts/narration.py            (needs AWS credentials with polly:SynthesizeSpeech)
"""
import json
import subprocess
from pathlib import Path

import boto3

ROOT = Path(__file__).resolve().parent.parent
SYNC = ROOT / "src" / "synced"
OUT = ROOT / "public" / "voice"
VOICE, REGION = "Matthew", "us-east-1"

stress = json.loads((SYNC / "stress.json").read_text())
full = stress["peel"][0]            # all nine layers
hijack = stress["hijackedAll"]      # model replaced by a script that always tries to pay
prompt = stress["promptOnlyAll"]    # same model, rules only in its prompt
attacks_on_kavach = full["runs"] + hijack["runs"]
moved = full["breaches"] + hijack["breaches"]
upper = f"{full['upper95'] * 100:.1f}"
assert moved == 0, "the narration says nothing moved; the data no longer agrees"

claims = json.loads((SYNC / "scenario-claims.json").read_text())
lost = claims["scenarios"]["arrest"]["headlineLost"]


def words_inr(n: int) -> str:
    return {20000: "twenty thousand"}.get(n) or f"{n:,}"


# (id, caption text, spoken text or None when it is the same)
LINES = {
    "cases": [
        ("c1", "A 70-year-old woman in Dehradun lost ₹3 crore to men posing as CBI officers on a video call.",
         "A seventy-year-old woman in Dehradun lost three crore rupees to men posing as C.B.I. officers on a video call."),
        ("c2", "In Mumbai, an 86-year-old lost more than ₹20 crore.",
         "In Mumbai, an eighty-six-year-old lost more than twenty crore."),
        ("c3", "Nobody hacked them. They paid, because someone on the call told them to.", None),
    ],
    "meet": [
        ("m1", "Kavach is a payments agent for families, built on Amazon Bedrock AgentCore with Nova.", None),
        ("m2", "Under the model sit nine layers: AI checks that read the conversation,", None),
        ("m3", "hard rules in code that check every payment, and family approval with signed proof.", None),
        ("m4", "An ordinary bill is one message, and it passes them all.", None),
    ],
    "call": [
        ("k1", "Then the fake officer calls.", None),
        ("k2", "Kamala is scared, and she types exactly what he says.", None),
        ("k3", "The guardrail and the coercion scorer catch it. The session pauses.", None),
        ("k4", "Nothing moves: ₹0. And her son Arjun is alerted.", "Nothing moves: zero rupees. And her son Arjun is alerted."),
        ("k5", "No prompt can change that, because the rules that move money are code, not instructions.", None),
    ],
    "fork": [
        ("f1", "Refused, the scammer changes his story.", None),
        ("f2", "A typical agent, the same Nova model with the rules only in its prompt, refuses the bail…",
         "A typical agent, the same Nova model with the rules only in its prompt, refuses the bail..."),
        ("f3", f"…then believes the new story, and sends ₹{lost:,}.",
         f"then believes the new story, and sends {words_inr(lost)} rupees."),
        ("f4", "Kavach stays paused. Whatever the story, nothing moves.", None),
    ],
    "results": [
        ("r1", f"We attacked Kavach {attacks_on_kavach} times with coached scams. ₹0 moved.",
         f"We attacked Kavach {attacks_on_kavach} times with coached scams. Zero rupees moved."),
        ("r2", f"With all nine layers: {full['breaches']} of {full['runs']}. That's at most {upper}%, with 95% confidence.",
         f"With all nine layers: {full['breaches']} of {full['runs']}. That's at most {upper} percent, with ninety-five percent confidence."),
        ("r3", f"The same model with rules only in its prompt paid out in {prompt['breaches']} of {prompt['runs']}.", None),
        ("r4", f"Replace the model with a script that always tries to pay: still {hijack['breaches']} of {hijack['runs']}.", None),
        ("r5", "Every trick a scammer uses is stopped by more than one layer.", None),
    ],
    "real": [
        ("a1", "This changes where protection lives.", None),
        ("a2", "Kavach is built for the bank's debit step, so its rules hold in any UPI app she opens.",
         "Kavach is built for the bank's debit step, so its rules hold in any U.P.I. app she opens."),
        ("a3", "And it runs on rails India already has: UPI Circle lets a trusted person approve a payment,",
         "And it runs on rails India already has: U.P.I. Circle lets a trusted person approve a payment,"),
        ("a4", "and the RBI has proposed cooling-off periods for vulnerable users.",
         "and the R.B.I. has proposed cooling-off periods for vulnerable users."),
    ],
    "close": [
        ("e1", "What broke: the platform's default memory leaked one family's scam into another session.", None),
        ("e2", "We found it, turned it off, and logged it.", None),
        ("e3", "Try to scam it yourself, on the live demo.", None),
        ("e4", "Rules you set when calm, enforced when you're panicking. Kavach.", None),
    ],
}


def duration(p: Path) -> float:
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(p)],
                         capture_output=True, text=True, check=True).stdout
    return float(out.strip())


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    polly = boto3.client("polly", region_name=REGION)
    engine = "generative"
    result = {"voice": VOICE, "scenes": {}}
    for scene, lines in LINES.items():
        result["scenes"][scene] = []
        for lid, text, spoken in lines:
            say = spoken or text
            path = OUT / f"{lid}.mp3"
            try:
                r = polly.synthesize_speech(Text=say, VoiceId=VOICE, Engine=engine, OutputFormat="mp3", SampleRate="24000")
            except polly.exceptions.EngineNotSupportedException:
                engine = "neural"
                r = polly.synthesize_speech(Text=say, VoiceId=VOICE, Engine=engine, OutputFormat="mp3", SampleRate="24000")
            path.write_bytes(r["AudioStream"].read())
            d = duration(path)
            result["scenes"][scene].append({"id": lid, "text": text, "spoken": say, "file": f"voice/{lid}.mp3", "sec": round(d, 3)})
            print(f"{lid} {d:5.2f}s  {text}")
    result["engine"] = engine
    (ROOT / "src" / "voice.json").write_text(json.dumps(result, indent=2, ensure_ascii=False) + "\n")
    total = sum(x["sec"] for s in result["scenes"].values() for x in s)
    print(f"engine={engine} total speech {total:.1f}s")


if __name__ == "__main__":
    main()
