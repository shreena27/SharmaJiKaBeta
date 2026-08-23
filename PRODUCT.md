# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Visitors who land on the page (typically via a shared link on WhatsApp or
Instagram), fill a short form about themselves, and want an instant,
funny result to screenshot-share or download and re-share. Primarily
mobile. No returning-user concept — each visit is a fresh, anonymous
session with no login and no saved history.

## Product Purpose

A single-page comedic "report card" generator: it compares the visitor to
the mythical, always-successful "Sharma Ji Ka Beta" (son) / "Sharma Ji Ki
Beti" (daughter) — the neighbor's kid every Indian parent invokes to
guilt-trip their own — across career, age-milestones, and marital status,
styled like an Indian school marksheet. Success is a visitor laughing,
downloading the card, and sharing it — not retention, accounts, or data
collection of any kind.

## Positioning

Near-universal, instant recognition of one specific, still-current
cultural reference (not a generic "roast me" tool) combined with a
genuinely zero-data promise: no account, no tracking, nothing stored
beyond a single anonymous global counter. A generic joke-card generator
could copy the mechanic; it couldn't truthfully copy either the cultural
specificity or the "nothing about you is stored, ever" claim without
actually meaning it.

## Operating Context

Single visit, single screen, mobile-first: fill the form → a brief fake
"processing" beat (anticipation, not a real wait — generation is
instant) → the report card reveals → optionally "Roast me again"
(re-roll) or download the card as an image → share externally (WhatsApp,
Instagram) via the downloaded image, not a native share-sheet
integration. No session persists across visits or reloads.

## Capabilities and Constraints

- `generateRoast(input) -> RoastResult` is a pure function and the sole
  seam between UI and content — the deliberate swap point for a future
  live-model call, not used in v1.
- Roast content lives in a static bank (`roastBank.json`), organized by
  report-card row → gender → bracket where applicable. No live LLM calls
  in v1 (explicitly out of scope, not just deferred).
- No accounts, no login, no saved history, no per-visitor tracking of any
  kind.
- One piece of server-side state exists in the whole product: an
  anonymous global "roasts generated" integer counter (increments on
  every generation including re-rolls; must never be framed as a
  people-count, since nothing backs that claim). Not yet implemented —
  GitHub issue #6, deferred pending Vercel KV/Upstash provisioning.
- No content moderation or profanity filtering on the free-text
  achievement field — it's a single visitor's own card, not a public
  wall.
- Rival surname is always "Sharma" — not customizable.
- Architecture: plain HTML/CSS/JS, no build step, no framework, zero npm
  dependencies (`package.json` carries none beyond Node's built-in test
  runner), no backend beyond the one counter function.

## Brand Commitments

- Name: "Sharma Ji Ka Beta / Ki Beti Roast Generator."
- Voice: deliberately Hinglish across all roast-bank copy — transliterated
  Hindi woven into English sentences as a required stylistic property,
  not incidental flavor. Locked, not a default to revisit casually.
- The "roasts generated" counter label must never imply a count of
  people — copy has to stay honest about what it actually measures.
- A visual-identity pivot is in progress (see Evidence on Hand) — the
  new visual world itself belongs in DESIGN.md / the design docs, not
  here.

## Evidence on Hand

- `docs/spec.md` — the locked functional spec (problem statement, user
  stories, implementation decisions, explicit out-of-scope list).
- `CONTEXT.md` — glossary of report-card domain terms (report-card row,
  roast bank, bracket, RoastResult, etc.).
- `roastBank.json` — the current content bank (career/age-
  bracket/marital-status/closing-remark/wildcard pools).
- `docs/superpowers/specs/2026-08-24-gamified-visual-refresh-design.md` —
  sticker-shadow/glow/confetti pass; merged to `master`.
- `docs/superpowers/specs/2026-08-24-poster-mascot-pivot-design.md` — the
  current in-progress visual pivot (dark poster background, two mascot
  characters, sticky notes, content-repetition fix); mockup at
  `app-mockup-v2-poster.html`, not yet approved for implementation.
- Two mascot images (`assets/mascot-uncle.png`, `assets/mascot-topper.png`)
  cropped from a user-supplied reference image (not itself committed to
  the repo) as the actual production art for that pivot.
- GitHub issues #1-#6 track ticket history; #6 (usage counter) is the
  one still open, deferred pending infra provisioning.

## Product Principles

1. Zero setup, zero data — no accounts, no tracking, nothing stored
   beyond one anonymous integer. Every product decision defers to this.
2. Cultural specificity is the entire hook — genericizing the "Sharma Ji
   Ka Beta" reference to appeal more broadly would defeat the point of
   building it at all.
3. Generation must feel instant — the fake "processing" beat is a
   deliberate anticipation device on top of genuinely instant local
   computation, not a mask for real latency.
4. Content and rendering stay decoupled from generation logic (the pure
   `generateRoast` seam) so the static bank can become a live model call
   later without touching UI code.
5. The joke never becomes real shame — blank fields are omitted from the
   card, never mocked for being empty; no moderation is needed because
   it's a single visitor's own card, not a public wall.
