# Sharma Ji Ka Beta / Ki Beti Roast Generator — Spec

> Synthesized from the design doc at
> `docs/superpowers/specs/2026-08-23-sharma-ji-ka-beta-design.md` and the
> glossary at `CONTEXT.md`. Not published to an issue tracker — none is
> configured for this repo. Run `/setup-matt-pocock-skills` first if you
> want this filed as a ticket with a `ready-for-agent` label.

## Problem Statement

I want a small, fun, throwaway project to build with Claude Code over a day
or two — something rooted in Indian culture that people will instantly get
and want to share, with zero setup cost for either the builder or the
visitor: no accounts, no data collection, nothing that outlives the joke
itself.

## Solution

A single-page web app: a visitor fills a short form about themselves and
instantly gets back a comedic "report card" comparing them to "Sharma Ji Ka
Beta" (or "Ki Beti") — the mythical, always-successful neighbor's kid every
Indian parent invokes to guilt-trip their own. The card is styled like an
Indian school marksheet and downloads as a shareable image. Written in a
deliberate Hinglish voice. No account, no history, no data stored beyond one
anonymous global "roasts generated" count.

## User Stories

1. As a visitor, I want to pick Beta or Beti with a single tap, so that the
   very first thing I do costs no thought or typing.
2. As a visitor, I want my name field to be clearly marked optional, so I
   don't stall wondering if I have to fill it in.
3. As a visitor who skips the name field, I want the roast to still address
   me as "Beta"/"Beti," so the joke doesn't break just because I skipped a
   field.
4. As a visitor, I want to set my age with a slider, so I don't have to type
   a number.
5. As a visitor, I want to type my job/field freely, so I'm not stuck
   picking from a category list that might not fit me.
6. As a visitor, I want to pick my marital status from four clear tap
   targets laid out so none of them get cramped or truncated on my phone.
7. As a visitor, I want an optional field to brag about one real
   achievement, with example prompts showing me what kind of thing counts,
   so a blank text box doesn't intimidate me into skipping it.
8. As a visitor typing my achievement, I want to see how many characters I
   have left, so I'm not cut off mid-sentence without warning.
9. As a visitor who leaves the achievement field blank, I want that row
   just left out of my card rather than mocked for being empty, so the
   humor never becomes actual shame.
10. As a visitor, I want the roast lines to mix Hindi and English the way
    people actually talk, so it reads as genuinely funny, not generic.
11. As a visitor, I want a brief, funny "processing" beat before my result
    appears, so the reveal feels like something happened for me, even
    though generation is instant.
12. As a visitor, I want the result card to animate in, so the reveal feels
    like a payoff, not a page refresh.
13. As a visitor, I want a "Roast me again" button right under my result, so
    I can re-roll instantly without scrolling back up to the form.
14. As a visitor, I want to download my card as an image with one tap, so I
    can share it on WhatsApp or Instagram without a screenshot workaround.
15. As a visitor, I want to see a running count of how many roasts have been
    generated, so I get a small sense of "everyone's doing this."
16. As a visitor, I want assurance that none of my personal input is stored
    anywhere, so I can type freely without worrying about privacy.
17. As the builder, I want the roast-generation logic behind one pure
    function, so I can swap the local template bank for a live LLM call
    later without touching the form or the rendering code.
18. As the builder, I want the roast content organized by report-card row,
    gender, and (where relevant) bracket, so authoring stays bounded and
    consistent instead of open-ended.
19. As the builder, I want the usage counter to store nothing but a single
    integer, with no per-visitor identifier of any kind, so "no user data"
    is actually true, not just implied.
20. As the builder, I want the counter's failure mode to never block or
    delay the reveal, so a flaky network call can't break the actual
    product.
21. As a future maintainer, I want the age brackets, marital status options,
    and job-interpolation approach documented in one place, so I know
    exactly what content needs to exist before I can add a new bracket or
    category.

## Implementation Decisions

- **Modules:** `roastEngine.js` (pure `generateRoast(input) -> RoastResult`,
  the sole seam and the swap point for a future live-LLM version),
  `roastBank.json` (content, organized by report-card row → gender →
  bracket where applicable), `cardRenderer.js` (DOM rendering of the
  report card, in two valid layouts — four rows, and three rows when the
  achievement row is dropped — plus the reveal animation and
  download-as-image), `app.js` (form handling, validation, the fake
  processing beat, wiring the above together), `index.html` / `style.css`
  (the single-screen form and page shell), `api/count.js` (one Vercel
  serverless function backed by a Vercel KV/Upstash Redis store holding a
  single integer key).
- **`generateRoast` interface:** takes an `Input` (gender, optional name,
  age, job text, marital status, optional achievement text) and returns a
  `RoastResult` — one selected line per report-card row (up to four) plus
  one closing "parent's remark" line.
- **Report-card rows:** Career (generic `{job}` text interpolation, no
  category picker), Age Achievement (brackets: Under 25 / 25-32 / 33+),
  Marital Status (four fixed options: Single / In a relationship / Married
  / "Parents are already asking"), Your Stated Achievement (echoes the
  user's own text, omitted entirely if left blank).
- **Content volume:** ~8-12 line variants per gender for each of the three
  bracketed/gendered rows (~60-90 lines total), a ~10-line closing-remark
  bank, and a small wildcard/fallback bank for any otherwise-empty filter
  combination.
- **Voice:** all roast-bank copy is deliberately Hinglish — transliterated
  Hindi words and phrases woven into English sentences — as a required
  stylistic property, not incidental flavor.
- **Field constraints:** Name optional, 20-char cap, falls back to plain
  "Beta"/"Beti" if blank. Achievement optional, 60-char cap with a live
  character-remaining counter, no content/profanity filter (single-user
  card, not a public wall). Marital status rendered as a 2×2 grid of tap
  targets, not a single-row segmented control, so the longest label doesn't
  cramp on mobile.
- **`api/count.js` contract:** `POST` atomically increments the one stored
  integer and returns the new total; nothing else (no IP, user-agent, or
  timestamp) is logged. This is the only server-side state in the project.
- **Counter semantics/labeling:** the counter measures roast generations
  (including "Roast me again" re-rolls), not unique visitors — copy must
  say "roasts generated," never imply a people-count, since no per-visitor
  tracking exists to back that claim.
- **Architecture:** plain HTML/CSS/JS, no build step, no framework, no
  backend beyond the one counter function.
- **Future swap:** a later version can replace `roastEngine.js`'s internals
  with a Claude API call (via a new `api/roast.js` function, so the API key
  never reaches the client) without changing `app.js` or `cardRenderer.js`.
  A real progress indicator becomes necessary only at that point.

## Testing Decisions

- Good tests here check `generateRoast`'s external behavior — given an
  `Input`, it returns a valid, non-empty `RoastResult` — not the internal
  random-selection mechanism or exact line content.
- Only `roastEngine.js` gets automated tests: it's a pure function,
  runnable in plain Node with no DOM. Cases to cover: every
  gender/bracket/marital-status combination returns a valid result; the
  achievement row is present when achievement text is given and absent
  when it isn't; the wildcard fallback fires when a filter combination is
  otherwise empty.
- `cardRenderer.js`, `app.js`, and the form itself are verified by hand in
  a browser — this is a new, small, static repo with no existing test
  harness or prior art to extend, so a lightweight Node unit-test setup
  around the one pure module is the pattern this project establishes.

## Out of Scope

- Accounts, login, or saved history.
- Live LLM-generated roasts in v1 (the interface is designed for this swap,
  but v1 does not call any external model).
- A customizable rival surname — always "Sharma."
- Native social-share API integration — download-and-share-manually only.
- Content moderation or profanity filtering on the achievement field.
- Any per-user analytics, tracking, or unique-visitor counting.

## Further Notes

The Hinglish voice and the "roasts generated" (not "people") counter
labeling were both explicit, deliberate calls made during design — not
defaults to revisit casually. The "Sharma Ji Ka Beta/Ki Beti" concept was
checked against current (2026) usage before being locked in: it's an
evergreen, still-active meme (recent examples as late as June 2026), not a
dated reference, so no freshness risk there.
