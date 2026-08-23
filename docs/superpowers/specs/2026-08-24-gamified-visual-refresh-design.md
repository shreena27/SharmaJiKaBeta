# Gamified Visual Refresh — Design

Date: 2026-08-24
Status: Approved

## Overview

A visual/motion refresh of the existing, already-shipped report card
experience, adding "gamified" energy on top of it — bolder sticker-style
shadows, a soft glow on the reveal moment, and a confetti burst — without
touching the report-card metaphor, copy, or roast content.

Bundled into the same pass: three small, pre-existing UX friction points
surfaced by an ADHD-design review of the live app (independent of the
gamified refresh itself, but folded in here rather than shipped
separately — see "Pre-existing UX fixes" below).

Inspiration: three Dribbble references the user shared (a dark-mode AI app
with neon glow accents; a bold flat-vector sticker-style cartoon character
with hard drop shadows; a chaotic hand-drawn dog mascot with integrated
lettering) plus a look at the "Sharma Ji Ka Ladka" meme's existing cartoon
treatments for cultural grounding. These are mood references, not literal
targets — see Decisions below for what was actually adopted vs. adapted.

## Goals

- Make the existing warm-paper report-card UI feel more like a game moment,
  especially at the reveal.
- Stay in the current visual family (warm cream paper, red/gold ink) rather
  than importing a clashing palette.
- Zero new dependencies, zero new files beyond this spec.
- Fix three small, pre-existing UX friction points identified by an
  ADHD-design review (see "Pre-existing UX fixes").

## Non-Goals (explicitly out of scope)

- No changes to `roastEngine.js` logic or `roastBank.json` content.
- No copy/voice changes anywhere.
- No new mascot character.
- No dark-mode/full palette reskin.
- No changes to page layout or structure.
- No changes to `app.js` beyond the three specific fixes listed under
  "Pre-existing UX fixes" — the gamified-refresh work itself (sticker
  shadows, glow, confetti) still lands entirely in `style.css` and
  `cardRenderer.js`, unchanged from the original scope.

## Decisions

1. **Report-card metaphor stays.** It's already grade/school-themed, which
   reads as game-adjacent on its own — no need to replace it.
2. **Warm cream-paper base stays.** The dark-mode/neon reference does not
   push the palette to dark mode; only its *glow technique* is borrowed (see
   #4), not its hue or its dark background.
3. **No mascot character.** The two illustrated-character references
   contribute *style* (thick outlines, hard flat drop-shadows, saturated
   color, tactile "sticker" feel) applied to existing UI elements — the
   stamp, buttons, toggle tiles — not a new character asset.
4. **Glow stays in-family.** Rather than importing literal purple/magenta,
   the glow *technique* (soft, blurred, saturated) is expressed using new
   tokens derived from the existing `--gold` and `--red`, so it reads as
   "this palette, turned up" rather than a foreign accent color.
5. **Confetti burst on every reveal**, including "Roast me again" re-rolls.
   No frequency throttling or first-time-only logic — simplest to build and
   reason about; easy to dial back later if it gets old. Per an ADHD-design
   pass on this spec (see Confetti burst below), each burst is randomized in
   count/spread so repeated reveals don't feel like an identical copy-paste
   of the last one — constant identical reward habituates faster than
   varied reward, so the variation exists to keep the *same* every-reveal
   frequency from going stale, not to change the frequency itself.
6. **Sticker-shadow treatment applies app-wide**, not just to the report
   card: the gender toggle, marital-status tiles, and all buttons get the
   same hard-offset-shadow + press-down tactile treatment as the report card
   already partially has (the form's `box-shadow: 6px 6px 0 var(--ink)` is
   the existing seed of this language — it's being extended, not invented).

## Visual Language

### New tokens (added to `:root` in `style.css`)

- `--glow-gold`: a soft, semi-transparent blurred version of `--gold`, used
  for glow/pulse effects (not solid fills).
- `--glow-red`: same treatment for `--red`.

No other palette changes. `--paper`, `--ink`, `--red`, `--gold`, `--green`
and the two fonts are untouched.

### Sticker-shadow system

Applied to: `.gender-toggle .toggle-btn`, `.marital-grid .tile`,
`button[type=submit]`, `.regenerate-btn`, `.download-btn` (all currently
flat-bordered, no shadow).

- Idle: a hard, non-blurred offset shadow (`box-shadow: 4px 4px 0
  var(--ink)`, smaller than the form's 6px since these are smaller
  elements), matching the flat-vector sticker look from the reference.
- `:active` (press): shadow shrinks and the element nudges toward it
  (translate + reduced offset), simulating a physical press-down — the
  standard "sticker button" tactile pattern.
- Selected toggle/tile state keeps its existing gold fill; the shadow rule
  layers on top, unchanged in color.

### Stamp glow (reveal moment only)

The "NEEDS IMPROVEMENT" stamp gets a soft pulsing glow using `--glow-red`/
`--glow-gold`, timed to start when the reveal (`card-thud`) animation starts
and settle into a subtle steady low-intensity glow once `.revealed` is
applied (mirrors the existing reveal → revealed state machine already in
`cardRenderer.js` — no new state machine, just a new class hooked into the
existing one).

### Confetti burst

- ~20-30 small colored `div` particles (colors drawn from the existing
  palette: gold, red, green, plus one or two neutral paper-line tones — no
  new confetti-specific palette).
- **Per-burst variation:** particle count and spread are randomized within a
  band each time (e.g. count randomized within the ~20-30 range, spread
  angle/distance jittered per particle) rather than a fixed, identical
  burst every time. Rationale (from an ADHD-design pass on this spec):
  identical reward on every single tap is exactly the pattern that trains a
  brain to stop registering it as a reward — variable reinforcement holds
  attention better than constant reinforcement. This does not change
  Decision #5 (still fires on every reveal, no throttling) — only the
  burst's shape varies, not its frequency.
- Spawn point: center-top of the card, at the moment `card.classList.add
  ('reveal')` runs (same trigger as the thud animation, so they land
  together).
- Motion: CSS keyframe animation — particles translate outward/downward,
  rotate, and fade over ~800-1000ms.
- Cleanup: removed from the DOM via `animationend` on the last particle plus
  a fallback `setTimeout`, the same idempotent double-trigger pattern
  `settle()` already uses for the card itself (`animationend` may not fire
  reliably in every case — same rationale as the existing
  `SETTLE_FALLBACK_MS` comment).
- **DOM placement (correctness-critical):** particles are appended to
  `container` (`#result`) as siblings positioned outside `.report-card`,
  never inside it. `downloadCard()` calls `html2canvas(cardEl, ...)` where
  `cardEl` is specifically `.report-card` — confetti living outside that
  element means the saved PNG can never include stray particles or
  mid-burst artifacts, regardless of timing. This isn't a design choice to
  confirm, it's a correctness requirement given the existing
  `downloadCard()` contract.
- Fires on every reveal, including every `regenerate()` call (Decision #5)
  — same trigger point both times, since `renderCard()` already runs fully
  fresh on every call (no separate "first reveal" state to key off of).

### Accessibility: `prefers-reduced-motion`

Both the stamp glow-pulse and the confetti burst check
`window.matchMedia('(prefers-reduced-motion: reduce)')`:
- Confetti: skipped entirely (no particles spawned).
- Stamp glow: skips the pulsing animation, applies the settled low-intensity
  glow state directly (no motion, just the visual accent).
- The existing `card-thud` reveal animation and reflow logic are untouched
  — out of scope for this pass, since changing existing reveal behavior
  wasn't part of what was asked for.

## Pre-existing UX fixes

Three friction points identified by an ADHD-design review of the live app
(not caused by the gamified refresh — pre-existing, folded into this same
pass rather than shipped as a separate change):

1. **Achievement ghost-text rotates even while off-screen (`app.js`
   ~118-126).** The placeholder text swaps every 2500ms whenever the field
   is empty and unfocused — including while the visitor is still filling
   out earlier fields further up the form, where it's a background flicker
   in peripheral view rather than a helpful prompt. Fix: gate the rotation
   so it only visibly updates while the achievement field is actually
   scrolled into the viewport (checked each tick, or via
   `IntersectionObserver`) — implementation detail left to the plan. The
   rotation itself (concrete examples lower blank-page paralysis) is worth
   keeping; only the off-screen ticking is the problem.
2. **Download button goes silently unresponsive for up to ~700ms
   (`cardRenderer.js`, disabled until `settle()`).** It's currently disabled
   with only a passive 60%-opacity dim (`.card-actions button:disabled` in
   `style.css`) — easy to miss under a fast/impulsive tap, and a tap that
   gets no response reads as broken rather than busy. The disable itself is
   correctness-required (html2canvas renders blank if the card still has a
   live CSS `animation` property) and stays. Fix: give the disabled window
   an explicit text state (reusing the same button-text-as-status pattern
   the file already uses for "Saving…" / "Couldn't save — try again")
   instead of relying on opacity alone.
3. **Validation error doesn't focus the field it's about (`app.js` submit
   handler).** On a missing job field, the error text says "please fill in
   your job/field first" but scroll/focus only go to `#result` — the visitor
   has to find the field themselves. Fix: on validation failure, call
   `.focus()` on the job input directly and give it a visible error-state
   border (new CSS class; no such state exists in `style.css` today),
   alongside the existing text message.

## Testing

- `roastEngine.test.js` is unaffected (no logic changes) — the existing 44
  tests must stay green.
- Manual verification in Chrome (per existing project convention of
  browser-testing UI changes): generate a roast, regenerate at least once,
  confirm confetti/glow fire both times (with visibly different
  particle counts/spread between the two), confirm Download still produces
  a clean PNG with no confetti artifacts, toggle OS-level reduced-motion and
  confirm both effects degrade gracefully, spot-check the sticker-shadow
  buttons/tiles for press-down feedback.
- Pre-existing UX fixes: confirm the achievement placeholder stops rotating
  when scrolled out of view and resumes when scrolled back; confirm the
  Download button shows an explicit text state (not just dimming) during
  its pre-settle disabled window; confirm submitting with an empty job
  field moves focus to the job input and shows a visible error border on
  it, alongside the existing error message.
- No new automated tests are planned: the visual/motion work and the three
  UX fixes are all DOM-level behavior with no jsdom/DOM test setup in this
  project (matches how the original build treated `style.css`/DOM code —
  untested by `roastEngine.test.js`, which only covers `roastEngine.js`).
  None of the three fixes change `generateRoast`'s or `validateInput`'s
  return values or thrown errors, so the existing engine tests are
  sufficient coverage for the logic layer they touch.

## Rollout

Single pass, no ticket/issue split needed — the gamified refresh and the
three UX fixes are bundled together deliberately (not independently
shippable increments that need separate review). Implemented directly on
`master` following the same commit-per-logical-change pattern as the
existing ticket history, or as one commit if the change is small enough to
review as a whole (implementer's judgment at plan time).
