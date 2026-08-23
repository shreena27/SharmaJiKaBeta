# Poster/Mascot Visual Pivot — Design

Date: 2026-08-24
Status: Approved

## Overview

A full pivot of the app's visual identity to match a reference mockup the
user provided (`Downloads/mockup sharma ji ka beta.png`), superseding the
warm-paper/no-mascot decisions locked and shipped earlier the same day in
`2026-08-24-gamified-visual-refresh-design.md` (merged to `master` at
`3030cae`). The report-card metaphor, its copy, and `roastEngine.js`'s
logic are unaffected — this is the surrounding page chrome and palette
changing, not the core joke.

## Goals

- Dark, poster-style page background with two illustrated mascot
  characters (cropped directly from the user's own reference image),
  replacing the warm cream-paper page background.
- Keep the gamified-refresh mechanics (sticker shadows, stamp glow,
  confetti) — re-themed where needed, not rebuilt.
- Add three scripted sticky-note asides on the form screen.
- Fix roast-content repetition (small pools + plain random selection
  currently allow an immediate back-to-back repeat on "Roast me again").

## Non-Goals (explicitly out of scope)

- No mascot speech bubbles / dialogue (the user cut this from the
  mockup's original 5 text slots down to 3 — the mascots are purely
  visual, on both the form and result screens).
- No changes to `roastEngine.js`'s report-card logic (career/age/marital
  rows, closing remark) beyond the no-immediate-repeat mechanism below.
- No changes to the report-card panel's own background — it stays
  light/cream, matching the reference mockup (only the page background
  goes dark, not the card itself).
- No new external image/font dependencies beyond the two cropped mascot
  PNGs — still zero npm dependencies.
- No changes to Ticket 5 (usage counter) — unrelated, still deferred.

## Decisions

1. **Palette is split, not fully dark.** The page background goes dark
   (deep purple/magenta gradient with subtle radial sunburst rays); the
   form card and report-card panel stay light/cream, exactly as the
   reference mockup itself does. This is a smaller-scoped change than a
   literal "full dark reskin" would be: the gamified-refresh mechanics
   (sticker shadows, confetti, stamp glow) were built against a light
   card and need re-theming only where they currently touch the page
   background (there isn't much — mostly `body`'s own background rule).
2. **Mascots are cropped from the user's own reference PNG**, not
   sourced from stock libraries or hand-illustrated. The user confirmed
   the mockup is theirs to use this way. Two static images: the "uncle"
   character and the "topper" (rival) character, each reused across both
   the form and result screens — not four separate crops.
3. **No mascot dialogue.** Per the user's explicit cut, mascots are pure
   visual elements with no speech bubbles. This also means the result
   screen carries no sticky-note-style text either (in the reference,
   all of the result screen's text was speech-bubble-based) — only the
   form screen gets the three sticky notes.
4. **Mobile-first responsive mascot placement.** Below a breakpoint,
   each mascot shrinks and sits above its relevant card instead of
   flanking it (uncle above the form; both mascots above the result,
   stacked or side-by-side depending on width). Above the breakpoint,
   mascots flank the card side-by-side as in the reference. This matters
   because the current app is mobile-first (480px-max-width centered
   card) and the reference's side-flanking composition assumes desktop
   width.
5. **Sticky notes are scripted, not fixed.** All three form-screen
   sticky notes are picked from content pools in `roastBank.json` at
   render time, not hardcoded text — matching how the report card itself
   already works. None are gender-tied (they're shown before any input
   exists, so there's nothing to react to yet).
6. **Content freshness fix bundled into this same pass.** Since
   `roastBank.json`/`pickRandom` are already being touched to add the
   sticky-note pools, this pass also: grows every existing pool
   (career/age-bracket/marital-status/closing/wildcard/achievement-
   reaction) to at least 8 variants each (up from 4+), and adds a
   no-immediate-repeat guard so a pool can't hand back the exact line it
   just gave on the previous call. Implemented by threading the
   *previous* result into `generateRoast(input, previousResult)` as an
   optional second parameter — not module-level mutable state — so
   `roastEngine.js` stays a pure function and `roastEngine.test.js`
   stays order-independent. `app.js` already tracks `lastInput` for
   regenerate; it gains a `lastResult` alongside it.
7. **Exact colors/spacing get refined during HTML mockup iteration, not
   locked here.** Per this project's established pattern (and this
   user's pattern on other projects), visual design gets finalized as
   iterated static HTML mockup file(s) before any changes land in the
   live app. The values below are a starting point for that iteration,
   not final.

## Visual Language

### Palette (starting point, tuned during mockup iteration)

- `--page-bg-1` / `--page-bg-2`: deep violet gradient, approx `#2a1050`
  to `#4a1f70`, with a subtle radial sunburst (lighter purple rays from
  center, low opacity) echoing the reference.
- `--title-gold`: a punchier gold than the existing card-internal
  `--gold` (`#d19a2b`) — approx `#f4c430` — used only for the page
  title, kept distinct so the card's internal gold accents (age-value
  bubble, hover states) are untouched.
- `--title-stroke`: `#000`, used as a `-webkit-text-stroke` outline on
  the title (well-supported across current browsers, no fallback font
  needed).
- `--sticky-yellow`: approx `#f7dc6f`, opaque, with a small circular
  "pin" accent in `--red`.
- `--red`, `--green`, `--gold`, `--gold-dim`, `--ink`, `--ink-soft`,
  `--paper`, `--glow-gold`, `--glow-red`: unchanged — they're card-
  internal and the card isn't changing.

### Title

`SHARMA JI KA BETA / KI BETI` in `--title-gold` with a black
`-webkit-text-stroke` outline, bold condensed weight; `ROAST GENERATOR`
below in white, flanked by 🔥; existing tagline underneath (`"automated"`
highlighted in gold, matching the reference).

### Mascots

Two PNGs cropped from the reference image: `assets/mascot-uncle.png`,
`assets/mascot-topper.png`. Placement:

- **Form screen:** uncle top-left (near the title), topper top-right
  (with the existing "Sharma Ji Ka Beta" checklist from the reference —
  Topper / Disciplined / Family ka naam roshan / Sab kuch perfect —
  reproduced as static list copy, not scripted).
- **Result screen:** uncle bottom-left, topper bottom-right, flanking
  the report card.
- **Responsive:** below the breakpoint, both shrink and move above their
  respective card instead of flanking (Decision #4).

### Sticky notes (form screen only)

Three pinned, slightly-rotated yellow notes, each picked from its own
pool in `roastBank.json` at page-load/render time:

- `stickyWarning` (top-left area, near the uncle) — a pre-submit
  warning tone, matching the reference's "Beta, sach sunne ke liye
  taiyaar ho?" register.
- `stickyMarathon` (mid-left area) — a boastful "Sharma Ji ka beta
  already did X at your age" tone, matching the reference's marathon
  line.
- `stickyFactsNotFeelings` (top-right area, near the topper) — matching
  the reference's "Yaad rakhna, yahan feelings nahin, facts dikhenge!"
  register.

Each pool needs at least 8 variants (Decision #6's pool-size floor
applies here too, for consistency, even though these are new pools with
no prior repetition history to fix).

### Report card

Same structure as today. Additions only: 💼 next to Career, 🎂 next to
Age Achievement, ❤️ next to Marital Status, 🏆 next to Your Achievement
(the reference's example didn't trigger this row, so its icon is
inferred, not copied), 📋 next to "Report Card", and a small emoji beside
the "NEEDS IMPROVEMENT" stamp.

### Form

2-column grid: Gender + Job paired, Name + Marital-status paired; Age
and Achievement stay full-width (matches the reference; the current
single-column stack is replaced). Heading becomes "Tell Sharma Ji about
yourself 😎". Existing sticker-shadow treatment on all interactive
elements is unchanged.

## Content System

### No-immediate-repeat mechanism

`generateRoast(input, previousResult)`: `previousResult` is optional
(`undefined` on first submit, matching current behavior exactly).
`pickRandom` gains a variant that accepts an excluded value and retries
once if it draws the excluded line (a pool with 8+ variants makes a
second collision vanishingly unlikely — no need for a full shuffle-bag).
Applied per-row (career/age-bracket/marital-status/closing/sticky-note
pools), each checked against that same row's value in `previousResult`.

### Pool size floor

Every pool in `roastBank.json` — existing and new — grows to at least 8
variants. `roastEngine.test.js`'s existing "every roast-bank bucket has
at least 4 variants" test gets its threshold raised to 8 to enforce this
going forward.

## Testing

- `roastEngine.test.js`: existing 44+ tests still pass; new tests cover
  `generateRoast(input, previousResult)`'s no-immediate-repeat behavior
  (calling twice with the same input and asserting the second call's
  career/age/marital lines differ from the first's, run enough times to
  be a meaningful check against flakiness) and the raised pool-size
  floor.
- No automated tests for the visual/layout changes (same rationale as
  the prior gamified-refresh pass — no DOM/CSS test setup in this
  project). Verified by hand in Chrome across the mobile/desktop
  breakpoint, matching this project's established convention.

## Rollout

Design-first: an iterated static HTML mockup file gets built and
approved before any of this lands in the live app (`index.html`,
`style.css`, `app.js`, `cardRenderer.js`, `roastEngine.js`,
`roastBank.json`), per this project's established process. Once the
mockup is approved, this spec feeds a `writing-plans` implementation
plan the same way the gamified-refresh pass did.
