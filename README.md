# SplitKit — Who Owes Whom, Settled in Seconds

Five friends, one bill, no awkward maths. SplitKit splits group trip expenses fairly: log who paid for what, see who owes whom, and settle up in the fewest UPI transfers.

**Live:** https://abhiramunni.github.io/splitkit/

## What it does

- **Your trip, one card** — trip name, dates, a live countdown to the 19 Dec 2026 morning start, total spent and the fair share each. Edit the trip any time.
- **The group** — five people with avatar initials, what each paid, their share and their net balance. Tap a person to edit their name or add their UPI ID (the UPI ID is what makes the Pay button work).
- **Who is owed, who owes** — horizontal balance bars in plain words. Gold bars mean the group owes them; rust bars mean they owe the group.
- **Settle up — the fewest transfers** — a greedy minimal-transfer engine matches the biggest debt with the biggest credit, so five people settle in four payments instead of ten. Each transfer card has a **Pay via UPI** deep link (when the receiver's UPI ID is saved) or a **Copy payment details** button, and a **Mark settled** button that moves it to the settled list and recomputes everything live.
- **The expense ledger** — every expense grouped by day, with category, who paid, and the split ("Split 5 ways · ₹470 each"). Add, edit and delete expenses.
- **Unequal splits** — split equally by default, or switch to **Custom shares** and type the rupee amount each person owes. The shares must add up to the bill total — SplitKit checks before it saves.
- **Copy settlement summary** — one tap copies a WhatsApp-friendly text: total, fair share, each person's net, and the transfer list.
- **Plain-words guides** — six cards: how equal splitting works, custom shares, settling with UPI, paying for only some people, rounding to whole rupees, and settling before the trip ends.
- **Sample Ooty trip, removable** — seeded with the 19–20 Dec 2026 Ooty trip (5 friends, ₹17,250). **Remove sample trip** deletes only the sample-flagged people and expenses; your own entries survive. Two-tap **Erase everything** starts fresh.

## Details

- Single self-contained HTML file (plus two photos). No backend, no signup, no tracking — everything saves in `localStorage` on your device.
- Warm editorial design (ivory paper, espresso ink, bronze, amber and terracotta), Fraunces + Inter, cinematic balance-scale intro with tap-to-skip (quick on return visits), Ken Burns drift on the photos, 3-step onboarding coach.
- UPI links open your own UPI app; SplitKit never sees or moves any money.

## Files

- `index.html` — the app (photos embedded as base64 in the local build)
- `index-publish.html` — the published file (photos as repo-root `splitkit-hero.webp` / `splitkit-flatlay.webp`)
- `qa-test.js` — 126 headless jsdom assertions (all passing)
- `splitkit-hero.webp` / `splitkit-flatlay.webp` — AI-generated warm-editorial photos
- `favicon.svg`, `.nojekyll`, `LICENSE` (MIT), `MANIFEST.txt`, `404.html`, `robots.txt`

## Seed numbers (hand-checked, 7 Dec 2026)

A note on the fuel line: the original brief listed Fuel at ₹2,340, which makes the five expenses sum to ₹17,240, not ₹17,250. The app rounds Fuel up to ₹2,350 so the total is exactly ₹17,250 and the fair share is exactly ₹3,450 each — matching the trip plan (fuel is an estimate either way).

- Expenses (all split 5 ways): Fuel ₹2,350 (Abhi), Stay ₹4,000 (Arun), Food ₹8,000 (Vivek), Tolls & parking ₹400 (Sanjay), Tickets ₹2,500 (Deepak). Total ₹17,250 (2,350 + 4,000 + 8,000 + 400 + 2,500). Fair share ₹3,450 each.
- Paid: Abhi ₹2,350, Arun ₹4,000, Vivek ₹8,000, Sanjay ₹400, Deepak ₹2,500.
- Net (paid − share): Abhi −₹1,100, Arun +₹550, Vivek +₹4,550, Sanjay −₹3,050, Deepak −₹950. Debtors total ₹5,100 = creditors total ₹5,100 (balanced, no rounding gap — every seed expense divides evenly by 5).
- Settle-up (greedy, biggest debtor to biggest creditor): Sanjay pays Vivek ₹3,050; Abhi pays Vivek ₹1,100; Deepak pays Vivek ₹400; Deepak pays Arun ₹550. Four transfers, ₹5,100 total.
- Day groups: Sat 19 Dec ₹14,350 (2,350 + 4,000 + 8,000); Sun 20 Dec ₹2,900 (400 + 2,500).
- Per-expense shares: Fuel ₹470, Stay ₹800, Food ₹1,600, Tolls ₹80, Tickets ₹500 each.
- Rounding rule: an equal split rounds each share to the nearest rupee and the leftover rupees go to the payer's share, so shares always add up exactly to the bill. (Checked in QA: ₹100 split 3 ways gives ₹34 / ₹33 / ₹33.)
