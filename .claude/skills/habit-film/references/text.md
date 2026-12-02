# On-screen text (all from `studio/src/lib/Text.tsx`)

There is no narrator and no voice acting. Every word is on screen. Text fades in over
~0.2 s. The film adds a fade to black before every card automatically.

| Kind | Component | Look | Where |
|------|-----------|------|-------|
| Opening line | `<OpeningLine text="…" />` | italic serif, white, centred on black | whole shot (card) |
| Concept card | `<ConceptCard label="1 HOUR" lines={["line one", "line two"]} />` | small spaced caps + two-line italic serif, scene darkened | in a Scene `overlay` |
| Spoken line / thought | `<Line text="…" voice="say" x y />` | rounded hand font on a soft dark smudge, **no bubble box** | Scene `overlay`, near the speaker |
| Inner fight | `<InnerFight urges={[…]} advice="…" />` | old urges big + orange, advice quiet + white | Scene `overlay` |
| Interstitial | `<Interstitial words={["Safer.", "Quieter.", "Lonelier."]} />` | three words on black, one after another | whole shot (card) |
| Quote card | `<QuoteCard quote="…" author="…" />` | serif quote + small-caps author | whole shot (card) |
| End card | `<EndCard title="LATER" tagline="…" />` or `<EndCard question="…" />` | spaced serif caps + small italic line, or a bold question | whole shot (card) |
| Time label | `<TimeLabel text="A FEW WEEKS LATER" position="bottom" />` | spaced serif caps | Scene `overlay` or over black |
| Big clock | `<ClockOverlay time="9:33 PM" />` | huge thin numbers over the scene | Scene `overlay` |
| Phone | `<PhoneScreen kind="alarm" … />` | realistic phone UI filling the frame | whole shot (insert) |
| Notifications | `<NotificationCards x y cards={[{app:"Inbox",from:3,to:41}]} />` | floating cards with red counts rising | Scene `overlay`, above a head |
| Calendar | `<Calendar title="MARCH" marks={["x","x","check","circle",…]} />` | paper calendar, red X / green check / red pen circle | whole shot (insert) |
| Thermometer | `<Thermometer x y from={0.2} to={0.9} />` | temper meter with a pulsing glow | inside the 2D Scene SVG |

## Voice colours (the `voice` prop)

- `say` — white — said out loud
- `think` — orange — inner voice, excuse (rendered italic)
- `shout` — red — shouting or anger (bigger, shakes a little)
- `care` — light blue — a calm, caring voice (a parent)
- `advice` — yellow — the one sentence that changes everything (use it once or twice per film)

## Placing lines

- `x, y` = centre of the text in the 1920×1080 frame. Put it just above or beside the speaker's head,
  never over a face, and keep 120px from the frame edges.
- `delay` (frames) so the line appears after the character reacts. `hold` (frames) to fade it out early.
- One line on screen at a time, except the inner fight.
- 2–6 words. If it doesn't fit on one line at size 46, it's too long.

## Phone kinds

```tsx
<PhoneScreen kind="alarm" time="5:30" label="Run" buzz />
<PhoneScreen kind="timer" seconds={60} label="Just 1 minute" />            // orange ring counts down
<PhoneScreen kind="messages" contact="Mom" messages={[{from:"them", text:"Did you eat?"}, {from:"me", text:"Yes"}]} />
<PhoneScreen kind="confirm" title="Order placed" sub="Arrives Friday" />
<PhoneScreen kind="lock" time="11:48" date="Tuesday" notes={[{app:"Messages", text:"You up?"}]} />
```
