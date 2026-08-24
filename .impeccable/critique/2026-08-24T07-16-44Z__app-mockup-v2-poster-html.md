---
target: app-mockup-v2-poster.html
total_score: 23
max_score: 32
na_heuristics: 7,10
p0_count: 1
p1_count: 2
timestamp: 2026-08-24T07-16-44Z
slug: app-mockup-v2-poster-html
---
Method: dual-agent (A: design review sub-agent · B: detector/browser sub-agent, supplemented by parent-session browser verification once the Chrome extension connected mid-run)

## Design Health Score

| # | Heuristic | Score | Key Issue |
|---|-----------|-------|-----------|
| 1 | Visibility of System Status | 2/4 | No "processing" (Consulting Sharma ji…) state exists anywhere in the new dark skin. |
| 2 | Match Between System and Real World | 4/4 | Marksheet stamp, Hinglish stickies, uncle/topper archetypes — strong cultural fidelity. |
| 3 | User Control and Freedom | 3/4 | Edit-answers link works both directions; no visible "reset all." |
| 4 | Consistency and Standards | 3/4 | Internally consistent sticker language; marital-status tile count (2) inconsistent with the 4-bracket data model used everywhere else. |
| 5 | Error Prevention | 2/4 | No error/validation state shown in the new theme; required Job field carries no "required" signal. |
| 6 | Recognition Rather Than Recall | 4/4 | Fields self-labeled, defaults pre-filled. |
| 7 | Flexibility and Efficiency | n/a | No power-user path applicable to a single-pass comedic toy. |
| 8 | Aesthetic and Minimalist Design | 3/4 | Bold and on-brand, but mobile form screen stacks a lot of flavor content before the form itself. |
| 9 | Error Recovery | 2/4 | Same gap as #5 — no error treatment designed for the new palette. |
| 10 | Help and Documentation | n/a | Not applicable to this format. |
| **Total** | | **23/32** | **Good (71.9%)** |

## Design Specificity Verdict

**LLM assessment:** Unmistakably authored for Sharma Ji Ka Beta, not a generic joke-card generator. The Anton poster title with black stroke-on-gold, the violet radial-sunburst background, and the "NEEDS IMPROVEMENT" ink-stamp read as direct pastiche of Indian coaching-center/movie-poster advertising. Kalam (Devanagari-capable) for the sticky notes reinforces the Hinglish voice rather than just decorating it. The one specificity self-own: the marital-status field drops from the product's real 4-bracket model (Single / In a relationship / Married / Parents are already asking) to 2 states, cutting the "parentsAsking" bracket — arguably the most Sharma-Ji-coded joke category in the whole content bank.

**Deterministic scan:** `detect.mjs --json` ran clean (exit 0, 0 findings) — but the tool self-reported running in **degraded mode**: "HTML parser modules unavailable (htmlparser2, css-select, css-tree, domutils). Falling back to regex matching. Custom properties, selector matching and computed contrast are NOT evaluated; findings are an undercount, not a clean bill of health." So 0 findings should not be read as a clean pass — the checks most likely to catch real issues on a themed poster mockup (computed contrast, selector-based rules) never ran.

**Browser verification (parent-session, post-hoc):** Chrome extension was disconnected during Assessment B's run (all 3 connection attempts failed) but came online afterward. Served the mockup locally with an explicit UTF-8 content-type (the raw file has no `<meta charset>` tag, so a bare python server mojibakes every emoji/dash — a known serving artifact of this file, not a bug) and visually inspected all 4 documented states (form-mobile, form-desktop, result-mobile, result-desktop) at their intended breakpoints:
- **Confirmed independently:** marital-status shows only "Single" / "In a relationship" tiles in all 3 source occurrences and on both rendered form screenshots — matches Assessment A's P0.
- **Confirmed independently:** `assets/mascot-uncle.png`, viewed directly at native 205×330, clearly shows a white speech-bubble fragment with partial text ("zar…") at the top-right and a second white rectangular stub at the bottom-right edge — matches Assessment A's P1 crop-artifact finding exactly.
- No layout breaks, overlaps, or overflow observed structurally at either viewport in either state (form or revealed report card).
- Result-desktop correctly shows mascots shrunk to a small row above with form+card side-by-side (no topper checklist here) — this matches the design doc's spec, not a bug.
- Did not complete a browser-injected detector overlay run: `live-server.mjs` only serves a fixed route set (`/`, `/detect.js`, status/health endpoints, etc.) and does not serve arbitrary project files by path, so it couldn't serve the mockup itself for in-page injection. Given the CLI scan already ran (albeit degraded) and direct visual/source verification already confirmed the two most material findings, did not chase a workaround further.

## Overall Impression

The poster/mascot pivot succeeds at its central bet — it looks and reads like nothing else in the "roast generator" category, and the Hinglish sticky-note copy is genuinely funny and in-voice. The biggest opportunity is closing the gap between this mockup and the product's actual data model: the marital-status trim (2 tiles instead of 4) quietly orphans the richest joke content in the bank, and it's the kind of thing that's easy to miss because the mockup still *looks* finished.

## What's Working

1. **Poster-stamp language** — the gold/black-stroke Anton title plus the glowing red "NEEDS IMPROVEMENT" ink-stamp is the single clearest, most specific execution of the brief.
2. **Light-card-on-dark-page as a hierarchy device** — keeping form/report-card panels cream against the violet gradient does real work as a spotlight, pulling focus to the task/reward with zero extra chrome.
3. **Pre-roast reassurance pairing** — the "brutally honest" warning + "taiyaar ho?" sticky before submit, mirrored by the softening closing remark after, protects the joke from reading as mean (Product Principle 5).

## Priority Issues

**[P0] Marital-status field silently drops half its real options**
- Why it matters: All 3 `.marital-grid` instances (lines 572–573, 639–640, 766–767) show only "Single" and "In a relationship," while `index.html` and `roastBank.json` define 4 brackets (single/relationship/married/parentsAsking). This orphans ~20 authored lines of content — including the "parents are asking about shaadi" bracket, arguably the most culturally loaded joke category in the bank — and makes the product read as broken for anyone married or being nagged about marriage, which given the premise is a large chunk of the target audience. Confirmed both in source and in rendered screenshots at both breakpoints.
- Fix: Restore a 4-tile marital-status grid (2×2 sub-grid in its half-width column), or make the field full-width like Age/Achievement and drop the Name pairing instead.
- Suggested command: `/impeccable clarify` (content/layout fix) or fold into the next `writing-plans` pass before implementation.

**[P1] Mascot art still shows uncut speech-bubble remnants**
- Why it matters: `assets/mascot-uncle.png`, viewed directly, has a visible white speech-bubble fragment with partial text near the top-right and a second white stub at the bottom-right edge — leftover crop artifacts from the reference photo. Design Decision #3 explicitly cut mascot speech bubbles (visual-only mascots), and `PRODUCT.md` calls this file production art, not a placeholder, so this directly undercuts a decision already made. Confirmed via direct image inspection at native resolution.
- Fix: Re-crop `mascot-uncle.png` tighter to fully exclude the bubble geometry.
- Suggested command: manual asset re-crop (outside Impeccable's scope — this is a source-image fix, not a code fix).

**[P1] No "processing" or error state exists in the new visual language**
- Why it matters: Only 4 screens exist (form-mobile, form-desktop, result-mobile, result-desktop). There's no "Consulting Sharma ji…" loading state (Product Principle 3's anticipation beat) and no validation-error state, both of which exist in the live app (`app.js` lines 84, 90–91). Shipping the pivot without these designed risks them landing unstyled during implementation. The required Job field also has zero "required" signal anywhere (only Name/Achievement are marked optional).
- Fix: Add both states as explicit mockup screens before this feeds an implementation plan.
- Suggested command: `/impeccable harden`

**[P2] On mobile, flavor content delays the actual task**
- Why it matters: The mobile form screen stacks mascot → title → 2 stickies → form card → a 3rd trailing sticky (PRODUCT.md states the audience is "primarily mobile"). The trailing sticky sits after the submit button and is likely never seen by anyone who fills the form top-to-bottom.
- Fix: Trim to 1 sticky pre-form + 1 post-form on mobile, or shrink the mascot to a smaller inline element.
- Suggested command: `/impeccable layout`

**[P3] Mascot `<img>` tags carry no `alt` text anywhere**
- Why it matters: All 7 occurrences have no `alt` attribute; decorative images should still get `alt=""` to be explicitly marked non-content.
- Fix: Add `alt=""` to all 7.
- Suggested command: `/impeccable audit`

## Persona Red Flags

**Casey (mobile-first, the actual primary audience):** The topper mascot and its "Topper / Disciplined / Family ka naam roshan / Sab kuch perfect" checklist never appear pre-submit on mobile at all (only the uncle mascot shows). Separately, Casey who is married or whose parents are actively nagging about marriage cannot select either state — the product breaks for exactly the demographic the joke targets.

**Jordan (first-timer, not fluent in the trope):** On the mobile form, the uncle mascot has zero caption anywhere near it — nothing tells a non-core-audience visitor who this character is meant to be.

**Sam (accessibility):** Beyond the missing `alt` text, the only signal that Job is required is the *absence* of an "(optional)" suffix — no asterisk, no "required" label, no color cue.

## Minor Observations

- `.chip` CSS class is fully defined but never used in the HTML — dead code.
- Gender toggle copy is Title Case here ("Beta (Son)") vs. lowercase in the live app ("Beta (son)") — reconcile before implementation.
- The live app's rotating achievement-field placeholder examples have no equivalent in this static mockup — worth calling out explicitly in the eventual implementation plan.
- No screen demonstrates the 4th report-card row (🏆 Your Achievement) that fires when the achievement field is filled — its layout with a 4-row table is unverified.
- `mascot-topper.png` has "Sharma Ji Ka Beta" baked into the raster image while the desktop layout also renders that name as live CSS text just below it — mildly redundant.

## Questions to Consider

1. Was the marital-status trim from 4 options to 2 an intentional scope cut, or did it get lost fitting the field into a 2-column grid — and if the latter, what else might have quietly dropped in the same pass?
2. Given the product is "primarily mobile," why does desktop get the richer mascot treatment (flanking, checklist, name tag) while mobile gets the stripped-down version?
3. Is there a clean, bubble-free region in the original reference photo to re-crop mascot-uncle from, or does "no dialogue" need fresh reference art to actually deliver on?
