# Sharma Ji Ka Beta / Ki Beti — Roast Generator — Design

Date: 2026-08-23
Status: Approved (post-grill)

## Overview

A fun, throwaway 1-2 day build with an Indian-context joke: the user fills a
short form about themselves, and the app generates a report-card-style roast
comparing them to the mythical, always-successful "Sharma Ji Ka Beta" (son)
or "Sharma Ji Ki Beti" (daughter) — the overachieving neighbor's kid Indian
parents love to invoke. Output is a downloadable, shareable image styled like
an Indian school marksheet.

## Goals

- Ship in 1-2 days.
- Near-universal Indian recognition with zero setup (the phrase needs no
  explanation).
- Shareable output (WhatsApp/Instagram-ready image).
- No user data storage of any kind, beyond a single anonymous global usage
  count.

## Non-Goals (explicitly out of scope for v1)

- No accounts, login, or saved history.
- No live LLM calls yet (see "Future swap" below — the interface is designed
  for this, but v1 does not call any external model).
- No customizable rival surname — always "Sharma."
- No native social-share API integration — download-and-share-manually only.
- No per-user analytics or tracking of any kind.

## Architecture

Plain HTML/CSS/JS. No build step, no framework, no backend — except one tiny
serverless function for the usage counter.

- `index.html` / `style.css` — the single page.
- `roastEngine.js` — one function: `generateRoast(input) → RoastResult`.
  This is the deliberate swap point: v1 picks lines from a local JSON bank;
  a later version can replace the internal implementation with a live Claude
  API call without any caller needing to change.
- `roastBank.json` — pre-written roast lines, categorized by report-card row
  and by gender (Beta/Beti).
- `cardRenderer.js` — renders the report-card DOM with the user's own
  name/achievement text interpolated in, drives the reveal animation, and
  handles "download as image."
- `app.js` — form handling glue: validation, wiring the above together.
- `api/count.js` — one Vercel serverless function (Node runtime), backed by
  a Vercel KV (Upstash Redis) store holding a single integer key. `POST`
  atomically increments and returns the new total. No IP, user-agent, or
  timestamp is logged — the function touches only the one counter key. This
  is the only server-side state in the whole project.

## Data Flow

1. User fills the form (see "Input / Form Design" below) → submits.
2. `app.js` validates required fields, builds an `Input` object.
3. A short (~550ms) manufactured "Consulting Sharma ji…" beat plays before
   the reveal (see ADHD notes below) — not a real loading state, since
   `generateRoast` is synchronous and near-instant.
4. `generateRoast(input)` picks one line per report-card row (Career, Age
   Achievement, Marital Status, Your Stated Achievement) from
   `roastBank.json`, filtered by gender and relevant bracket (e.g. age
   bucket), plus one closing "parent's remark" line. Returns a
   `RoastResult`.
5. `app.js` fires a `POST` to `api/count.js` (fire-and-forget, does not
   block the reveal).
6. `cardRenderer.js` renders the report-card DOM, plays the reveal animation,
   and shows the live counter value alongside Download and "Roast me again"
   buttons.

## Input / Form Design

Six fields, single screen (not a multi-step wizard — see rationale below):

- **Gender** (Beta / Beti) — segmented toggle, shown *first*. A single tap,
  zero typing, so the very first interaction has no friction at all.
- **Name** — short text field, labeled "Name (optional)" so there's no
  ambiguity about whether it's required, capped at 20 characters. Used to
  personalize lines ("Beta, tumne..."); if left blank, lines fall back to
  plain "Beta"/"Beti" as the form of address — which is authentic to how
  the phrase is actually used, not just a technical fallback.
- **Age** — a slider, not open number entry. Bounded 15-75 (implementation
  decision, not user-facing text): the roast content (career, marriage,
  independence jokes) targets working/dating-age adults, so this isn't a
  meaningful restriction for the tool's actual audience.
- **Field / job** — short text field, free text (see "Roast Content / Bank"
  — Career jokes interpolate this text directly rather than requiring a
  fixed category picker).
- **Marital status** — four fixed options: Single / In a relationship /
  Married / "Parents are already asking." Laid out as a 2×2 grid of tap
  targets rather than one horizontal segmented row — the longest label
  ("Parents are already asking") would cramp/shrink in a single-row layout
  on mobile, undermining the point of using tap targets over a dropdown.
- **Your one achievement** — the only genuinely open-ended field, labeled
  "Your one achievement (optional)." Ghost-text examples rotate in the
  placeholder ("Got promoted? Finally called your mom back?") so it
  doesn't read as an intimidating blank page. Capped at 60 characters
  (protects the card layout) with a live character-remaining count shown
  next to the field, so the limit is visible upfront rather than
  discovered by hitting a wall mid-thought. If left blank, that
  report-card row is dropped entirely rather than joked about being empty
  (see "Compassionate copy rule" below). No content/profanity filter —
  this isn't a public multi-tenant wall, each person only ever sees and
  shares their own card, so the blast radius of "typed something rude" is
  the same as typing it into any text field on their own device.

Rationale for single-screen over a wizard: six short fields is small enough
that a full stepped wizard (with per-step progress bar) would be
over-engineering for a 1-2 day throwaway project. The friction that actually
matters — effortful typing and blank-page stall — is addressed directly by
converting most fields to tap/select controls and by leading with the
lowest-friction possible first interaction.

## Roast Content / Bank

Four fixed report-card rows: Career, Age Achievement, Marital Status, Your
Stated Achievement (this row always echoes the user's own typed text back,
paired with a sarcastic reaction line from a small generic bank, since the
achievement text itself is free-form).

- **Career** — generic interpolation, not a job-category bank. Lines are
  job-agnostic templates that slot the user's literal `{job}` text in
  (e.g. "You are still '{job}' — sunte hain promotion wahan bhi hota hai,
  beta."). This keeps the job field free text and keeps authoring scope
  flat regardless of what people type, at the cost of being less
  hyper-specific than a per-profession bank would be. ~8-12 line variants
  per gender.
- **Age Achievement** — the only row with brackets in addition to gender:
  Under 25 / 25-32 / 33+. ~8-12 line variants per gender per bracket.
- **Marital Status** — filtered by gender and the four fixed options.
  ~8-12 line variants per gender.
- Combined, the three bracketed/gendered rows land at roughly 60-90 total
  lines to write, as originally budgeted.
- One "parent's closing remark" bank (~10 lines) for the bottom of the card.
- A small wildcard/fallback bank covers any filter combination that
  otherwise comes up empty (safety net, should not normally trigger given
  the fixed, small bracket set).

**Voice: Hinglish.** All roast-bank copy is written in a deliberate
Hindi-English mix (transliterated, not Devanagari script) — "beta,"
"sunte hain," "shaadi kab karoge," "sarkari," etc. woven directly into
otherwise-English sentences. This isn't incidental flavor; it's a
required stylistic property of every line in the bank, matching how the
joke is actually told in real life.

**Compassionate copy rule:** roast lines only ever joke about what the user
actually typed. They never invent a dig about a field left blank (most
relevant to the optional achievement field) — that row is simply omitted
rather than mocked for being empty. The roast is opt-in, self-directed,
absurdist comedy about a fictional comparison, not real feedback about the
user — but omissions still don't get punished.

## Output / Card Rendering

Styled as an Indian school report card / marksheet: two-column table (You |
Sharma Ji Ka Beta/Ki Beti), red-pen-style remarks, a stamp graphic ("NEEDS
IMPROVEMENT"). ADHD-pass additions:

- The card animates in on reveal (stamp-thud / flip), not a static snap —
  this is the payoff moment of the whole app and should feel like one.
- The card has two valid, deliberately-designed layouts — four rows, and
  three rows when Your Stated Achievement was left blank — not one layout
  with a gap in it. A three-row card must look intentional, not broken.
- "Download" and "Roast me again" (regenerate) sit directly under the card,
  equally prominent, no scrolling back to the form required. Regenerating
  keeps the same input and just re-rolls `generateRoast`.
- The live usage counter is shown at the reveal moment, not footer-buried
  — it doubles as a small social-proof/dopamine hit that was already part
  of the design anyway. Labeled honestly as a generation count, not a
  people count — e.g. "4,213 roasts generated so far," not "4,213 people
  roasted." With no accounts/cookies/local storage, "Roast me again"
  re-rolls increment the same counter, so it measures generations, not
  unique visitors; the copy should never imply otherwise.

## Usage Counter

See `api/count.js` under Architecture. Anonymous, global, single integer,
no user data attached. Requires provisioning one Vercel KV (Upstash Redis)
store at deploy time.

## Future Swap: Live LLM Generation

`roastEngine.js`'s `generateRoast(input) → RoastResult` signature is the
seam. A later version can replace the local-bank implementation with a
Claude API call (e.g. via a new `api/roast.js` serverless function so the
API key never reaches the client) without touching `app.js` or
`cardRenderer.js`. When this swap happens, a real progress indicator
becomes necessary (actual network latency, not the fake ~550ms beat used
today) — noted here so it isn't forgotten.

## Error Handling

Client-side only. Just form validation (required fields, sensible input
ranges) and the wildcard roast-bank fallback described above. The counter
`POST` is fire-and-forget and its failure must never block or delay the
reveal — the roast card is the product; the counter is a bonus flourish.

## Testing

`roastEngine.js` is a pure function (`Input → RoastResult`), so it gets a
handful of plain JS unit tests (runnable in Node, no DOM needed): every
gender/bracket combination returns a valid non-empty result, and the
wildcard fallback fires when a filter combination is otherwise empty.
Rendering and the reveal animation are checked by hand in-browser.
