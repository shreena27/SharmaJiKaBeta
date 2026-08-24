# Poster/Mascot Visual Pivot Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Port the approved poster/mascot mockup (`app-mockup-v2-poster.html`) into the live app — dark poster-style page background, two mascot characters, three scripted sticky notes, a 2-column form, report-card icons, a same-screen (desktop side-by-side / mobile swap-in-place) result — and, bundled into the same roastBank.json touch, fix roast-content repetition (grow every pool to 8+ variants, add a no-immediate-repeat guard).

**Architecture:** CSS/HTML restyle of `index.html` + `style.css` following the finalized mockup exactly (it is the source of truth for exact values — the design doc below is directional). One new interaction pattern: a `.has-result` class toggled by `app.js` drives both the mobile swap-in-place and desktop side-by-side layouts entirely through CSS, so no JS layout-decision logic is needed beyond adding/removing that one class. Content-system changes are isolated to `roastEngine.js`/`roastBank.json`/`app.js`'s existing `lastInput` tracking — `roastEngine.js` stays a pure function (no module-level mutable state).

**Tech Stack:** Vanilla JS (ES modules), vanilla CSS, no build step, no framework, `node --test` only.

## Global Constraints

- Spec of record: `docs/superpowers/specs/2026-08-24-poster-mascot-pivot-design.md`, refined by the approved mockup `app-mockup-v2-poster.html` (git history: `79697b6`, `082471e`, `0017049`) — where the two differ on an exact value, the mockup wins (Decision 7 of the spec: "Exact colors/spacing get refined during HTML mockup iteration, not locked here").
- Breakpoint is `900px` (`@media (min-width: 900px)` for desktop rules; mobile-first base styles are the default, matching the app's existing mobile-first convention).
- No mascot speech bubbles/dialogue — mascots are purely visual on both form and result screens.
- No changes to `roastEngine.js`'s report-card row logic (career/age/marital/achievement selection, closing remark) beyond the no-immediate-repeat mechanism.
- The report-card panel and form-card panel background stay light/cream (`--card-paper`/`--card-paper-2`) — only the page (`body`) background goes dark.
- Zero new npm dependencies. `package.json` stays as-is.
- Mascot assets already exist at `assets/mascot-uncle.png` / `assets/mascot-topper.png` (already cropped and cleaned up — no copying needed).
- Every new/grown roastBank.json pool needs at least 8 variants (spec Decision 6 + the pool-size-floor test).
- `generateRoast(input, previousResult)`: `previousResult` is an optional second parameter, `undefined` on first submit — `roastEngine.js` must stay a pure function, no module-level mutable state.
- Verify every task manually in Chrome via the `claude-in-chrome` browser tools (no DOM/CSS test setup in this project — same convention as the prior gamified-refresh pass). Serve the app locally first since `app.js` is an ES module (browsers block `file://` module imports via CORS):

```bash
cd "C:\Users\Shreena\SharmaJiKaBeta"
node -e "
const http=require('http'),fs=require('fs'),path=require('path');
http.createServer((req,res)=>{
  const p=req.url==='/'?'/index.html':req.url;
  fs.readFile(path.join(process.cwd(),p),(err,data)=>{
    if(err){res.writeHead(404);res.end('not found');return;}
    const ext=path.extname(p);
    const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.png':'image/png'};
    res.writeHead(200,{'Content-Type':types[ext]||'application/octet-stream'});
    res.end(data);
  });
}).listen(8934,()=>console.log('listening'));
"
```
Stop it when done (no persistent state to preserve). Check both a mobile viewport (~390px) and a desktop viewport (~1200px) for every visual task — resize the Chrome window or use `resize_window`.
- Commit after each task, one logical change per commit, matching `git log` convention.

---

## Task 1: Palette tokens, dark page background, poster title

**Files:**
- Modify: `style.css:1-45` (tokens, `body`, `h1`, `.tagline`)
- Modify: `index.html:16-18` (title markup)

**Interfaces:**
- Produces: CSS custom properties `--page-bg-1/2/3`, `--title-gold`, `--title-stroke`, `--sticky-yellow`, `--sticky-pin`, `--font-poster`; class `.poster-title-wrap`, `.poster-title`, `.poster-sub`, `.poster-tagline` — consumed by no later task directly, but establishes the page's new visual base every other task sits on.
- Consumes: nothing (first task).

- [ ] **Step 1: Add the new tokens and load the poster font**

In `index.html`, change the Google Fonts `<link>` (line 13) from:

```html
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Kalam:wght@400;700&family=Poppins:wght@400;600;700&display=swap" />
```

to:

```html
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Anton&family=Kalam:wght@400;700&family=Poppins:wght@400;600;700&display=swap" />
```

In `style.css`, change the `:root` block (lines 1-14) from:

```css
:root {
  --paper: #faf6ec;
  --paper-line: #e3d9bf;
  --ink: #2c2620;
  --ink-soft: #5c5346;
  --red: #b0342d;
  --gold: #d19a2b;
  --gold-dim: #f1ddac;
  --green: #3f6b4a;
  --glow-gold: rgba(209, 154, 43, 0.55);
  --glow-red: rgba(176, 52, 45, 0.55);
  --font-display: 'Kalam', cursive;
  --font-body: 'Poppins', system-ui, sans-serif;
}
```

to:

```css
:root {
  --page-bg-1: #2a1050;
  --page-bg-2: #4a1f70;
  --page-bg-3: #1a0a35;
  --title-gold: #f4c430;
  --title-stroke: #120620;
  --paper: #faf6ec;
  --paper-line: #e3d9bf;
  --ink: #2c2620;
  --ink-soft: #5c5346;
  --red: #b0342d;
  --gold: #d19a2b;
  --gold-dim: #f1ddac;
  --green: #3f6b4a;
  --sticky-yellow: #f7dc6f;
  --sticky-pin: #b0342d;
  --glow-gold: rgba(209, 154, 43, 0.55);
  --glow-red: rgba(176, 52, 45, 0.55);
  --font-poster: 'Anton', 'Arial Narrow', sans-serif;
  --font-display: 'Kalam', cursive;
  --font-body: 'Poppins', system-ui, sans-serif;
}
```

(`--sticky-pin` reuses the app's own `--red`, not the mockup's separate brighter red — the app only has one red token and the two are close enough that a second one would be needless duplication.)

- [ ] **Step 2: Dark page background with a subtle sunburst**

Change `body` (style.css lines 20-29) from:

```css
body {
  margin: 0;
  padding: 24px 16px 64px;
  background: repeating-linear-gradient(#f3ecd8, #f3ecd8 27px, var(--paper-line) 28px);
  color: var(--ink);
  font-family: var(--font-body);
  display: flex;
  flex-direction: column;
  align-items: center;
}
```

to:

```css
body {
  margin: 0;
  padding: 24px 16px 64px;
  background:
    radial-gradient(ellipse 120% 70% at 50% 0%, rgba(255, 255, 255, 0.05), transparent 60%),
    repeating-conic-gradient(from 0deg at 50% 8%, rgba(255, 255, 255, 0.035) 0deg 2deg, transparent 2deg 12deg),
    linear-gradient(160deg, var(--page-bg-1) 0%, var(--page-bg-2) 55%, var(--page-bg-3) 100%);
  color: var(--ink);
  font-family: var(--font-body);
  display: flex;
  flex-direction: column;
  align-items: center;
}
```

- [ ] **Step 3: Restyle the title as a poster title, add the "ROAST GENERATOR" line**

In `index.html`, change (lines 16-18):

```html
  <h1>Sharma Ji Ka Beta / Ki Beti Roast Generator</h1>
  <p class="tagline">Every Indian parent's favorite comparison, now automated.</p>
```

to:

```html
  <div class="poster-title-wrap">
    <h1 class="poster-title">SHARMA JI KA BETA / KI BETI</h1>
    <p class="poster-sub">🔥 ROAST GENERATOR 🔥</p>
    <p class="poster-tagline">Every Indian parent's favorite comparison, now <b>automated</b>.</p>
  </div>
```

(This drops the `.tagline` class in favor of `.poster-tagline` — Step 4 below defines it instead of `.tagline`, so there's no dead CSS left behind.)

In `style.css`, change the `h1` and `.tagline` rules (lines 31-45) from:

```css
h1 {
  font-family: var(--font-display);
  font-size: clamp(1.8rem, 5vw, 2.6rem);
  color: var(--red);
  text-align: center;
  margin: 8px 0 4px;
  transform: rotate(-1deg);
}

.tagline {
  text-align: center;
  color: var(--ink-soft);
  font-size: 0.95rem;
  margin: 0 0 24px;
}
```

to:

```css
.poster-title-wrap {
  text-align: center;
  margin: 8px 0 22px;
}

.poster-title {
  font-family: var(--font-poster);
  font-size: clamp(1.8rem, 8vw, 2.6rem);
  line-height: 1.02;
  color: var(--title-gold);
  -webkit-text-stroke: 2px var(--title-stroke);
  letter-spacing: 0.01em;
  margin: 0;
  text-wrap: balance;
  transform: rotate(-1deg);
}

.poster-sub {
  font-family: var(--font-poster);
  color: #fff;
  font-size: clamp(1.05rem, 4.5vw, 1.3rem);
  letter-spacing: 0.03em;
  margin: 6px 0 0;
  -webkit-text-stroke: 0.6px rgba(0, 0, 0, 0.4);
}

.poster-tagline {
  color: #d9cdf0;
  font-size: 0.95rem;
  margin: 10px 0 0;
  text-align: center;
}

.poster-tagline b {
  color: var(--title-gold);
  font-weight: 700;
}
```

- [ ] **Step 4: Serve locally and verify in Chrome**

Start the local server from Global Constraints, open `http://localhost:8934/`. Confirm: page background is a dark violet gradient (not the cream lined paper), the title reads "SHARMA JI KA BETA / KI BETI" in gold with a visible black outline, "🔥 ROAST GENERATOR 🔥" shows in white beneath it, and the tagline with "automated" in gold sits below that. The form card itself should still look exactly as before (light cream, unaffected) — only the page behind it changed.

- [ ] **Step 5: Run tests and commit**

```bash
cd "C:\Users\Shreena\SharmaJiKaBeta"
npm test
git add index.html style.css
git commit -m "Dark poster-style page background and title restyle

Page background moves from the cream lined-paper look to a dark
violet gradient with a subtle sunburst; the title becomes a
gold-on-black-stroke poster treatment with a new 'ROAST GENERATOR'
line beneath it. Form/report-card panels are untouched -- only the
page background and title changed.

Part of the poster/mascot visual pivot: docs/superpowers/specs/2026-08-24-poster-mascot-pivot-design.md"
```

---

## Task 2: Mascots -- responsive placement on the form screen

**Files:**
- Modify: `index.html` (new markup flanking `.poster-title-wrap` -- `.mascot-solo` before it, `.desktop-flank` after it)
- Modify: `style.css` (new rules)

**Interfaces:**
- Produces: `.mascot`, `.mascot-uncle`, `.mascot-topper` (shared with Task 3's result-screen mascots), `.mascot-solo`, `.desktop-flank`, `.flank-col`, `.topper-tag`, `.topper-checklist`.
- Consumes: nothing new.

- [ ] **Step 1: Add the mascot markup**

In `index.html`, the mockup places `.mascot-solo` *before* `.poster-title-wrap` on every mobile-context screen (and `.desktop-flank` *after* it, matching the desktop screen) -- split the insertion accordingly rather than adding both blocks together in one place. Move the existing `.poster-title-wrap` block (from Task 1) so it sits between the two new blocks. The full block, in final order, reads:

```html
  <div class="mascot-solo">
    <img class="mascot mascot-uncle" src="assets/mascot-uncle.png" alt="" />
  </div>

  <div class="poster-title-wrap">
    <h1 class="poster-title">SHARMA JI KA BETA / KI BETI</h1>
    <p class="poster-sub">🔥 ROAST GENERATOR 🔥</p>
    <p class="poster-tagline">Every Indian parent's favorite comparison, now <b>automated</b>.</p>
  </div>

  <div class="desktop-flank">
    <div class="flank-col">
      <img class="mascot mascot-uncle" src="assets/mascot-uncle.png" alt="" />
    </div>
    <div class="flank-col">
      <img class="mascot mascot-topper" src="assets/mascot-topper.png" alt="" />
      <div class="topper-tag">
        <div class="name">Sharma Ji Ka Beta</div>
        <ul class="topper-checklist">
          <li>Topper</li>
          <li>Disciplined</li>
          <li>Family ka naam roshan</li>
          <li>Sab kuch perfect</li>
        </ul>
      </div>
    </div>
  </div>
```

`.mascot-solo` (uncle only) is the mobile version; `.desktop-flank` (uncle + topper with checklist) is the desktop version. Both are always in the DOM; CSS in the next step shows exactly one of them at a time based on viewport width, so no JS is needed to pick between them.

- [ ] **Step 2: Add the mascot CSS**

In `style.css`, add this new block right after the `.poster-tagline b` rule from Task 1:

```css
/* ---------- mascots ---------- */

.mascot {
  width: 116px;
  height: auto;
  display: block;
  filter: drop-shadow(0 10px 18px rgba(0, 0, 0, 0.45));
  -webkit-mask-image: radial-gradient(closest-side, black 62%, transparent 100%);
  mask-image: radial-gradient(closest-side, black 62%, transparent 100%);
}

.mascot-uncle {
  width: 108px;
}

.mascot-topper {
  width: 116px;
  border-radius: 50%;
}

.mascot-solo {
  display: flex;
  justify-content: center;
  margin-bottom: 4px;
}

.desktop-flank {
  display: none;
}

.flank-col {
  flex: 0 0 200px;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-top: 26px;
}

.flank-col .mascot {
  width: 150px;
}

.flank-col .mascot-topper {
  width: 158px;
}

.topper-tag {
  margin-top: 10px;
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.18);
  border-radius: 10px;
  padding: 8px 14px;
  text-align: center;
  backdrop-filter: blur(2px);
}

.topper-tag .name {
  color: #fff;
  font-weight: 700;
  font-size: 0.85rem;
  font-family: var(--font-body);
}

.topper-checklist {
  margin: 8px 0 0;
  padding: 0;
  list-style: none;
  text-align: left;
}

.topper-checklist li {
  color: #e9def6;
  font-size: 0.78rem;
  margin-bottom: 4px;
  display: flex;
  align-items: center;
  gap: 6px;
}

.topper-checklist li::before {
  content: '✅';
  font-size: 0.75rem;
}

@media (min-width: 900px) {
  .mascot-solo {
    display: none;
  }

  .desktop-flank {
    display: flex;
    align-items: flex-start;
    justify-content: center;
    gap: 28px;
    width: 100%;
  }
}
```

- [ ] **Step 3: Verify in Chrome at both widths**

Reload at a mobile width (~390px): only the uncle mascot shows, centered above the title. Resize to a desktop width (≥900px): the mobile uncle disappears and both mascots appear flanking the title area, uncle on the left, topper on the right with the "Sharma Ji Ka Beta" name tag and 4-item checklist beneath it. Confirm the mascots have a soft circular vignette (not hard rectangular edges) via the mask.

- [ ] **Step 4: Run tests and commit**

```bash
cd "C:\Users\Shreena\SharmaJiKaBeta"
npm test
git add index.html style.css
git commit -m "Add responsive mascot placement to the form screen

Mobile shows just the uncle mascot above the title; desktop (>=900px)
shows both mascots flanking the title, with the topper's 'Sharma Ji
Ka Beta' checklist. Both layouts are always in the DOM -- a single
media query picks which one is visible, no JS layout logic needed.

Part of the poster/mascot visual pivot: docs/superpowers/specs/2026-08-24-poster-mascot-pivot-design.md"
```

---

## Task 3: Mascots on the result screen

**Files:**
- Modify: `index.html` (new markup before `#result`)
- Modify: `style.css` (new rule)

**Interfaces:**
- Consumes: `.mascot`, `.mascot-uncle`, `.mascot-topper` from Task 2.
- Produces: `.mascot-row`, `#result-mascots` -- consumed by Task 8 (`.has-result` toggles its visibility).

- [ ] **Step 1: Add the result-screen mascot row**

In `index.html`, add this immediately before the `<div id="result" ...>` line (i.e. after the `<p class="consulting ...">` line, not before it):

```html
  <div class="mascot-row" id="result-mascots">
    <img class="mascot mascot-uncle" src="assets/mascot-uncle.png" alt="" />
    <img class="mascot mascot-topper" src="assets/mascot-topper.png" alt="" />
  </div>
```

It has no `hidden` class yet -- Task 9 wires its visibility to whether a result exists. For now it will show at all times; that's expected and gets corrected in Task 9, not before, since `.has-result` doesn't exist until then.

- [ ] **Step 2: Add the CSS**

In `style.css`, add right after the `@media (min-width: 900px) { ... }` block from Task 2:

```css
.mascot-row {
  display: flex;
  justify-content: center;
  gap: 18px;
  margin-bottom: 12px;
}

.mascot-row .mascot {
  width: 84px;
}
```

- [ ] **Step 3: Verify in Chrome**

Reload. Both mascots should now show as a small row above the "Consulting Sharma ji…" text (which is itself still hidden at this point in the plan -- you're only confirming the row renders and looks right, not the full result flow). Confirm it looks reasonable at both mobile and desktop widths (same size at both -- this one doesn't flank, it's always a compact row per the spec).

- [ ] **Step 4: Run tests and commit**

```bash
cd "C:\Users\Shreena\SharmaJiKaBeta"
npm test
git add index.html style.css
git commit -m "Add the result-screen mascot row (both mascots, compact)

Visibility gating (shown only once a result exists) lands in a later
task once the has-result mechanism exists -- for now it's always
visible, which is expected at this point in the plan.

Part of the poster/mascot visual pivot: docs/superpowers/specs/2026-08-24-poster-mascot-pivot-design.md"
```

---

## Task 4: Sticky-note content pools

**Files:**
- Modify: `roastBank.json` (new top-level keys)
- Modify: `roastEngine.test.js` (extend the pool-size-floor test)

**Interfaces:**
- Produces: `roastBank.stickyWarning`, `roastBank.stickyMarathon`, `roastBank.stickyFactsNotFeelings` (each a flat array of 8 plain strings, no `{token}` interpolation -- these render before any input exists, so there's nothing to interpolate) -- consumed by Task 5's rendering.
- Consumes: nothing new.

- [ ] **Step 1: Add the three new pools**

In `roastBank.json`, add three new top-level keys. Insert them after the closing `]` of `"wildcard"` (i.e. as new keys before the file's final closing `}`):

```json
  ,
  "stickyWarning": [
    "Beta, sach sunne ke liye taiyaar ho? 😬",
    "Warning: results may cause a phone call to your mother. 😅",
    "This form doesn't do 'gentle'. Fill responsibly. 😬",
    "Deep breath. Sharma Ji doesn't do participation trophies. 😅",
    "Beti, ready ho? Sharma Ji is already judging. 😬",
    "No refunds on feelings hurt during this process. 😅",
    "Last chance to close the tab. Just saying. 😬",
    "Brace yourself — Sharma Ji has heard worse, but not much worse. 😅"
  ],
  "stickyMarathon": [
    "Sharma Ji ka beta already ran a marathon at your age 😢",
    "Sharma Ji ka beta bought a flat before he turned this age 😢",
    "Sharma Ji ka beta had two promotions by this age 😢",
    "Sharma Ji ka beta was already married with a kid on the way at your age 😢",
    "Sharma Ji ka beta cleared a national exam on the first try at your age 😢",
    "Sharma Ji ka beta was managing a whole team at your age 😢",
    "Sharma Ji ka beta had his own car and no loan at your age 😢",
    "Sharma Ji ka beta sent his parents abroad at your age 😢"
  ],
  "stickyFactsNotFeelings": [
    "Yaad rakhna, yahan feelings nahin, facts dikhenge! 😎",
    "This is a report card, not a therapy session. 😎",
    "No sugarcoating here — just Sharma Ji's honest opinion. 😎",
    "Results are 100% fictional. The sting is 100% real. 😎",
    "Fair warning: this comparison plays no favorites. 😎",
    "Purely for laughs. Your mother, however, is not joking. 😎",
    "Objectively unfair. Subjectively hilarious. 😎",
    "Consider this your annual performance review, unofficial edition. 😎"
  ]
```

The file's structure becomes `{ "career": {...}, ..., "wildcard": [...], "stickyWarning": [...], "stickyMarathon": [...], "stickyFactsNotFeelings": [...] }`. Double-check the JSON is valid (no trailing comma after the last key, comma present between `"wildcard"`'s closing `]` and `"stickyWarning"`).

- [ ] **Step 2: Extend the pool-size-floor test to cover the new pools**

In `roastEngine.test.js`, change the `'every roast-bank bucket has at least 4 variants...'` test (lines 174-186) from:

```js
test('every roast-bank bucket has at least 4 variants to avoid obvious repetition', () => {
  for (const gender of ['beta', 'beti']) {
    assert.ok(roastBank.career[gender].length >= 4, `career/${gender}`);
    for (const bracket of ['under25', '25to32', '33plus']) {
      assert.ok(roastBank.ageAchievement[gender][bracket].length >= 4, `ageAchievement/${gender}/${bracket}`);
    }
    for (const status of ['single', 'relationship', 'married', 'parentsAsking']) {
      assert.ok(roastBank.maritalStatus[gender][status].length >= 4, `maritalStatus/${gender}/${status}`);
    }
  }
  assert.ok(roastBank.closingRemarks.length >= 8);
  assert.ok(roastBank.wildcard.length >= 3);
});
```

to:

```js
test('every roast-bank bucket has at least 8 variants to avoid obvious repetition', () => {
  for (const gender of ['beta', 'beti']) {
    assert.ok(roastBank.career[gender].length >= 8, `career/${gender}`);
    for (const bracket of ['under25', '25to32', '33plus']) {
      assert.ok(roastBank.ageAchievement[gender][bracket].length >= 8, `ageAchievement/${gender}/${bracket}`);
    }
    for (const status of ['single', 'relationship', 'married', 'parentsAsking']) {
      assert.ok(roastBank.maritalStatus[gender][status].length >= 8, `maritalStatus/${gender}/${status}`);
    }
  }
  assert.ok(roastBank.closingRemarks.length >= 8);
  assert.ok(roastBank.wildcard.length >= 8);
  assert.ok(roastBank.achievementReaction.length >= 8);
  assert.ok(roastBank.stickyWarning.length >= 8);
  assert.ok(roastBank.stickyMarathon.length >= 8);
  assert.ok(roastBank.stickyFactsNotFeelings.length >= 8);
});
```

This raised threshold will fail right now for `career`, `ageAchievement`, `maritalStatus`, and `wildcard` -- they're still at their old sizes (Task 6 grows them). That's expected; this step only wires up the new sticky pools' coverage. Run the test now and confirm it fails specifically on the pools Task 6 hasn't touched yet, not on the three new sticky pools (which should already pass, since Step 1 added exactly 8 each).

- [ ] **Step 3: Run the test and confirm the expected partial failure**

```bash
cd "C:\Users\Shreena\SharmaJiKaBeta"
npm test
```

Expected: the new pool-size test FAILS, but specifically on `career/beta` (or whichever assertion the test runner reaches first) -- not on `stickyWarning`/`stickyMarathon`/`stickyFactsNotFeelings`. All other tests still pass. This is a known, temporary red state; Task 6 turns it green. Do not attempt to fix it in this task.

- [ ] **Step 4: Commit**

```bash
cd "C:\Users\Shreena\SharmaJiKaBeta"
git add roastBank.json roastEngine.test.js
git commit -m "Add sticky-note content pools (stickyWarning/Marathon/FactsNotFeelings)

8 variants each, matching the mockup's established Hinglish/English
register. Plain strings with no {token} interpolation -- these render
pre-submit, before any input exists to interpolate. Raised the
pool-size-floor test to >=8 across the board; this expectedly fails
on career/ageAchievement/maritalStatus/wildcard until Task 6 grows
those pools to match.

Part of the poster/mascot visual pivot: docs/superpowers/specs/2026-08-24-poster-mascot-pivot-design.md"
```

---

## Task 5: Render the sticky notes

**Files:**
- Modify: `index.html` (sticky-note container markup)
- Modify: `style.css` (sticky-note CSS)
- Modify: `app.js` (pick-and-render logic)

**Interfaces:**
- Consumes: `roastBank.stickyWarning/stickyMarathon/stickyFactsNotFeelings` from Task 4.
- Produces: nothing consumed by later tasks (self-contained).

- [ ] **Step 1: Add the sticky-note containers**

These are two separate insertion points, not one -- the mockup places its pre-form stickies before the form card and its trailing sticky after it (confirm against `app-mockup-v2-poster.html`: `.stickies-mobile` sits before `.card`, `.sticky.rot-l2` sits after it, at every mobile-form occurrence).

In `index.html`, add this right after the `.desktop-flank` block from Task 2 (i.e. between the mascots and the form):

```html
  <div class="stickies-mobile" id="stickies-pre"></div>
```

And add this immediately after the form's closing `</form>` tag:

```html
  <div class="sticky-trailing" id="sticky-trailing"></div>
```

`#stickies-pre` holds the warning sticky (always) and the facts-not-feelings sticky (desktop only -- Task 2's mobile-form layout only had room for one pre-form sticky, per the mockup's own mobile trim). `#sticky-trailing` holds the marathon sticky, positioned after the form. app.js fills both in Step 3.

- [ ] **Step 2: Add the sticky-note CSS**

In `style.css`, add this block right after the `.mascot-row .mascot` rule from Task 3:

```css
/* ---------- sticky notes ---------- */

.sticky {
  position: relative;
  background: var(--sticky-yellow);
  color: #3a2f10;
  font-family: var(--font-display);
  font-size: 0.82rem;
  line-height: 1.3;
  padding: 12px 14px 14px;
  width: 148px;
  border-radius: 2px;
  box-shadow: 3px 5px 10px rgba(0, 0, 0, 0.35);
}

.sticky::before {
  content: '';
  position: absolute;
  top: -7px;
  left: 50%;
  transform: translateX(-50%);
  width: 13px;
  height: 13px;
  background: var(--sticky-pin);
  border-radius: 50%;
  box-shadow: 0 2px 3px rgba(0, 0, 0, 0.4);
}

.sticky.rot-l {
  transform: rotate(-6deg);
}

.sticky.rot-r {
  transform: rotate(5deg);
}

.sticky.rot-l2 {
  transform: rotate(-3deg);
}

.stickies-mobile {
  display: flex;
  gap: 10px;
  justify-content: center;
  flex-wrap: wrap;
  margin: 10px 0 16px;
}

.stickies-mobile .sticky {
  width: 118px;
  font-size: 0.74rem;
  padding: 10px 10px 12px;
}

.stickies-mobile .sticky.facts-sticky {
  display: none;
}

.sticky-trailing {
  display: flex;
  justify-content: center;
  margin-top: 14px;
}

@media (min-width: 900px) {
  .stickies-mobile .sticky.facts-sticky {
    display: block;
  }

  .stickies-mobile .sticky {
    width: 148px;
    font-size: 0.82rem;
    padding: 12px 14px 14px;
  }
}
```

- [ ] **Step 3: Pick and render the three stickies on load**

In `app.js`, add this near the top of the file, right after the `ACHIEVEMENT_EXAMPLES` constant:

```js
import roastBank from './roastBank.json' with { type: 'json' };

function pickRandom(pool) {
  return pool[Math.floor(Math.random() * pool.length)];
}

function renderStickyNotes() {
  const preEl = document.getElementById('stickies-pre');
  const trailingEl = document.getElementById('sticky-trailing');

  const warning = document.createElement('div');
  warning.className = 'sticky rot-l';
  warning.textContent = pickRandom(roastBank.stickyWarning);
  preEl.appendChild(warning);

  const facts = document.createElement('div');
  facts.className = 'sticky rot-r facts-sticky';
  facts.textContent = pickRandom(roastBank.stickyFactsNotFeelings);
  preEl.appendChild(facts);

  const marathon = document.createElement('div');
  marathon.className = 'sticky rot-l2';
  marathon.textContent = pickRandom(roastBank.stickyMarathon);
  trailingEl.appendChild(marathon);
}
renderStickyNotes();
```

Note `import roastBank from './roastBank.json' with { type: 'json' }` -- this is the same JSON-import syntax `roastEngine.js` already uses (see `roastEngine.js:1`), so it needs no new tooling.

The `facts-sticky` element is always created and inserted (Step 3 doesn't skip it on mobile) -- Step 2's CSS is what hides it below 900px, matching the same "render both, let CSS pick" pattern used for the mascots in Task 2. This means a mobile visitor still gets a valid pick from `stickyFactsNotFeelings` sitting inert in the DOM; that's fine, it's just not shown.

- [ ] **Step 4: Verify in Chrome**

Reload at mobile width: two sticky notes show (warning above the form, marathon below it) -- no facts-not-feelings sticky visible. Resize to desktop width: a third sticky (facts-not-feelings) appears alongside the warning sticky. Reload a few times and confirm the text varies (not the same line every time) -- open DevTools and confirm `#stickies-pre` has exactly 2 children (one of them `display:none` on mobile) and `#sticky-trailing` has exactly 1.

- [ ] **Step 5: Run tests and commit**

```bash
cd "C:\Users\Shreena\SharmaJiKaBeta"
npm test
git add index.html style.css app.js
git commit -m "Render the three scripted sticky notes on page load

Picked once per page load from the pools added in the prior task --
not gender-tied, since they show before any input exists. The
facts-not-feelings sticky is desktop-only per the mockup's mobile
trim; it's still rendered (and picked) on mobile, just hidden via CSS
rather than skipped, matching the same render-both-let-CSS-pick
pattern used for the mascots.

Part of the poster/mascot visual pivot: docs/superpowers/specs/2026-08-24-poster-mascot-pivot-design.md"
```

---

## Task 6: Form restyle -- 2-column grid, heading, mobile single-column

**Files:**
- Modify: `index.html` (form field reordering, new heading, `.card`/`.form-grid` wrappers)
- Modify: `style.css` (grid rules, mobile override, `min-width:0` fix)

**Interfaces:**
- Consumes: nothing new.
- Produces: nothing consumed by later tasks (self-contained), except that Task 8 needs the form wrapped in an identifiable container -- this task provides `#form-panel` for that purpose.

- [ ] **Step 1: Restructure the form markup**

In `index.html`, replace the entire `<form id="roast-form">...</form>` block with:

```html
  <div class="form-panel" id="form-panel">
    <form id="roast-form" class="card">
      <h3>Tell Sharma Ji about yourself 😎</h3>
      <div class="form-grid">
        <fieldset class="field">
          <legend class="field-label">Gender</legend>
          <div class="gender-toggle">
            <label>
              <input type="radio" name="gender" value="beta" checked />
              <span class="toggle-btn">Beta (son)</span>
            </label>
            <label>
              <input type="radio" name="gender" value="beti" />
              <span class="toggle-btn">Beti (daughter)</span>
            </label>
          </div>
        </fieldset>

        <div class="field">
          <label class="field-label" for="job">Your field / job</label>
          <input type="text" id="job" name="job" />
        </div>

        <div class="field field-full">
          <label class="field-label" for="name">Name (optional)</label>
          <input type="text" id="name" name="name" maxlength="20" />
        </div>

        <fieldset class="field field-full">
          <legend class="field-label">Marital status</legend>
          <div class="marital-grid">
            <label>
              <input type="radio" name="maritalStatus" value="single" checked />
              <span class="tile">Single</span>
            </label>
            <label>
              <input type="radio" name="maritalStatus" value="relationship" />
              <span class="tile">In a relationship</span>
            </label>
            <label>
              <input type="radio" name="maritalStatus" value="married" />
              <span class="tile">Married</span>
            </label>
            <label>
              <input type="radio" name="maritalStatus" value="parentsAsking" />
              <span class="tile">Parents are already asking</span>
            </label>
          </div>
        </fieldset>

        <div class="field field-full">
          <label class="field-label" for="age">Age</label>
          <div class="age-row">
            <input type="range" id="age" name="age" min="15" max="75" value="25" />
            <output class="age-value" id="age-value" for="age">25</output>
          </div>
        </div>

        <div class="field field-full">
          <label class="field-label" for="achievement">Your one achievement (optional)</label>
          <input type="text" id="achievement" name="achievement" maxlength="60" />
          <div class="char-count" id="achievement-count" aria-live="polite">60 characters left</div>
        </div>
      </div>
      <button type="submit" id="submit-btn" class="submit-btn">Roast me 🔥</button>
      <p class="form-warning">Warning: Sharma Ji is brutally honest!</p>
    </form>
  </div>
```

Two content changes from the current form, both matching the mockup exactly: Job moves up to pair with Gender (previously it came after Age), and Marital status gains its 4th option is unchanged (it already has all 4 -- only the pairing/order changes). `id="roast-form"` keeps its id so `app.js`'s `document.getElementById('roast-form')` (line 14) doesn't need to change.

- [ ] **Step 2: Add the card/grid CSS, replacing the old bare-form styling**

In `style.css`, change the `form { ... }` rule (lines 49-57) from:

```css
form {
  width: 100%;
  max-width: 480px;
  background: var(--paper);
  border: 2px solid var(--ink);
  border-radius: 14px;
  padding: 20px;
  box-shadow: 6px 6px 0 var(--ink);
}
```

to:

```css
.form-panel {
  width: 100%;
  max-width: 480px;
}

.card {
  width: 100%;
  background: var(--paper);
  border: 2px solid var(--ink);
  border-radius: 16px;
  padding: 22px;
  box-shadow: 6px 6px 0 var(--ink), 0 30px 50px rgba(0, 0, 0, 0.4);
}

.card h3 {
  margin: 0 0 18px;
  font-family: var(--font-body);
  font-size: 1.15rem;
  font-weight: 700;
}

/* mobile card is too narrow for Gender+Job to share a row without
   cramping the toggle buttons and clipping the job placeholder --
   stack every field full-width by default; the 2-column pairing is a
   desktop-only enhancement, added below */
.form-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 16px 14px;
}

@media (min-width: 900px) {
  .form-grid {
    grid-template-columns: 1fr 1fr;
  }
}

.field-full {
  grid-column: 1 / -1;
}
```

(The 480px `max-width` cap on `.form-panel` looks like it would prevent the 2-column grid from ever having room to breathe on desktop -- it doesn't, because Task 9 changes `.form-panel`'s max-width behavior when a result is showing. Pre-result, the form staying capped at 480px even on a wide desktop viewport is correct and matches the mockup's own pre-submit desktop screen.)

Change the `.field` rule (lines 59-63) -- it stays the same, but remove its old `margin-bottom: 20px` since the grid's own `gap` now handles spacing:

```css
.field {
  border: none;
  padding: 0;
}
```

- [ ] **Step 3: Fix the toggle/tile min-width grid quirk**

In `style.css`, the existing `.gender-toggle .toggle-btn` rule (lines 114-125) and `.marital-grid .tile` rule (lines 167-180) both need `min-width: 0` added — without it, a longer label (e.g. "Beti (daughter)" or "Parents are already asking") forces its `1fr` grid track wider than its siblings', producing uneven button sizes. Change:

```css
.gender-toggle .toggle-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 14px 8px;
  border: 2px solid var(--ink);
  border-radius: 10px;
  font-weight: 700;
  cursor: pointer;
  background: #fff;
  text-align: center;
}
```

to:

```css
.gender-toggle .toggle-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 14px 8px;
  border: 2px solid var(--ink);
  border-radius: 10px;
  font-weight: 700;
  cursor: pointer;
  background: #fff;
  text-align: center;
  /* grid items default to a content-based min-width, so a longer label
     can force its 1fr track wider than its sibling's -- min-width:0
     lets both tracks split evenly and wrap instead */
  min-width: 0;
}
```

And:

```css
.marital-grid .tile {
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 12px 8px;
  border: 2px solid var(--ink);
  border-radius: 10px;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
  background: #fff;
  min-height: 56px;
}
```

to:

```css
.marital-grid .tile {
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 12px 8px;
  border: 2px solid var(--ink);
  border-radius: 10px;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
  background: #fff;
  min-height: 56px;
  min-width: 0;
}
```

This alone is not sufficient in the live app, unlike in the mockup: the mockup's `.toggle-btn`/`.tile` are bare `<div>`s and direct children of the grid container, so `min-width:0` on them reaches the grid track sizing directly. The live app's markup wraps each one in a `<label>` (for the visually-hidden radio input) -- `<label>` is the direct child of `.gender-toggle`/`.marital-grid` and thus the actual CSS Grid item, not `.toggle-btn`/`.tile` themselves, so the grid's content-based min-width sizing reads from the label's content, unaffected by `min-width:0` on the span/div inside it (verified: "Beta (son)" vs "Beti (daughter)" render at 84px vs 112px with only the rule above, ~98px/98px once the label itself also gets `min-width:0`). Add:

```css
.gender-toggle label,
.marital-grid label {
  min-width: 0;
}
```

- [ ] **Step 4: Add the submit button and form-warning styling**

The existing `button[type='submit']` rule already gives the right look, but rename its class hook to match the new markup's `.submit-btn` class (added in Step 1) instead of relying on the type selector, and add the warning line. Change (style.css lines 216-239):

```css
button[type='submit'] {
  display: block;
  width: 100%;
  padding: 14px;
  margin-top: 8px;
  font-family: var(--font-display);
  font-size: 1.2rem;
  border: 2px solid var(--ink);
  border-radius: 10px;
  cursor: pointer;
}

/* Shared with .regenerate-btn so the two visually-identical red buttons
   can't drift out of sync -- one declaration, not two copies. */
button[type='submit'],
.regenerate-btn {
  background: var(--red);
  color: #fff;
}

button[type='submit']:hover,
.regenerate-btn:hover {
  background: #942a24;
}
```

to:

```css
.submit-btn {
  display: block;
  width: 100%;
  padding: 13px;
  margin-top: 6px;
  font-family: var(--font-display);
  font-size: 1.1rem;
  font-weight: 700;
  border: 2px solid var(--ink);
  border-radius: 10px;
  cursor: pointer;
}

/* Shared with .regenerate-btn so the two visually-identical red buttons
   can't drift out of sync -- one declaration, not two copies. */
.submit-btn,
.regenerate-btn {
  background: var(--red);
  color: #fff;
}

.submit-btn:hover,
.regenerate-btn:hover {
  background: #942a24;
}

.form-warning {
  text-align: center;
  font-size: 0.8rem;
  color: var(--ink-soft);
  margin: 10px 0 0;
  font-style: italic;
}
```

The sticker-shadow rule block further down (lines 182-202) references `button[type='submit']` twice -- update both to `.submit-btn` so the shadow/press-down treatment keeps applying:

```css
.gender-toggle .toggle-btn,
.marital-grid .tile,
.submit-btn,
.regenerate-btn,
.download-btn {
  box-shadow: 4px 4px 0 var(--ink);
  transition: transform 100ms ease, box-shadow 100ms ease;
}

.gender-toggle .toggle-btn:active,
.marital-grid .tile:active,
.submit-btn:active,
.regenerate-btn:active,
.download-btn:active {
  transform: translate(2px, 2px);
  box-shadow: 2px 2px 0 var(--ink);
}
```

- [ ] **Step 5: Verify in Chrome at both widths**

Reload at mobile width: Gender, Job, Name, Marital status (2x2, all 4 options), Age, Achievement each stack full-width, one per row -- confirm the "Beta (son)"/"Beti (daughter)" toggle buttons are the same width as each other, and the job input shows its full placeholder text without clipping (it will be empty since there's no placeholder set on `#job` currently -- that's fine, just confirm the input itself isn't visually cramped). Resize to desktop: Gender+Job now share a row, Name (full-width) sits alone, Marital status (full-width, 2x2) below it, then Age and Achievement full-width. Submit the form once end-to-end to confirm nothing broke functionally (result should still render below, unstyled by this task -- that's fine, later tasks handle it).

- [ ] **Step 6: Run tests and commit**

```bash
cd "C:\Users\Shreena\SharmaJiKaBeta"
npm test
git add index.html style.css
git commit -m "Restyle the form: 2-column grid, card heading, mobile single-column

Gender+Job now pair on desktop (previously Job came after Age, no
pairing at all); mobile stacks every field full-width to avoid the
cramped toggle-button and clipped-placeholder issues a 2-column grid
causes at narrow widths. Also fixes a pre-existing CSS Grid min-width
quirk that made unevenly-worded toggle/tile buttons render at uneven
widths, at any breakpoint.

Part of the poster/mascot visual pivot: docs/superpowers/specs/2026-08-24-poster-mascot-pivot-design.md"
```

---

## Task 7: Report-card icons

**Files:**
- Modify: `cardRenderer.js` (row icon lookup, heading, stamp emoji)

**Interfaces:**
- Consumes: nothing new.
- Produces: nothing consumed elsewhere (self-contained).

- [ ] **Step 1: Add a row-icon lookup and render it into the subject cell**

In `cardRenderer.js`, change the `ROW_LABELS` constant (lines 1-6) from:

```js
const ROW_LABELS = {
  career: 'Career',
  ageAchievement: 'Age Achievement',
  maritalStatus: 'Marital Status',
  achievement: 'Your Achievement'
};
```

to:

```js
const ROW_LABELS = {
  career: 'Career',
  ageAchievement: 'Age Achievement',
  maritalStatus: 'Marital Status',
  achievement: 'Your Achievement'
};

const ROW_ICONS = {
  career: '💼',
  ageAchievement: '🎂',
  maritalStatus: '❤️',
  achievement: '🏆'
};
```

Change `buildTable()`'s subject-cell line (line 40) from:

```js
    addEl(tr, 'td', { className: 'subject', text: ROW_LABELS[row.row] ?? row.row });
```

to:

```js
    const icon = ROW_ICONS[row.row];
    const label = ROW_LABELS[row.row] ?? row.row;
    addEl(tr, 'td', { className: 'subject', text: icon ? `${icon} ${label}` : label });
```

- [ ] **Step 2: Add the "📋" prefix to the Report Card heading and a stamp emoji**

Change `renderCard()`'s heading line (line 169) from:

```js
  addEl(card, 'h2', { text: 'Report Card' });
```

to:

```js
  addEl(card, 'div', { className: 'stamp-emoji', text: '😂' });
  addEl(card, 'h2', { text: '📋 Report Card' });
```

(This adds the `.stamp-emoji` div right before the heading in source order, but it's positioned absolutely via CSS added in Step 3, so DOM order relative to the heading doesn't affect its visual placement -- it just needs to be inside `.report-card` for the `position: absolute` to anchor correctly, same as `.stamp` already does.)

- [ ] **Step 3: Add the stamp-emoji CSS**

In `style.css`, add this immediately after the existing `.stamp { ... }` rule (after line 378, before `.stamp.glow-pulse`):

```css
.stamp-emoji {
  position: absolute;
  top: 8px;
  right: 100px;
  font-size: 1.3rem;
  transform: rotate(-8deg);
}
```

- [ ] **Step 4: Verify in Chrome**

Submit the form. Confirm the report card shows: a small 😂 emoji near the "NEEDS IMPROVEMENT" stamp (not overlapping it), "📋 Report Card" as the heading, and each row prefixed with its icon (💼 Career, 🎂 Age Achievement, ❤️ Marital Status, and 🏆 Your Achievement if you filled in the achievement field). Confirm the icons don't break the table's existing column-width layout (they're small, expect no wrapping issues).

- [ ] **Step 5: Run tests and commit**

```bash
cd "C:\Users\Shreena\SharmaJiKaBeta"
npm test
git add cardRenderer.js style.css
git commit -m "Add report-card row icons, heading emoji, and stamp emoji

Row icons (career/age/marital/achievement) render inline with each
subject label; the heading gains a clipboard emoji and the stamp
gains a small rotated laughing-emoji accent beside it. Purely a
rendering change -- roastEngine.js's row data is untouched.

Part of the poster/mascot visual pivot: docs/superpowers/specs/2026-08-24-poster-mascot-pivot-design.md"
```

---

## Task 8: Action-button restyle

**Files:**
- Modify: `style.css` (`.card-actions`, `.regenerate-btn`, `.download-btn`)

**Interfaces:**
- Consumes: nothing new.
- Produces: nothing consumed elsewhere.

- [ ] **Step 1: Restyle the action row**

In `style.css`, change the `.card-actions` block through `.download-btn:hover` (lines 400-430) from:

```css
.card-actions {
  width: 100%;
  max-width: 480px;
  margin-top: 12px;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}

.card-actions button {
  padding: 12px;
  font-family: var(--font-display);
  font-size: 1.05rem;
  border-radius: 10px;
  border: 2px solid var(--ink);
  cursor: pointer;
}

.card-actions button:disabled {
  opacity: 0.6;
  cursor: default;
}

.download-btn {
  background: #fff;
  color: var(--ink);
}

.download-btn:hover {
  background: var(--gold-dim);
}
```

to:

```css
.card-actions {
  width: 100%;
  max-width: 480px;
  margin-top: 12px;
}

/* full-width, same sticker-button weight as the primary "Roast me"
   submit button -- the two are the same action (generate a roast),
   so they read as the same kind of thing */
.regenerate-btn {
  display: block;
  width: 100%;
  padding: 13px;
  font-family: var(--font-display);
  font-size: 1.1rem;
  font-weight: 700;
  border-radius: 10px;
  border: 2px solid var(--ink);
  cursor: pointer;
}

.regenerate-btn:disabled {
  opacity: 0.6;
  cursor: default;
}

/* secondary action -- small text link under the button, not a second
   button, so it doesn't visually compete with the primary re-roll action */
.download-btn {
  display: block;
  width: 100%;
  margin-top: 10px;
  padding: 4px;
  border: none;
  background: none;
  text-align: center;
  font-family: var(--font-body);
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--ink-soft);
  cursor: pointer;
  box-shadow: none !important;
}

.download-btn:hover {
  color: var(--ink);
  background: none;
}

.download-btn:disabled {
  opacity: 0.6;
  cursor: default;
}
```

(`box-shadow: none !important` on `.download-btn` overrides the sticker-shadow rule from Task 6 Step 4, which still lists `.download-btn` as one of its selectors -- rather than editing that shared rule again and risking drift, this one override keeps the download link's "not a button" look without touching the shared rule's other four selectors.)

- [ ] **Step 2: Verify in Chrome**

Submit the form. Confirm "Roast me again 🔥" now spans the full card width with the same look (padding, font-size, sticker-shadow) as the "Roast me 🔥" submit button above it. Confirm "Download" now sits as small text beneath it, no border/shadow/button-box, and darkens slightly on hover. Click both to confirm they still work (regenerate produces a new roast; download still saves a PNG) -- disabled/pre-settle states should still visually dim as before.

- [ ] **Step 3: Run tests and commit**

```bash
cd "C:\Users\Shreena\SharmaJiKaBeta"
npm test
git add style.css
git commit -m "Restyle report-card actions: full-width regenerate, text-link download

'Roast me again' now matches the primary 'Roast me' button's exact
weight (full-width, same padding/font-size/shadow) since they're the
same action. 'Download' becomes a small text link beneath it instead
of a second button, so it doesn't visually compete with the primary
action.

Part of the poster/mascot visual pivot: docs/superpowers/specs/2026-08-24-poster-mascot-pivot-design.md"
```

---

## Task 9: Same-screen result -- desktop side-by-side, mobile swap-in-place

**Files:**
- Modify: `index.html` (wrap form-panel + result in a shared row container)
- Modify: `style.css` (`.has-result` layout rules)
- Modify: `cardRenderer.js` (Edit-answers link + callback)
- Modify: `app.js` (toggle `.has-result`, wire the edit-answers callback)

**Interfaces:**
- Consumes: `#form-panel` (Task 6), `#result-mascots` (Task 3).
- Produces: `renderCard(container, result, onRegenerate, onEditAnswers)` -- a new 4th parameter. This changes `renderCard`'s existing call sites in `app.js`.

- [ ] **Step 1: Wrap the form panel and result together**

In `index.html`, wrap the existing `#form-panel` div (from Task 6) and the `#result` div together in a new container. Change:

```html
  <div class="form-panel" id="form-panel">
    ...
  </div>

  <p class="consulting hidden" id="consulting" aria-live="polite">Consulting Sharma ji&hellip;</p>

  <div class="mascot-row" id="result-mascots">
    <img class="mascot mascot-uncle" src="assets/mascot-uncle.png" alt="" />
    <img class="mascot mascot-topper" src="assets/mascot-topper.png" alt="" />
  </div>

  <div id="result" aria-live="polite"></div>
```

to:

```html
  <p class="consulting hidden" id="consulting" aria-live="polite">Consulting Sharma ji&hellip;</p>

  <div class="result-row" id="result-row">
    <div class="form-panel" id="form-panel">
      ...
    </div>
    <div class="result-panel">
      <div class="mascot-row" id="result-mascots">
        <img class="mascot mascot-uncle" src="assets/mascot-uncle.png" alt="" />
        <img class="mascot mascot-topper" src="assets/mascot-topper.png" alt="" />
      </div>
      <div id="result" aria-live="polite"></div>
    </div>
  </div>
```

(`...` above stands for the form-panel's existing full content from Task 6 -- move the whole block, don't retype it. The consulting message stays outside `.result-row` since it's a transient full-width state, not part of either panel.)

- [ ] **Step 2: Add the layout CSS**

In `style.css`, add this block right after the `.mascot-row .mascot` rule from Task 3:

```css
/* ---------- same-screen result layout ---------- */

.result-row {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
}

.result-panel {
  width: 100%;
  max-width: 480px;
}

#result:empty {
  display: none;
}

#result-mascots {
  display: none;
}

.has-result #result-mascots {
  display: flex;
}

.has-result #form-panel {
  display: none;
}

@media (min-width: 900px) {
  .result-row.has-result {
    flex-direction: row;
    justify-content: center;
    align-items: flex-start;
    gap: 24px;
    max-width: 1040px;
  }

  .has-result #form-panel {
    display: block;
    flex: 1 1 480px;
  }

  .has-result .result-panel {
    flex: 1 1 480px;
  }
}
```

`#result:empty` hides the result column entirely before any submit (so an empty `.result-panel` doesn't reserve visible space) -- once `renderCard()` puts content in it, `:empty` no longer matches and it's shown. `#result-mascots` starts hidden via its own unconditional rule and only `.has-result #result-mascots` (triggered by Step 5's class toggle) reveals it -- it can't reuse `#result:empty` for this since the mascots live in a sibling element, not inside `#result` itself, so `:empty` can't target them.

- [ ] **Step 3: Add the Edit-answers link to the rendered card**

In `cardRenderer.js`, change `renderCard`'s signature and add the link. Change (line 164):

```js
export function renderCard(container, result, onRegenerate) {
```

to:

```js
export function renderCard(container, result, onRegenerate, onEditAnswers) {
```

Right after the line `const stamp = addEl(card, 'div', { className: 'stamp', text: STAMP_TEXT });` (line 168), add:

```js
  const editLink = addEl(card, 'div', { className: 'edit-link', text: '← Edit answers' });
  editLink.addEventListener('click', onEditAnswers);
```

- [ ] **Step 4: Add the edit-link CSS (mobile-only, matching the mockup)**

In `style.css`, add right after the `@media (min-width: 900px) { ... }` block from Step 2 (append inside a new rule, not nested inside that block -- add as its own top-level addition after it):

```css
.edit-link {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--ink-soft);
  margin-bottom: 10px;
  cursor: pointer;
}

.edit-link:hover {
  color: var(--ink);
}

@media (min-width: 900px) {
  .edit-link {
    display: none;
  }
}
```

(Desktop hides it because the form is already visible side-by-side there -- there's nothing to "edit back" to, it's already showing.)

- [ ] **Step 5: Toggle `.has-result` and wire the edit-answers callback in app.js**

In `app.js`, add a reference to the new wrapper near the top (right after the `resultEl` line):

```js
const resultRowEl = document.getElementById('result-row');
```

Add this function near `finish()`:

```js
function editAnswers() {
  resultRowEl.classList.remove('has-result');
  resultEl.textContent = '';
  formPanelHeadingScrollIntoView();
}

function formPanelHeadingScrollIntoView() {
  document.getElementById('form-panel').scrollIntoView({ behavior: 'smooth', block: 'start' });
}
```

Change `regenerate()` (lines 68-72) from:

```js
function regenerate() {
  const result = tryGenerateRoast(lastInput);
  if (!result) return;
  renderCard(resultEl, result, regenerate);
}
```

to:

```js
function regenerate() {
  const result = tryGenerateRoast(lastInput);
  if (!result) return;
  renderCard(resultEl, result, regenerate, editAnswers);
}
```

Change the submit handler's success path (lines 105-107) from:

```js
    lastInput = input;
    renderCard(resultEl, result, regenerate);
    finish();
```

to:

```js
    lastInput = input;
    resultRowEl.classList.add('has-result');
    renderCard(resultEl, result, regenerate, editAnswers);
    finish();
```

- [ ] **Step 6: Verify in Chrome at both widths**

At mobile width: submit the form. The form should disappear entirely, replaced by the mascot row + report card in the same visual slot (no page scroll needed for that swap). Click "← Edit answers" -- the form reappears with your previous values intact (untouched, since it was never destroyed, just hidden), and the page scrolls to it. Submit again; confirm the swap happens again cleanly. At desktop width (≥900px): submit the form -- the form stays visible on the left, the mascot row + report card appear alongside it on the right, no "Edit answers" link visible (not needed, form's already there). Edit a field and resubmit; confirm the result on the right updates in place.

- [ ] **Step 7: Run tests and commit**

```bash
cd "C:\Users\Shreena\SharmaJiKaBeta"
npm test
git add index.html style.css cardRenderer.js app.js
git commit -m "Same-screen result: mobile swap-in-place, desktop side-by-side

A single has-result class, toggled on submit/edit-answers, drives
both layouts entirely through CSS -- mobile hides the form and shows
the result in its slot; desktop keeps both visible side-by-side. No
JS layout-decision logic; the class is the only state.
renderCard() gains an onEditAnswers 4th parameter, called when the
new '<- Edit answers' link (rendered on the card, hidden on desktop)
is clicked.

Part of the poster/mascot visual pivot: docs/superpowers/specs/2026-08-24-poster-mascot-pivot-design.md"
```

---

## Task 10: Grow existing roastBank pools to 8+ variants

**Files:**
- Modify: `roastBank.json` (`career`, `ageAchievement`, `maritalStatus`, `wildcard`)

**Interfaces:**
- Consumes: nothing new.
- Produces: nothing consumed by later tasks except that Task 4's already-raised test threshold now passes.

- [ ] **Step 1: Grow `career` from 6 to 8 per gender**

In `roastBank.json`, append these two entries to `career.beta`'s array (after the existing 6th entry):

```json
      { "rival": "Cracked the CAT with a 99.9 percentile, now at an IIM", "you": "Still '{job}' and your resume still says 'quick learner'" },
      { "rival": "Freelances on the side and still out-earns his own salary", "you": "Still '{job}' and your side hustle is a Duolingo streak" }
```

Append these two entries to `career.beti`'s array:

```json
      { "rival": "Cracked the CAT with a 99.9 percentile, now at an IIM", "you": "Still '{job}' and your resume still says 'quick learner'" },
      { "rival": "Freelances on the side and still out-earns her own salary", "you": "Still '{job}' and your side hustle is a Duolingo streak" }
```

- [ ] **Step 2: Grow `ageAchievement` from 5 to 8 per bracket per gender**

Append to `ageAchievement.beta.under25`:

```json
      { "rival": "Interned at three companies before graduating", "you": "You are {age} and your resume has one bullet point, in Comic Sans" },
      { "rival": "Won a national-level hackathon in his second year", "you": "You are {age} and you once won a free samosa in a raffle" },
      { "rival": "Already has 50,000 followers teaching people how to study", "you": "You are {age} and you still haven't finished that one online course" }
```

Append to `ageAchievement.beta.25to32`:

```json
      { "rival": "Bought his parents a car, cash, no EMI", "you": "You are {age} and you just started an EMI for a phone" },
      { "rival": "Speaks at conferences now, gets flown around", "you": "You are {age} and your last work trip was to the office pantry" },
      { "rival": "Has a financial advisor and a five-year plan", "you": "You are {age} and your five-year plan is 'figure out the next six months'" }
```

Append to `ageAchievement.beta.33plus`:

```json
      { "rival": "On the board of a company he doesn't even run", "you": "You are {age} and you're still 'cc'd' on most important emails" },
      { "rival": "His kids already speak two languages fluently", "you": "You are {age} and you're still fluent in only excuses" },
      { "rival": "Has a succession plan for a business he built from scratch", "you": "You are {age} and you still haven't updated your LinkedIn headline" }
```

Append to `ageAchievement.beti.under25`:

```json
      { "rival": "Interned at three companies before graduating", "you": "You are {age} and your resume has one bullet point, in Comic Sans" },
      { "rival": "Won a national-level hackathon in her second year", "you": "You are {age} and you once won a free samosa in a raffle" },
      { "rival": "Already has 50,000 followers teaching people how to study", "you": "You are {age} and you still haven't finished that one online course" }
```

Append to `ageAchievement.beti.25to32`:

```json
      { "rival": "Bought her parents a car, cash, no EMI", "you": "You are {age} and you just started an EMI for a phone" },
      { "rival": "Speaks at conferences now, gets flown around", "you": "You are {age} and your last work trip was to the office pantry" },
      { "rival": "Has a financial advisor and a five-year plan", "you": "You are {age} and your five-year plan is 'figure out the next six months'" }
```

Append to `ageAchievement.beti.33plus`:

```json
      { "rival": "On the board of a company she doesn't even run", "you": "You are {age} and you're still 'cc'd' on most important emails" },
      { "rival": "Her kids already speak two languages fluently", "you": "You are {age} and you're still fluent in only excuses" },
      { "rival": "Has a succession plan for a business she built from scratch", "you": "You are {age} and you still haven't updated your LinkedIn headline" }
```

- [ ] **Step 3: Grow `maritalStatus` from 5 to 8 per status per gender**

Append to `maritalStatus.beta.single`:

```json
      { "rival": "Has a spreadsheet of shortlisted matches, ranked", "you": "you have a spreadsheet, but it's for fantasy cricket" },
      { "rival": "Aunties fight over who introduces him first", "you": "aunties have started avoiding the topic around you, out of mercy" },
      { "rival": "Already knows his wedding venue, guest list, and caterer", "you": "you still haven't decided what to order for dinner tonight" }
```

Append to `maritalStatus.beta.relationship`:

```json
      { "rival": "Met the family over a formal dinner, everyone approved instantly", "you": "you're still deciding which filter makes your profile picture 'parent-safe'" },
      { "rival": "Already has a shared savings account with his partner", "you": "you still split every bill down to the last rupee, 'on principle'" },
      { "rival": "In-laws-to-be already send him festival sweets", "you": "your parents still think you're 'just friends' with her" }
```

Append to `maritalStatus.beta.married`:

```json
      { "rival": "Cooks for his wife on weekends, unprompted", "you": "you still ask your mother how long to boil an egg" },
      { "rival": "Planned a surprise anniversary trip, flawlessly", "you": "you forgot your own anniversary was this month" },
      { "rival": "His wife brags about him to relatives, unprompted", "you": "your relatives ask your mother if you're 'doing okay'" }
```

Append to `maritalStatus.beta.parentsAsking`:

```json
      { "rival": "His mother has already picked the wedding date and the caterer", "you": "your mother has picked a date too — for 'a serious talk'" },
      { "rival": "Family friends now RSVP to a wedding that hasn't been announced yet", "you": "family friends still ask 'is there someone?' and mean it as a threat" },
      { "rival": "His father has stopped bringing it up — there's nothing left to bring up", "you": "your father brings it up between the soup and the main course, every time" }
```

Append to `maritalStatus.beti.single`:

```json
      { "rival": "Has a spreadsheet of shortlisted matches, ranked", "you": "you have a spreadsheet, but it's for fantasy cricket" },
      { "rival": "Aunties fight over who introduces her first", "you": "aunties have started avoiding the topic around you, out of mercy" },
      { "rival": "Already knows her wedding venue, guest list, and caterer", "you": "you still haven't decided what to order for dinner tonight" }
```

Append to `maritalStatus.beti.relationship`:

```json
      { "rival": "Met the family over a formal dinner, everyone approved instantly", "you": "you're still deciding which filter makes your profile picture 'parent-safe'" },
      { "rival": "Already has a shared savings account with her partner", "you": "you still split every bill down to the last rupee, 'on principle'" },
      { "rival": "In-laws-to-be already send her festival sweets", "you": "your parents still think you're 'just friends' with him" }
```

Append to `maritalStatus.beti.married`:

```json
      { "rival": "Cooks for her husband on weekends, unprompted", "you": "you still ask your mother how long to boil an egg" },
      { "rival": "Planned a surprise anniversary trip, flawlessly", "you": "you forgot your own anniversary was this month" },
      { "rival": "Her husband brags about her to relatives, unprompted", "you": "your relatives ask your mother if you're 'doing okay'" }
```

Append to `maritalStatus.beti.parentsAsking`:

```json
      { "rival": "Her mother has already picked the wedding date and the caterer", "you": "your mother has picked a date too — for 'a serious talk'" },
      { "rival": "Family friends now RSVP to a wedding that hasn't been announced yet", "you": "family friends still ask 'is there someone?' and mean it as a threat" },
      { "rival": "Her father has stopped bringing it up — there's nothing left to bring up", "you": "your father brings it up between the soup and the main course, every time" }
```

- [ ] **Step 4: Grow `wildcard` from 4 to 8**

Append to `wildcard`:

```json
      { "rival": "Somehow always one step ahead", "you": "taking your own steps, at your own pace, {addr}" },
      { "rival": "Living a highlight reel, apparently", "you": "living the actual, unedited version, {addr}" },
      { "rival": "Setting a bar nobody asked for", "you": "not competing in that event, {addr}" },
      { "rival": "Somehow winning at everything, allegedly", "you": "still in the game, which counts for something, {addr}" }
```

- [ ] **Step 5: Validate the JSON and run the full test suite**

```bash
cd "C:\Users\Shreena\SharmaJiKaBeta"
node -e "JSON.parse(require('fs').readFileSync('roastBank.json', 'utf8')); console.log('valid JSON')"
npm test
```

Expected: `valid JSON` prints, and every test passes now, including the pool-size-floor test raised in Task 4 (it was red after Task 4, specifically because these pools weren't grown yet -- this step turns it green).

- [ ] **Step 6: Verify in Chrome**

Submit the form 10-15 times with the same inputs (use "Roast me again") and eyeball the career/age/marital lines -- confirm you see some of the newly-added lines appear (not just the original 4-6), and nothing renders `undefined` or a raw `{token}`.

- [ ] **Step 7: Commit**

```bash
cd "C:\Users\Shreena\SharmaJiKaBeta"
git add roastBank.json
git commit -m "Grow career/ageAchievement/maritalStatus/wildcard pools to 8+ variants

Turns the pool-size-floor test (raised in the sticky-notes task)
green. Content follows the existing established voice in each pool --
no new tone or register introduced.

Part of the poster/mascot visual pivot: docs/superpowers/specs/2026-08-24-poster-mascot-pivot-design.md"
```

---

## Task 11: No-immediate-repeat mechanism

**Files:**
- Modify: `roastEngine.js` (`pickRandom` excluded-retry variant, `generateRoast(input, previousResult)`)
- Modify: `app.js` (`lastResult` tracking)
- Modify: `roastEngine.test.js` (new tests)

**Interfaces:**
- Produces: `generateRoast(input, previousResult)` -- `previousResult` is an optional 2nd parameter, `undefined` on first call (existing behavior unchanged when omitted).
- Consumes: nothing new.

- [ ] **Step 1: Write the failing tests first**

In `roastEngine.test.js`, add these new tests at the end of the file (after the last existing test):

```js
test('generateRoast(input, previousResult) avoids repeating the exact career line back-to-back', () => {
  let repeats = 0;
  for (let i = 0; i < 40; i += 1) {
    const first = generateRoast(baseInput);
    const second = generateRoast(baseInput, first);
    const firstCareer = rowByType(first, 'career');
    const secondCareer = rowByType(second, 'career');
    if (firstCareer.rival === secondCareer.rival && firstCareer.you === secondCareer.you) {
      repeats += 1;
    }
  }
  assert.equal(repeats, 0, `expected zero exact career repeats across 40 trials, got ${repeats}`);
});

test('generateRoast(input, previousResult) avoids repeating the exact age-achievement line back-to-back', () => {
  let repeats = 0;
  for (let i = 0; i < 40; i += 1) {
    const first = generateRoast(baseInput);
    const second = generateRoast(baseInput, first);
    const firstAge = rowByType(first, 'ageAchievement');
    const secondAge = rowByType(second, 'ageAchievement');
    if (firstAge.rival === secondAge.rival && firstAge.you === secondAge.you) {
      repeats += 1;
    }
  }
  assert.equal(repeats, 0, `expected zero exact ageAchievement repeats across 40 trials, got ${repeats}`);
});

test('generateRoast(input, previousResult) avoids repeating the exact marital-status line back-to-back', () => {
  let repeats = 0;
  for (let i = 0; i < 40; i += 1) {
    const first = generateRoast(baseInput);
    const second = generateRoast(baseInput, first);
    const firstMarital = rowByType(first, 'maritalStatus');
    const secondMarital = rowByType(second, 'maritalStatus');
    if (firstMarital.rival === secondMarital.rival && firstMarital.you === secondMarital.you) {
      repeats += 1;
    }
  }
  assert.equal(repeats, 0, `expected zero exact maritalStatus repeats across 40 trials, got ${repeats}`);
});

test('generateRoast(input, previousResult) avoids repeating the exact closing remark back-to-back', () => {
  let repeats = 0;
  for (let i = 0; i < 40; i += 1) {
    const first = generateRoast(baseInput);
    const second = generateRoast(baseInput, first);
    if (first.closingRemark === second.closingRemark) {
      repeats += 1;
    }
  }
  assert.equal(repeats, 0, `expected zero exact closing-remark repeats across 40 trials, got ${repeats}`);
});

test('generateRoast(input) with no previousResult behaves exactly as before (no crash, valid result)', () => {
  const result = generateRoast(baseInput, undefined);
  assert.equal(result.rows.length, 4);
  assert.equal(typeof result.closingRemark, 'string');
});

test('generateRoast still returns a valid result even when previousResult is from a completely different input (gender switch)', () => {
  const first = generateRoast({ ...baseInput, gender: 'beta' });
  const second = generateRoast({ ...baseInput, gender: 'beti' }, first);
  assert.equal(second.rivalLabel, 'Sharma Ji Ki Beti');
  assert.equal(second.rows.length, 4);
});
```

- [ ] **Step 2: Run the tests to confirm they fail**

```bash
cd "C:\Users\Shreena\SharmaJiKaBeta"
npm test
```

Expected: the 4 new "avoids repeating" tests FAIL (current `generateRoast` takes no `previousResult` parameter and does nothing with it even if passed one, so back-to-back repeats will happen at roughly the rate `1/poolSize` predicts -- with pools now at 8+ variants from Task 10, that's a low but nonzero rate, and 40 trials is enough to usually surface at least one). The last two tests should already PASS (they don't require the no-repeat behavior, just that a `previousResult` argument doesn't break anything) -- if they fail too, something is wrong before you've even started; stop and investigate rather than proceeding.

- [ ] **Step 3: Add the excluded-retry `pickRandom` variant**

In `roastEngine.js`, change `pickRandom` (lines 26-28) from:

```js
function pickRandom(pool) {
  return pool[Math.floor(Math.random() * pool.length)];
}
```

to:

```js
function pickRandom(pool, exclude) {
  // A single retry-and-accept (re-roll once, keep whatever it lands on
  // even if it collides again) was tried first, but a second collision
  // is not "vanishingly unlikely" against an 8-10 entry pool -- it's a
  // 1-in-8 to 1-in-10 chance per pick, which made the no-repeat test
  // flakily fail on roughly 9 of 10 full-suite runs (verified: two
  // consecutive `npm test` runs produced 49/50 then 50/50 with the
  // retry-based version). Filtering the excluded value out before
  // picking is no more expensive and removes the collision entirely.
  if (exclude === undefined || pool.length <= 1) {
    return pool[Math.floor(Math.random() * pool.length)];
  }
  const candidates = pool.filter((line) => line !== exclude);
  return candidates[Math.floor(Math.random() * candidates.length)];
}
```

`exclude` is compared with `===`, so it must be the exact same object reference or primitive as one of `pool`'s entries -- Step 4 passes the specific line object (or string) from `previousResult`, not a re-derived copy, so reference equality holds for the object-shaped pools (career/ageAchievement/maritalStatus) and value equality holds for the string pools (closingRemarks).

- [ ] **Step 4: Thread `previousResult` through `generateRoast`**

In `roastEngine.js`, change `generateRoast`'s signature and body (lines 70-116). Change:

```js
export function generateRoast(input) {
  validateInput(input);
  const gender = normalizeGender(input.gender);
  const name = normalizeText(input.name);
  const achievement = normalizeText(input.achievement);
  const ctx = {
    job: normalizeText(input.job),
    age: input.age,
    addr: name || GENDER[gender].fallback,
    rivalInline: GENDER[gender].inline
  };

  const careerPool = roastBank.career[gender];
  const careerLine = pickRandom(careerPool);

  const bracket = ageBracket(input.age);
  const ageLine = pickRandom(roastBank.ageAchievement[gender][bracket]);

  // Unlike ageBracket() (always returns one of 3 known keys), maritalStatus
  // comes straight from the caller with no normalizing function, so an
  // unrecognized value is a real, reachable case -- hence the fallback here.
  const maritalPool = roastBank.maritalStatus[gender][input.maritalStatus] ?? roastBank.wildcard;
  const maritalLine = pickRandom(maritalPool);

  const rows = [
    buildRow('career', careerLine, ctx),
    buildRow('ageAchievement', ageLine, ctx),
    buildRow('maritalStatus', maritalLine, ctx)
  ];

  if (achievement) {
    const reactionTemplate = pickRandom(roastBank.achievementReaction);
    rows.push({
      row: 'achievement',
      you: achievement,
      rival: interpolate(reactionTemplate, ctx)
    });
  }

  const closingTemplate = pickRandom(roastBank.closingRemarks);

  return {
    rivalLabel: GENDER[gender].label,
    rows,
    closingRemark: interpolate(closingTemplate, ctx)
  };
}
```

to:

```js
// previousResult stores *rendered* rival/you text (tokens already
// interpolated), but pickRandom's excluded-value check needs the exact
// pool entry (template object) to exclude. Re-interpolating each pool
// candidate with *this* call's ctx and comparing against the previous
// call's rendered text answers the right question -- "would picking
// this template again produce the exact same visible output as last
// time" -- correctly regardless of whether a line's tokens live in its
// rival field, its you field, or both (e.g. the ageAchievement line
// "By {age}, had a flat..." has a token in rival, not just you; a raw
// pre-interpolation text match would miss a repeat of that specific line).
function findPreviousLine(pool, previousResult, rowName, ctx) {
  const prevRow = previousResult?.rows.find((r) => r.row === rowName);
  if (!prevRow) return undefined;
  return pool.find((line) => interpolate(line.rival, ctx) === prevRow.rival && interpolate(line.you, ctx) === prevRow.you);
}

function findPreviousClosing(previousResult, ctx) {
  if (!previousResult) return undefined;
  return roastBank.closingRemarks.find((template) => interpolate(template, ctx) === previousResult.closingRemark);
}

export function generateRoast(input, previousResult) {
  validateInput(input);
  const gender = normalizeGender(input.gender);
  const name = normalizeText(input.name);
  const achievement = normalizeText(input.achievement);
  const ctx = {
    job: normalizeText(input.job),
    age: input.age,
    addr: name || GENDER[gender].fallback,
    rivalInline: GENDER[gender].inline
  };

  const careerPool = roastBank.career[gender];
  const careerLine = pickRandom(careerPool, findPreviousLine(careerPool, previousResult, 'career', ctx));

  const bracket = ageBracket(input.age);
  const ageAchievementPool = roastBank.ageAchievement[gender][bracket];
  const ageLine = pickRandom(ageAchievementPool, findPreviousLine(ageAchievementPool, previousResult, 'ageAchievement', ctx));

  // Unlike ageBracket() (always returns one of 3 known keys), maritalStatus
  // comes straight from the caller with no normalizing function, so an
  // unrecognized value is a real, reachable case -- hence the fallback here.
  const maritalPool = roastBank.maritalStatus[gender][input.maritalStatus] ?? roastBank.wildcard;
  const maritalLine = pickRandom(maritalPool, findPreviousLine(maritalPool, previousResult, 'maritalStatus', ctx));

  const rows = [
    buildRow('career', careerLine, ctx),
    buildRow('ageAchievement', ageLine, ctx),
    buildRow('maritalStatus', maritalLine, ctx)
  ];

  if (achievement) {
    const reactionTemplate = pickRandom(roastBank.achievementReaction);
    rows.push({
      row: 'achievement',
      you: achievement,
      rival: interpolate(reactionTemplate, ctx)
    });
  }

  const closingTemplate = pickRandom(roastBank.closingRemarks, findPreviousClosing(previousResult, ctx));

  return {
    rivalLabel: GENDER[gender].label,
    rows,
    closingRemark: interpolate(closingTemplate, ctx)
  };
}
```

`findPreviousLine`/`findPreviousClosing` both take `previousResult` directly (not a pre-extracted value) and return `undefined` cleanly when `previousResult` is `undefined`/`null` (first call) or when the previous row came from a different pool entirely (e.g. a gender switch) -- `pickRandom`'s own `exclude !== undefined` check then just skips the retry logic in either case, identical to today's behavior.

- [ ] **Step 5: Run the tests again**

```bash
cd "C:\Users\Shreena\SharmaJiKaBeta"
npm test
```

Expected: everything passes now, including the 4 new "avoids repeating" tests and both `previousResult`-shaped edge-case tests, and all pre-existing tests still pass unchanged (they never pass a second argument, so `previousResult` is `undefined` for all of them, taking the exact same code path as before).

- [ ] **Step 6: Wire `lastResult` in app.js**

In `app.js`, add a `lastResult` variable alongside the existing `lastInput` (change line 62):

```js
let lastInput = null;
```

to:

```js
let lastInput = null;
let lastResult = null;
```

Change `regenerate()` (already modified once in Task 9 -- apply this on top of that version):

```js
function regenerate() {
  const result = tryGenerateRoast(lastInput, lastResult);
  if (!result) return;
  lastResult = result;
  renderCard(resultEl, result, regenerate, editAnswers);
}
```

Change `tryGenerateRoast` (lines 53-60) to accept and forward the second argument:

```js
function tryGenerateRoast(input, previousResult) {
  try {
    return generateRoast(input, previousResult);
  } catch (error) {
    renderError(`Couldn't generate a roast: ${error.message}`);
    return null;
  }
}
```

Change the submit handler's success path (already modified once in Task 9, which added `resultRowEl.classList.add('has-result')` and the `editAnswers` argument) to also track `lastResult` and thread it into the existing `tryGenerateRoast` call -- don't add a second call to `tryGenerateRoast`, change the one already there. The full submit handler, after this step, reads (replacing the whole `setTimeout(() => { ... }, REVEAL_DELAY_MS);` body):

```js
  setTimeout(() => {
    consultingEl.classList.add('hidden');
    const result = tryGenerateRoast(input, lastResult);
    if (!result) {
      finish();
      return;
    }
    lastInput = input;
    lastResult = result;
    resultRowEl.classList.add('has-result');
    renderCard(resultEl, result, regenerate, editAnswers);
    finish();
  }, REVEAL_DELAY_MS);
```

(On the very first submit of a session, `lastResult` is `null`, so `generateRoast(input, null)` runs -- `roastEngine.js`'s `previousResult && ...` guards all short-circuit on a falsy `previousResult`, so `null` behaves identically to `undefined` here; no special-casing needed.)

- [ ] **Step 7: Verify in Chrome**

Submit the form, note the career/age/marital lines shown. Click "Roast me again" repeatedly (8-10 times) with the same inputs and confirm you never see the exact same career line, age line, marital line, or closing remark twice in a row (it's fine if a line repeats after a gap of 2+ clicks -- only the immediate back-to-back repeat is being prevented). Change an input (e.g. switch gender) and regenerate -- confirm it still works normally (a gender switch means `findPreviousLine()` won't find a matching line in the new gender's pool, so `pickRandom` gets `undefined` as its exclude and just behaves like a normal pick).

- [ ] **Step 8: Final full-suite run and commit**

```bash
cd "C:\Users\Shreena\SharmaJiKaBeta"
npm test
git add roastEngine.js roastEngine.test.js app.js
git commit -m "Add no-immediate-repeat guard to generateRoast

generateRoast(input, previousResult) is an optional 2nd parameter --
omitting it (all pre-existing call sites except regenerate/submit)
behaves exactly as before. pickRandom retries once on a collision
with the excluded value; a pool with 8+ variants (per the prior task)
makes a second collision vanishingly unlikely, so a full shuffle-bag
isn't needed. roastEngine.js stays a pure function -- app.js threads
lastResult through alongside its existing lastInput tracking rather
than roastEngine.js holding any module-level state.

Part of the poster/mascot visual pivot: docs/superpowers/specs/2026-08-24-poster-mascot-pivot-design.md"
```

---

## Task 12: Desktop 3-column flank + result-state chrome collapse

**Added post-hoc**, after the final whole-branch review (run once, prematurely, after only 10 of the plan's 11 original tasks -- the controller had mis-tracked the plan as 10 tasks total). Not part of the original 11-task scope; approved by the human partner as part of "fix everything" the review surfaced.

**Files:**
- Modify: `index.html` (move `#result-row` inside `.desktop-flank`, between the two `.flank-col`s)
- Modify: `style.css` (`.desktop-flank`/`.flank-col` display strategy, new `:has()`-based hide rules)

**Interfaces:**
- Consumes: `#result-row.has-result` (Task 9), `.mascot-solo`/`.desktop-flank`/`.flank-col` (Task 2), `#stickies-pre`/`#sticky-trailing` (Task 5).
- Produces: nothing new consumed by later tasks.

**Why:** the final review found that the desktop pre-submit layout never actually flanked the form -- `.desktop-flank` only ever contained the two mascot columns, with the form rendered as a separate sibling below, so desktop showed mascots stacked above a full-width form rather than genuinely flanking it, unlike the approved mockup's `.desktop-flank` (mascot-col | form-card | mascot-col, a 3-column flex row). It also found that in the result state, none of the original pre-submit chrome (mobile's `.mascot-solo`, desktop's flank mascots + topper-tag, and all 3 sticky notes on both breakpoints) ever hides -- it stays on screen alongside the new result mascots and report card. This task fixes both.

- [ ] **Step 1: Restructure index.html so `#result-row` is nested inside `.desktop-flank`**

Move the whole `<div class="result-row" id="result-row">...</div>` block (do not retype its contents -- move it as-is) so it becomes the middle child of `.desktop-flank`, between its two `.flank-col`s. Change (structure only, `...` = existing content unchanged):

```html
<div class="mascot-solo">...</div>
<div class="poster-title-wrap">...</div>
<div class="desktop-flank">
  <div class="flank-col">
    <img class="mascot mascot-uncle" .../>
  </div>
  <div class="flank-col">
    <img class="mascot mascot-topper" .../>
    <div class="topper-tag">...</div>
  </div>
</div>
<div class="stickies-mobile" id="stickies-pre"></div>
<p class="consulting hidden" id="consulting" ...>...</p>
<div class="result-row" id="result-row">
  <div class="form-panel" id="form-panel">...</div>
  <div class="result-panel">...</div>
</div>
<div class="sticky-trailing" id="sticky-trailing"></div>
```

to:

```html
<div class="mascot-solo">...</div>
<div class="poster-title-wrap">...</div>
<div class="stickies-mobile" id="stickies-pre"></div>
<p class="consulting hidden" id="consulting" ...>...</p>
<div class="desktop-flank">
  <div class="flank-col">
    <img class="mascot mascot-uncle" .../>
  </div>
  <div class="result-row" id="result-row">
    <div class="form-panel" id="form-panel">...</div>
    <div class="result-panel">...</div>
  </div>
  <div class="flank-col">
    <img class="mascot mascot-topper" .../>
    <div class="topper-tag">...</div>
  </div>
</div>
<div class="sticky-trailing" id="sticky-trailing"></div>
```

Only two things moved: `#stickies-pre` now comes before `.desktop-flank` instead of after it, and `#result-row` moved from being a sibling of `.desktop-flank` to being its middle child. `#consulting`, `#sticky-trailing`, `.mascot-solo`, `.poster-title-wrap`, and both `.flank-col`s keep their exact existing content untouched.

- [ ] **Step 2: Change `.desktop-flank`/`.flank-col`'s display strategy so mobile is unaffected**

This is the key mechanism: `.desktop-flank` currently uses `display:none` on mobile to hide itself entirely -- but it now contains `#result-row`, which MUST stay visible on mobile. Switch `.desktop-flank` to `display:contents` on mobile instead: this makes the wrapper box disappear without hiding its children, so `#result-row` renders in its normal document position exactly as it does today, while the two `.flank-col`s (which get their own explicit `display:none` on mobile) stay invisible exactly as today.

In `style.css`, change (the Task 2 rules near the top):

```css
.desktop-flank {
  display: none;
}

.flank-col {
  flex: 0 0 200px;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-top: 26px;
}
```

to:

```css
.desktop-flank {
  display: contents;
}

.flank-col {
  display: none;
  flex-direction: column;
  align-items: center;
  padding-top: 26px;
}
```

And change the existing `@media (min-width: 900px)` block right below it (from Task 2) from:

```css
@media (min-width: 900px) {
  .mascot-solo {
    display: none;
  }

  .desktop-flank {
    display: flex;
    align-items: flex-start;
    justify-content: center;
    gap: 28px;
    width: 100%;
  }
}
```

to:

```css
@media (min-width: 900px) {
  .mascot-solo {
    display: none;
  }

  .desktop-flank {
    display: flex;
    align-items: flex-start;
    justify-content: center;
    gap: 28px;
    width: 100%;
  }

  .flank-col {
    display: flex;
    flex: 0 0 200px;
  }

  .desktop-flank #result-row {
    flex: 0 1 480px;
  }

  .desktop-flank #result-row.has-result {
    flex: 0 1 1040px;
  }
}
```

`display:contents` removes `.desktop-flank`'s own box but keeps its children's individual display rules in effect -- on mobile that means `.flank-col` (`display:none`) stays invisible and `#result-row` (its own unconditional `display:flex; flex-direction:column` from Task 9) renders normally in the page's block flow, exactly where it sits in the DOM. At >=900px, `.desktop-flank` becomes a real flex container again, `.flank-col` becomes visible, and `#result-row` becomes its centered, ~480px-wide middle flex item -- producing the mockup's mascot | form | mascot layout. The `flex: 0 1 480px` value is a starting point matching the mockup's `.center-col`; verify the actual rendered width against the mockup in Step 4 and adjust if the gap or proportions look off (the mockup's flank columns are `flex: 0 0 200px` fixed-width, so all the give should come from the center column, not the flanks).

- [ ] **Step 3: Hide all pre-submit chrome when a result is showing, on both breakpoints**

The final review found that submitting doesn't hide any of the original chrome (`.mascot-solo` on mobile, the flank mascots + topper-tag on desktop, and both sticky containers on both breakpoints) -- it all stays on screen next to the new result content. `.has-result` is added to `#result-row` (unchanged from Task 9); `.mascot-solo`, `.flank-col`, `#stickies-pre`, and `#sticky-trailing` are none of them ancestors OR descendants of `#result-row` -- they're all its siblings or (after Step 1) its uncle's siblings, so a `.has-result <descendant-selector>` rule can never reach them (this is the exact same class of bug Task 9 hit with `.has-result .result-row` -- don't repeat it). Reach across from a shared ancestor with `:has()` instead.

Add this new rule to `style.css`, anywhere after the `.result-row`/`.has-result` block from Task 9 (it applies unconditionally, not inside a media query, since it must hide `.mascot-solo` on mobile AND `.flank-col` on desktop):

```css
body:has(#result-row.has-result) .mascot-solo,
body:has(#result-row.has-result) .flank-col,
body:has(#result-row.has-result) #stickies-pre,
body:has(#result-row.has-result) #sticky-trailing {
  display: none;
}
```

This is deliberately unconditional (not `@media (min-width: 900px)`-scoped): `.flank-col`'s own base rule already sets `display:none` on mobile regardless, so this rule is a harmless no-op there; on mobile it's the `.mascot-solo` and sticky-container lines that do the real work, and on desktop it's the `.flank-col` and sticky-container lines.

- [ ] **Step 4: Verify in Chrome at all four combinations**

`resize_window` does not change the actual rendered viewport in this environment (confirmed in Task 9's own verification history) -- use a same-origin iframe with an explicit `style="width:...px;height:...px;"` to force a genuine viewport, exactly as Task 9's fix rounds did. Check all four states, taking a screenshot of each:

- Mobile (~390px) pre-submit: identical to today -- uncle mascot above the title, warning sticky row, form. (This state is not supposed to change at all -- if it looks different from before this task, something broke.)
- Mobile (~390px) post-submit: uncle mascot (`.mascot-solo`) and both sticky containers are now gone; only the existing small result mascot-row + report card show, exactly as today's already-correct mobile swap behavior, just without the leftover clutter around it.
- Desktop (~900px+) pre-submit: mascots genuinely flank the form now -- uncle on the left, form card in the middle (~480px), topper + topper-tag on the right, matching the mockup's `.desktop-flank` composition (`app-mockup-v2-poster.html` around line 689 -- read it directly with e.g. `awk 'NR==688,NR==745' app-mockup-v2-poster.html | cut -c1-140` to avoid loading its embedded base64 image data into your context).
- Desktop (~900px+) post-submit: flank mascots, topper-tag, and both sticky containers are all gone; only the small result mascot-row + side-by-side form/report-card show (this is the main bug this task exists to fix -- confirm mascot count is exactly 2, not 4).

**Out of scope, disclosed deliberately:** the mockup's desktop composition distributes the 3 sticky notes one-per-flank-column (2 stacked in the left column, 1 in the right, next to their respective mascot) and moves the small result mascot-row to sit above the (smaller) title rather than beside the report card. Reproducing either exactly would require JS-driven conditional DOM placement across breakpoints (stickies) or relocating an already-reviewed-clean element (the result mascot-row) -- disproportionate risk for a cosmetic-only difference. This task's job is the two functional fixes above (genuine flanking, and full chrome hiding on submit); leave sticky placement and the result mascot-row's position exactly as they are today.

- [ ] **Step 5: Run the full test suite and commit**

```bash
cd "C:\Users\Shreena\SharmaJiKaBeta"
npm test
git add index.html style.css
git commit -m "Desktop: genuinely flank the form with mascots; hide all pre-submit chrome on submit

Final whole-branch review found .desktop-flank never actually
contained the form (mascots stacked above it instead of flanking it),
and that submitting never hid any pre-submit chrome (.mascot-solo,
the flank mascots + topper-tag, both sticky containers) -- it stayed
on screen next to the new result content on both breakpoints.

#result-row now nests inside .desktop-flank as its middle child;
display:contents keeps mobile's layout byte-for-byte unchanged while
letting >=900px turn .desktop-flank into a real 3-column flex row.
A new unconditional body:has(#result-row.has-result) rule hides the
leftover chrome on submit -- :has() reaches across the sibling
relationships a .has-result descendant-selector could not (the same
trap Task 9 hit once already).

Part of the poster/mascot visual pivot: docs/superpowers/specs/2026-08-24-poster-mascot-pivot-design.md"
```

---

## Task 13: Final-review bug bundle (PNG capture, legibility, a11y, small drift)

**Added post-hoc**, same origin as Task 12 -- five independent, small findings from the final whole-branch review, bundled into one task since none of them touch overlapping code.

**Files:**
- Modify: `cardRenderer.js` (`.edit-link` becomes a real `<button>`; stale comment fix)
- Modify: `style.css` (`.consulting` legibility; `.edit-link` button reset; `.download-btn` size/padding/active-transform drift)
- Modify: `app.js` (import ordering)

**Interfaces:** none -- purely internal fixes, nothing new produced or consumed.

- [ ] **Step 1: `.consulting` text is illegible against the new dark page background**

No task in the original 11-task plan ever touched the Processing screen -- `.consulting` kept its pre-pivot cream-page color. In `style.css`, change:

```css
.consulting {
  max-width: 480px;
  width: 100%;
  text-align: center;
  font-family: var(--font-display);
  font-size: 1.3rem;
  color: var(--ink-soft);
  margin-top: 24px;
}
```

to (only the `color` line changes -- match `.poster-tagline`'s existing light color, already proven legible on this background):

```css
.consulting {
  max-width: 480px;
  width: 100%;
  text-align: center;
  font-family: var(--font-display);
  font-size: 1.3rem;
  color: #d9cdf0;
  margin-top: 24px;
}
```

(This is the minimal legibility fix, not the mockup's fuller `.consulting-block` card treatment with pulsing dots -- that's a bigger unscoped addition, not a bug fix, and was deliberately left out of "fix everything.")

- [ ] **Step 2: Mobile PNG download captures the "← Edit answers" link**

`cardRenderer.js`'s `downloadCard()` passes the whole card element to `html2canvas`, and `.edit-link` is inside that card -- at mobile widths it's visible (`display: inline-flex`) so it gets captured into the downloaded PNG, meaning the shareable artifact differs by viewport and has a UI affordance baked into it. In `cardRenderer.js`, find where `editLink` is created (around where `renderCard` builds the card, right after the stamp) and add one line right after it's created:

```js
  const editLink = addEl(card, 'div', { className: 'edit-link', text: '← Edit answers' });
  editLink.setAttribute('data-html2canvas-ignore', 'true');
  editLink.addEventListener('click', onEditAnswers);
```

- [ ] **Step 3: `.edit-link` should be a real, focusable button**

Every other control in this app is a real `<button>` with the toggle/tile pattern's explicit focus-visible styling; `.edit-link` is a `<div>` with a click listener -- not focusable, no `role="button"`, no keyboard activation. In `cardRenderer.js`, change the same line from Step 2's `addEl(card, 'div', ...)` to a button:

```js
  const editLink = addEl(card, 'button', { className: 'edit-link', text: '← Edit answers' });
  editLink.type = 'button';
  editLink.setAttribute('data-html2canvas-ignore', 'true');
  editLink.addEventListener('click', onEditAnswers);
```

In `style.css`, add a browser-default reset to the existing `.edit-link` rule (it's about to be a `<button>`, which carries default border/background/font styling the `<div>` version never had). Change:

```css
.edit-link {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--ink-soft);
  margin-bottom: 10px;
  cursor: pointer;
}
```

to:

```css
.edit-link {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 0.8rem;
  font-weight: 600;
  font-family: inherit;
  color: var(--ink-soft);
  margin-bottom: 10px;
  padding: 0;
  border: none;
  background: none;
  cursor: pointer;
}
```

- [ ] **Step 4: Stale comment in `cardRenderer.js`**

The comment on `downloadBtn.disabled = true` (near the top of `buildActions`) still references a selector retired in Task 8. Find the line reading `dim alone (.card-actions button:disabled in style.css) -- a passive` and change `.card-actions button:disabled` to `.regenerate-btn:disabled` / `.download-btn:disabled` (the two selectors that actually exist in `style.css` today) -- rest of the comment's wording stays as-is.

- [ ] **Step 5: `.download-btn` drift from the mockup (size, padding, active-transform)**

In `style.css`, change the `.download-btn` rule from:

```css
.download-btn {
  display: block;
  width: 100%;
  margin-top: 10px;
  padding: 4px;
  border: none;
  background: none;
  text-align: center;
  font-family: var(--font-body);
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--ink-soft);
  cursor: pointer;
  box-shadow: none !important;
}
```

to:

```css
.download-btn {
  display: block;
  width: 100%;
  margin-top: 10px;
  border: none;
  background: none;
  text-align: center;
  font-family: var(--font-body);
  font-size: 0.82rem;
  font-weight: 600;
  color: var(--ink-soft);
  cursor: pointer;
  box-shadow: none !important;
  transform: none !important;
}
```

(`font-size` 0.85rem -> 0.82rem matches the mockup; the unrequested `padding: 4px` is dropped since this is a text link, not a button, and never needed tap-target padding; `transform: none !important` stops it inheriting the shared sticker `:active` 2px-translate rule from earlier in the file -- a text link shouldn't nudge on press the way a real button does.)

- [ ] **Step 6: Import ordering in `app.js`**

`app.js:14` has `import roastBank from './roastBank.json' with { type: 'json' };` sitting after a `const` block, separated from the other two `import` statements at the top of the file. Move it up to be the third import, immediately after the existing two:

```js
import { generateRoast, validateInput, normalizeText } from './roastEngine.js';
import { renderCard } from './cardRenderer.js';
import roastBank from './roastBank.json' with { type: 'json' };
```

(Delete the old `import roastBank ...` line from its current position after the `const` block once it's moved up.)

- [ ] **Step 7: Verify in Chrome and run the full suite**

Submit the form on mobile (~390px, real iframe viewport, not `resize_window`) and confirm: the report card renders normally, "← Edit answers" is still clickable and still works (form reappears, values preserved), and it's still visually a plain text link (the button reset in Step 3 should make it indistinguishable from the old div). Click Download and confirm the PNG still saves correctly (can't visually verify the PNG's pixel content from here, but confirm no console error and the file-save flow completes). Then:

```bash
cd "C:\Users\Shreena\SharmaJiKaBeta"
npm test
git add cardRenderer.js style.css app.js
git commit -m "Fix final-review bundle: PNG capture, consulting legibility, edit-link a11y, small drift

Five independent findings from the final whole-branch review, bundled
since none touch overlapping code: .consulting's pre-pivot text color
was illegible against the new dark background (no task ever covered
this screen); the mobile PNG download captured the edit-answers link
because it wasn't marked data-html2canvas-ignore; that same link was
a <div> with a click handler instead of a real, focusable <button>,
unlike every other control in the app; a stale comment referenced a
selector retired back in Task 8; and .download-btn had drifted from
the mockup on font-size, an unrequested padding, and an inherited
:active transform nudge a text link shouldn't have.

Part of the poster/mascot visual pivot: docs/superpowers/specs/2026-08-24-poster-mascot-pivot-design.md"
```

---

## Final verification (after all 13 tasks)

- [ ] Run `npm test` one more time from a clean state -- all tests pass (original 44 + Task 4's 3 new sticky-pool-size assertions folded into the pool-size test + Task 11's 6 new no-repeat/previousResult tests).
- [ ] In Chrome, do one full end-to-end pass at **mobile width (~390px)**: page loads with dark background, uncle mascot + poster title, 2 sticky notes, 2-column-collapsed-to-1-column form. Submit with an empty job field -- confirm the existing validation-error focus/border behavior still works (untouched by this plan). Fill it in and submit -- form swaps out, report card + both mascots + icons show in its place, confetti/stamp-glow from the prior gamified-refresh pass still fire. Click "Roast me again" several times -- no back-to-back exact repeats, confetti varies. Click "← Edit answers" -- form reappears with prior values intact. Click Download -- PNG saves correctly.
- [ ] Repeat the same pass at **desktop width (≥900px)**: both mascots flank the form pre-submit with the topper checklist, 3 sticky notes show, form is a real 2-column grid. Submit -- form stays visible on the left, result appears alongside it on the right, no "Edit answers" link. Edit a field and resubmit -- result updates in place.
- [ ] Toggle `prefers-reduced-motion` in DevTools and confirm the existing stamp-glow/confetti degradation from the gamified-refresh pass still works unaffected by this plan's changes.
- [ ] `git log --oneline -11` shows the eleven commits from this plan, and `git status` is clean.
