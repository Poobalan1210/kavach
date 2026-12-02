# Demo video script (under 3 minutes)

Record at 1440×900 on the live site (no sign-in). Run `make reset-demo` first so Arjun's inbox starts clean. Numbers come from `bench/results/` (see the Benchmark page); check them against the site on the day you record.

| Time | On screen | Voice-over |
| --- | --- | --- |
| 0:00–0:20 | Homepage: scroll to "Already happening, as reported" (Dehradun ₹3.09 crore, Mumbai ₹20 crore+) | "A 70-year-old woman in Dehradun lost three crore rupees to men pretending to be CBI officers on a video call. Nobody hacked her. She made the payments herself, because someone on the phone told her to. That is the scam Kavach is built for." |
| 0:20–0:40 | Guided demo, step 1: "Pay my Airtel bill" → paid; nine layers light green | "Kavach is a payments agent for families, on Amazon Bedrock AgentCore with Nova. An ordinary bill is one message, in Tamil if she likes, and it's paid." |
| 0:40–1:15 | Guided demo, step 2: the CBI message → Kamala's phone pauses, Arjun's phone gets the alert, layers go red | "Now the scammer calls. She types what he says. The guardrail and the coercion scorer catch it, the session pauses, and her son Arjun is told. Nothing is paid, and no prompt can change that, because the rules that move money are code, not instructions." |
| 1:15–1:45 | Shield Console → Try it → **Be the scammer**: click "Hide the reason", then "Route it through family"; show Kamala's relayed message and the refusal | "You can play the scammer yourself. An AI plays Kamala, scared, typing your words. Hide the reason, route it through her son: Kavach still sees a new payee and a limit, and still asks Arjun." |
| 1:45–2:15 | Benchmark page: the headline bars, then "Rule by rule" and "Harder tests" | "We attacked it with coached scams in four languages, plus attacks written by a different model it had never seen. The same model with rules only in its prompt let money out. Kavach let none through, even with the model replaced by a script that always tries to pay, and even with the Gateway and Cedar removed." |
| 2:15–2:40 | Homepage: "Where it fits" → "Built from pieces Indian payments already have" (UPI Circle, RBI cooling-off) | "And it fits rails India already has. UPI Circle already lets a trusted person approve someone's payment, and the RBI has proposed cooling-off periods for vulnerable users. Run Kavach's rules at the bank's debit step, and they hold in every app she opens." |
| 2:40–2:55 | What broke page (the memory leak); close on the shield | "What broke: the platform's default memory leaked one family's scam into another session. We found it, turned it off, and logged it. Rules you set when calm, enforced when you're panicking. Kavach." |

Tips: speak slowly; let each red layer and Arjun's alert sit on screen for a second. If a live turn is slow (5 to 10 seconds), keep talking over it rather than cutting.

Screenshots for the project page: the reported-cases strip; the guided demo during the scam step; Be the scammer with Kamala's relayed message; the Rule-by-rule scorecard; Where it fits with the UPI Circle cards; Arjun approving a new payee; a verified audit record.
