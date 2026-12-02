# Story and script

Every film is about ONE habit people can't break: someone stuck in a loop, the moment
they notice it, and the slow, clumsy way out. No narrator, no voice acting — every word
is on screen. Films run **3 to 5.5 minutes**.

The story is the hard part. Spend real effort here before any code.

## Pick the habit

A good habit for this format:
- Almost everyone does it and feels a bit guilty (snapping at your kids, "I'll start Monday",
  phone at dinner, staying up late, saying "I have friends" when you don't, never calling back).
- It has a **visible loop** you can show with no narration (the same action, same place, again and again).
- It has a **small fix** a child could understand (one minute, one plate, close it at ten, say hello first).
- The cost lands on **another person** or a dream, not on a statistic.

Avoid: medical advice, diets and weight, addiction and recovery, money promises, self-harm,
violence. Keep it human and everyday. Write the habit as one line in `storyboard.json` → `"habit"`.

## The seven beats (always in this order)

| # | Beat | What happens | Typical length |
|---|------|--------------|----------------|
| 1 | Opening line | One italic serif sentence on black that names the trap. Under 9 words. Optional: a **concept card** right after (a named habit in small caps + a two-line definition). | 4–9s |
| 2 | The habit | The loop. 1–2 story shots, then a **montage** in the SAME framing (6–15 shots, ~1s each). The same short **excuse** comes back each time, in orange ("Maybe tomorrow?"). Clocks, alarms and calendars mark the repeats. | 30–60s |
| 3 | The failure | The cost lands: a crossed-out calendar, a child who stops asking, a daughter who turns away. Slow push-in. Then the **three-beat interstitial** on black: three one-word sentences ("Safer. Quieter. Lonelier."). | 20–40s |
| 4 | The outside voice | Someone simple and unexpected (shop clerk, barber, neighbour, a kid, a partner) gives ONE short sentence of advice, in **yellow**. It reverses the hero's belief: "Sometimes listening is the fix." | 15–30s |
| 5 | The clumsy try | He tries the small fix and almost slips back. Show the **inner fight**: the old urges loud and orange, the new advice quiet and white — at the same time. Then he does the small thing. | 30–60s |
| 6 | The payoff | It works over time: time labels ("A FEW WEEKS LATER"), a calendar turning green, seasons. Colour returns (warm, bright, sunset). End on someone else copying the good habit, or the person he hurt coming back. | 40–80s |
| 7 | End card | The habit in ONE word (spaced serif caps) + one short italic takeaway line. Or end on a question instead. | 4–5s |

Optional once per film: a **quote card** (see below).

## Script rules (seen in every film of the style)

1. **Most lines are 2–6 words.** Never more than ~8. A whole film has ~15–30 lines.
2. **Text colour = who is speaking**: white = said out loud · orange = inner voice or excuse ·
   red = shouting/anger · light blue = calm, caring voice (a parent) · yellow = the advice that changes everything.
3. **Excuses repeat.** The habit is shown through the same short excuse coming back.
4. **Advice is one short sentence** from a side character, usually the opposite of what the hero believes.
5. **The inner fight** is several lines at once (old urge loud and orange vs. new advice quiet and white).
6. **The three-beat interstitial** marks the low point: three one-word sentences on black.
7. **Time does the narrating**: alarms (5:30), dated phone screens, a big "9:33 PM" overlay, "MONDAY", "A FEW WEEKS LATER".
8. **Show, don't tell.** If a line explains a feeling, cut it and show it with eyes, posture, colour or a symbol.
9. **The loop and the payoff rhyme**: same framing, opposite result (red X's → green checks; alarm snoozed → alarm stopped).
10. **One plant, one payoff**: a small object early (a drawing, a shoe, a mug) comes back at the end.

## Quote cards

Only a real quote you can **verify** word for word with a source (book, page, or a reputable
quote archive). Write the source in that shot's `what` field. If you can't verify it, don't use it.
Never invent a quote or attach a famous name to words they didn't say.

## Write it down first

Before the storyboard, write `out/<slug>/story.md`:
- Habit (one line), title card word, opening line, optional concept card
- The cast (see characters.md)
- Each beat in 2–5 plain sentences, with the plant/payoff object and the almost-slip
- Every on-screen line, with its colour (say / think / shout / care / advice)
- The YouTube title: `<hook line> | An Animated Short Film`. The hook is a tension in under 7 words
  ("He Could Fix Anything. Except This.") or one word plus a number. Make up your own.

Read it back as a viewer: Is the loop clear with almost no words? Does the failure hurt?
Is the fix small? Does the ending rhyme with the loop? Fix it now — it's cheap here, expensive later.
