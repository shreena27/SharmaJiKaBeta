# Gamified Visual Refresh Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add sticker-style shadows, a reveal-moment glow, and a randomized confetti burst to the existing SharmaJiKaBeta report-card UI, and fix three pre-existing ADHD-relevant UX friction points in the same pass.

**Architecture:** Pure CSS additions (new tokens, box-shadow rules, keyframe animations) plus small, targeted DOM/JS hooks into the existing reveal/settle state machine already in `cardRenderer.js`, and two small isolated fixes in `app.js`. No new files except this plan and the spec it implements. No new dependencies.

**Tech Stack:** Vanilla JS (ES modules), vanilla CSS, no build step, no framework, no test framework beyond Node's built-in `node --test` (which this work does not touch — see Global Constraints).

## Global Constraints

- Spec of record: `docs/superpowers/specs/2026-08-24-gamified-visual-refresh-design.md`. Follow it exactly; this plan is its task breakdown, not a reinterpretation.
- Zero new npm dependencies. `package.json` stays as-is.
- No changes to `roastEngine.js`, `roastBank.json`, or any user-facing copy/voice text.
- No dark-mode or palette reskin — new colors are derived from the existing `--gold`/`--red` tokens only.
- Any new motion (glow pulse, confetti) MUST be gated behind `window.matchMedia('(prefers-reduced-motion: reduce)').matches`.
- Confetti particles MUST be appended as siblings of `.report-card` inside `#result`, never as descendants of `.report-card` — `downloadCard()` in `cardRenderer.js` captures only `.report-card` via `html2canvas`, and a particle captured mid-burst would corrupt the downloaded PNG.
- No new automated tests are planned or required. The existing 44 tests in `roastEngine.test.js` must still pass (`npm test`) after every task, since none of these changes touch `roastEngine.js`'s exported behavior — this is the regression check for this plan, not a substitute for the manual browser verification each task also requires.
- Verify each task manually in Chrome via the `claude-in-chrome` browser tools (this project's existing convention — no jsdom/DOM test setup exists). Serve the app locally first (e.g. a throwaway static file server on an unused port) since `app.js` is an ES module and browsers block `file://` module imports via CORS.
- Commit after each task, following the existing repo convention (see `git log` — one commit per logical change, plain descriptive message, no ticket number needed since the spec's Rollout section says this pass doesn't need one).

---

## Task 1: CSS tokens + sticker-shadow system

**Files:**
- Modify: `style.css:1-12` (tokens), `style.css:103-169` (toggle/tile rules), `style.css:183-206` (submit/regenerate buttons), `style.css:356-377` (card-actions buttons)

**Interfaces:**
- Produces: CSS custom properties `--glow-gold` and `--glow-red` on `:root`, consumed by Task 3 (stamp glow) and Task 4 (confetti particle colors are separate, but the glow tokens are shared).
- Consumes: nothing (first task, pure CSS).

- [ ] **Step 1: Add the two new glow tokens**

In `style.css`, inside the existing `:root` block (lines 1-12), add two new custom properties after `--green`:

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

(`--glow-gold`/`--glow-red` are `--gold`/`--red`'s own RGB values at 55% alpha — soft blurred glow, not a new hue.)

- [ ] **Step 2: Add the sticker-shadow idle + press rules**

Add this new rule block immediately after the existing `.marital-grid .tile` rule (after line 169, before `.char-count` at line 171):

```css
/* Sticker-shadow system: hard, non-blurred offset shadow + a press-down
   nudge on :active, extending the form's existing 6px 6px 0 hard-shadow
   language (see the `form` rule above) to individually-tappable elements
   that didn't have it yet. */
.gender-toggle .toggle-btn,
.marital-grid .tile,
button[type='submit'],
.regenerate-btn,
.download-btn {
  box-shadow: 4px 4px 0 var(--ink);
  transition: transform 100ms ease, box-shadow 100ms ease;
}

.gender-toggle .toggle-btn:active,
.marital-grid .tile:active,
button[type='submit']:active,
.regenerate-btn:active,
.download-btn:active {
  transform: translate(2px, 2px);
  box-shadow: 2px 2px 0 var(--ink);
}
```

Note: the press rule targets `.toggle-btn:active`/`.tile:active` directly (the visible `<span>`), not `input:active + .toggle-btn` — the actual radio `<input>` is a visually-hidden 1x1 element (see the `.gender-toggle input, .marital-grid input` rule above), so a mousedown on the visible span is what the pointer is actually over, and `:active` on the span itself is the reliable target.

- [ ] **Step 3: Serve the app locally and verify visually**

```bash
cd "C:\Users\Shreena\SharmaJiKaBeta"
node -e "
const http=require('http'),fs=require('fs'),path=require('path');
http.createServer((req,res)=>{
  const p=req.url==='/'?'/index.html':req.url;
  fs.readFile(path.join(process.cwd(),p),(err,data)=>{
    if(err){res.writeHead(404);res.end('not found');return;}
    const ext=path.extname(p);
    const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8'};
    res.writeHead(200,{'Content-Type':types[ext]||'application/octet-stream'});
    res.end(data);
  });
}).listen(8934,()=>console.log('listening'));
"
```

With the server running, open `http://localhost:8934/` in Chrome (via the `claude-in-chrome` tools). Confirm:
- The Gender toggle tiles, Marital-status tiles, and the "Roast me 🔥" submit button all show a visible hard offset shadow at rest.
- Clicking and holding each one shows the shadow shrink and the element nudge toward it (press-down feel).
- Nothing else on the page shifted position or broke (compare against the pre-change screenshot mentally — form layout should be identical, just with added shadows).

Stop the local server when done (it has no persistent state to preserve).

- [ ] **Step 4: Run the existing test suite as a regression check**

```bash
cd "C:\Users\Shreena\SharmaJiKaBeta"
npm test
```

Expected: all 44 tests still pass (this task touched no JS, so this is just confirming nothing else broke).

- [ ] **Step 5: Commit**

```bash
git add style.css
git commit -m "Add glow tokens and sticker-shadow system to buttons/toggles

Extends the form's existing hard-offset-shadow language (box-shadow:
6px 6px 0 var(--ink)) to the gender toggle, marital-status tiles, and
all buttons, with a press-down :active state. New --glow-gold/--glow-red
tokens (existing --gold/--red at 55% alpha) prep for the reveal-moment
glow in the next task.

Part of the gamified visual refresh: docs/superpowers/specs/2026-08-24-gamified-visual-refresh-design.md"
```

---

## Task 2: Download button explicit "not ready yet" text state

**Files:**
- Modify: `cardRenderer.js:8-14` (constants), `cardRenderer.js:70-75` (button creation), `cardRenderer.js:135-142` (`settle()`)

**Interfaces:**
- Produces: `PREPARING_LABEL` constant, consumed only within this file (used at button-creation time; reset happens in `settle()`).
- Consumes: nothing new.

- [ ] **Step 1: Add the new label constant**

In `cardRenderer.js`, change lines 8-9 from:

```js
const STAMP_TEXT = 'NEEDS\nIMPROVEMENT';
const DOWNLOAD_LABEL = 'Download';
```

to:

```js
const STAMP_TEXT = 'NEEDS\nIMPROVEMENT';
const DOWNLOAD_LABEL = 'Download';
const PREPARING_LABEL = 'Get ready…';
```

- [ ] **Step 2: Show the new label while the button is disabled pre-settle**

In `buildActions()`, change (around line 70-75):

```js
  const downloadBtn = addEl(actions, 'button', { className: 'download-btn', text: DOWNLOAD_LABEL });
  downloadBtn.type = 'button';
  // Disabled until the reveal animation settles: html2canvas renders a
  // blank image if the captured element still has a live CSS `animation`
  // property, even one that's visually finished but not yet cleared.
  downloadBtn.disabled = true;
```

to:

```js
  const downloadBtn = addEl(actions, 'button', { className: 'download-btn', text: PREPARING_LABEL });
  downloadBtn.type = 'button';
  // Disabled until the reveal animation settles: html2canvas renders a
  // blank image if the captured element still has a live CSS `animation`
  // property, even one that's visually finished but not yet cleared. Shows
  // an explicit "Get ready…" label rather than relying on the 60%-opacity
  // dim alone (.card-actions button:disabled in style.css) -- a passive
  // dim is easy to miss under a fast/impulsive tap, and a tap that gets no
  // response at all reads as broken rather than busy.
  downloadBtn.disabled = true;
```

- [ ] **Step 3: Reset the label back to "Download" once settled**

In `renderCard()`'s `settle()` function, change:

```js
  function settle() {
    if (settled) return;
    settled = true;
    card.classList.remove('reveal');
    card.classList.add('revealed');
    downloadBtn.disabled = false;
  }
```

to:

```js
  function settle() {
    if (settled) return;
    settled = true;
    card.classList.remove('reveal');
    card.classList.add('revealed');
    downloadBtn.disabled = false;
    downloadBtn.textContent = DOWNLOAD_LABEL;
  }
```

- [ ] **Step 4: Verify in Chrome**

With the local server from Task 1 running (restart it if you stopped it), reload the page, fill the form, and submit. Immediately after the card appears (before it settles, roughly the first half-second), the Download button should read "Get ready…" — then flip to "Download" once the card finishes settling (same moment its dimmed look clears). Click Download afterward and confirm it still downloads a PNG normally (unrelated to this change, but confirms nothing broke).

- [ ] **Step 5: Run tests and commit**

```bash
cd "C:\Users\Shreena\SharmaJiKaBeta"
npm test
git add cardRenderer.js
git commit -m "Give the Download button an explicit pre-settle text state

It was previously disabled with only a passive 60%-opacity dim during
the brief pre-settle window, which reads as broken rather than busy
under a fast tap. Now shows 'Get ready...' explicitly, reusing the
same button-text-as-status pattern already used for Saving.../
Couldn't save states.

Pre-existing UX fix folded into: docs/superpowers/specs/2026-08-24-gamified-visual-refresh-design.md"
```

---

## Task 3: Stamp glow synced to the reveal/settle state machine

**Files:**
- Modify: `style.css` (new rules, after the `.stamp` block), `cardRenderer.js:115-144` (`renderCard()`)

**Interfaces:**
- Consumes: `--glow-gold`, `--glow-red` tokens from Task 1.
- Produces: CSS classes `.stamp.glow-pulse` / `.stamp.glow-settled`; a local `reducedMotion` constant inside `renderCard()`, consumed by Task 4's `spawnConfetti()` call (added in the same function in the next task — same scope, not a cross-file export).

- [ ] **Step 1: Add the glow CSS**

In `style.css`, add this new block immediately after the existing `.stamp { ... }` rule (after line 345, before `.card-actions` at line 347):

```css
.stamp.glow-pulse {
  animation: stamp-glow-pulse 420ms ease-out forwards;
}

.stamp.glow-settled {
  box-shadow: 0 0 8px 2px var(--glow-gold);
}

@keyframes stamp-glow-pulse {
  0% {
    box-shadow: 0 0 0 rgba(0, 0, 0, 0);
  }
  60% {
    box-shadow: 0 0 18px 6px var(--glow-red), 0 0 30px 10px var(--glow-gold);
  }
  100% {
    box-shadow: 0 0 8px 2px var(--glow-gold);
  }
}
```

(The pulse animation's `100%` state matches `.glow-settled`'s static shadow exactly, so swapping classes at the end of the pulse produces no visual jump.)

- [ ] **Step 2: Capture a reference to the stamp element**

In `renderCard()`, change:

```js
  const card = addEl(container, 'div', { className: 'report-card' });
  addEl(card, 'div', { className: 'stamp', text: STAMP_TEXT });
```

to:

```js
  const card = addEl(container, 'div', { className: 'report-card' });
  const stamp = addEl(card, 'div', { className: 'stamp', text: STAMP_TEXT });
```

- [ ] **Step 3: Trigger the glow at reveal time, respecting reduced motion**

Change:

```js
  // Force a reflow before adding the animation class so the browser
  // registers the pre-animation state (opacity 0) instead of skipping
  // straight to the end state.
  void card.offsetWidth;
  card.classList.add('reveal');
```

to:

```js
  // Force a reflow before adding the animation class so the browser
  // registers the pre-animation state (opacity 0) instead of skipping
  // straight to the end state.
  void card.offsetWidth;
  card.classList.add('reveal');

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reducedMotion) {
    stamp.classList.add('glow-settled');
  } else {
    stamp.classList.add('glow-pulse');
  }
```

- [ ] **Step 4: Swap to the settled glow state in `settle()`**

Change (this is the version Task 2 already modified):

```js
  function settle() {
    if (settled) return;
    settled = true;
    card.classList.remove('reveal');
    card.classList.add('revealed');
    downloadBtn.disabled = false;
    downloadBtn.textContent = DOWNLOAD_LABEL;
  }
```

to:

```js
  function settle() {
    if (settled) return;
    settled = true;
    card.classList.remove('reveal');
    card.classList.add('revealed');
    stamp.classList.remove('glow-pulse');
    stamp.classList.add('glow-settled');
    downloadBtn.disabled = false;
    downloadBtn.textContent = DOWNLOAD_LABEL;
  }
```

- [ ] **Step 5: Verify in Chrome**

Reload, submit the form. Confirm the "NEEDS IMPROVEMENT" stamp pulses with a soft red/gold glow as the card lands, settling into a subtle steady gold glow once the card stops animating. Then, in Chrome DevTools, emulate reduced motion (Rendering tab → "Emulate CSS media feature prefers-reduced-motion" → "reduce"), reload, and submit again — the stamp should show the steady low-intensity glow immediately with no pulsing animation.

- [ ] **Step 6: Run tests and commit**

```bash
cd "C:\Users\Shreena\SharmaJiKaBeta"
npm test
git add style.css cardRenderer.js
git commit -m "Add a pulsing glow to the report-card stamp on reveal

Synced to the existing reveal/revealed state machine in renderCard()
-- no new state machine, just new classes hooked into the existing
one. Skips the pulse (jumps straight to the settled glow) under
prefers-reduced-motion.

Part of the gamified visual refresh: docs/superpowers/specs/2026-08-24-gamified-visual-refresh-design.md"
```

---

## Task 4: Randomized confetti burst on every reveal

**Files:**
- Modify: `style.css` (new rules), `cardRenderer.js` (new `spawnConfetti()` function + call site in `renderCard()`)

**Interfaces:**
- Consumes: the `reducedMotion` local constant computed in Task 3's edit to `renderCard()` (same function scope — passed as a parameter, not recomputed).
- Produces: `spawnConfetti(container, card, reducedMotion)`, called once from `renderCard()`; not used anywhere else.

- [ ] **Step 1: Add confetti CSS**

Add to `style.css`, anywhere after the `:root` block (e.g. right after the `.hidden` rule at the end of the file):

```css
/* #result is the confetti particles' positioning root -- they're appended
   here as siblings of .report-card, never inside it (see spawnConfetti()
   in cardRenderer.js for why that matters). */
#result {
  position: relative;
}

.confetti-particle {
  position: absolute;
  width: 8px;
  height: 8px;
  border-radius: 2px;
  pointer-events: none;
  animation: confetti-fall 900ms ease-out forwards;
}

@keyframes confetti-fall {
  0% {
    opacity: 1;
    transform: translate(-50%, -50%) rotate(0deg);
  }
  100% {
    opacity: 0;
    transform: translate(calc(-50% + var(--dx)), calc(-50% + var(--dy))) rotate(var(--spin));
  }
}
```

- [ ] **Step 2: Write `spawnConfetti()`**

In `cardRenderer.js`, add this new function immediately before `renderCard()` (after `buildActions()`):

```js
const CONFETTI_COLORS = ['var(--gold)', 'var(--red)', 'var(--green)', 'var(--paper-line)'];
// Longer than the 900ms CSS animation so animationend fires first in the
// normal case -- this is only a backstop for when it doesn't (see the
// identical rationale on SETTLE_FALLBACK_MS above).
const CONFETTI_CLEANUP_FALLBACK_MS = 1100;

// Spawns a randomized confetti burst anchored at the top-center of `card`,
// appended to `container` as siblings of `card` -- never inside `card`
// itself, since downloadCard() captures only `card` via html2canvas and
// must never risk including stray particles or mid-burst artifacts.
// Skipped entirely under reduced motion. Each call randomizes particle
// count and spread so repeated reveals (e.g. "Roast me again") don't feel
// like an identical copy-paste of the last burst.
function spawnConfetti(container, card, reducedMotion) {
  if (reducedMotion) return;

  const count = 20 + Math.floor(Math.random() * 11); // 20-30
  const originX = card.offsetLeft + card.offsetWidth / 2;
  const originY = card.offsetTop;
  const particles = [];

  for (let i = 0; i < count; i += 1) {
    const particle = document.createElement('div');
    particle.className = 'confetti-particle';
    particle.style.left = `${originX}px`;
    particle.style.top = `${originY}px`;
    particle.style.background = CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)];
    particle.style.setProperty('--dx', `${Math.round((Math.random() - 0.5) * 240)}px`);
    particle.style.setProperty('--dy', `${Math.round(80 + Math.random() * 160)}px`);
    particle.style.setProperty('--spin', `${Math.round((Math.random() - 0.5) * 720)}deg`);
    container.appendChild(particle);
    particles.push(particle);
  }

  let cleaned = false;
  function cleanup() {
    if (cleaned) return;
    cleaned = true;
    for (const particle of particles) {
      particle.remove();
    }
  }
  particles[particles.length - 1].addEventListener('animationend', cleanup, { once: true });
  setTimeout(cleanup, CONFETTI_CLEANUP_FALLBACK_MS);
}
```

- [ ] **Step 3: Call it from `renderCard()`**

Change (this is the version Task 3 already modified):

```js
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reducedMotion) {
    stamp.classList.add('glow-settled');
  } else {
    stamp.classList.add('glow-pulse');
  }
```

to:

```js
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reducedMotion) {
    stamp.classList.add('glow-settled');
  } else {
    stamp.classList.add('glow-pulse');
  }
  spawnConfetti(container, card, reducedMotion);
```

- [ ] **Step 4: Verify in Chrome**

Reload, submit the form. Confirm confetti bursts from the top of the card as it lands, particles falling/spreading and fading out within about a second, then fully removed from the DOM (inspect `#result` in DevTools Elements panel a few seconds later — no leftover `.confetti-particle` nodes). Click "Roast me again" at least twice and confirm confetti fires again each time, with a visibly different particle count/spread each time (not identical bursts). Then click Download and confirm the saved PNG contains no confetti particles (open the downloaded file). Finally, re-enable "Emulate prefers-reduced-motion: reduce" in DevTools, reload, submit, and confirm no confetti spawns at all (the stamp glow should still show its settled state per Task 3).

- [ ] **Step 5: Run tests and commit**

```bash
cd "C:\Users\Shreena\SharmaJiKaBeta"
npm test
git add style.css cardRenderer.js
git commit -m "Add a randomized confetti burst on every card reveal

Fires on every renderCard() call, including 'Roast me again' re-rolls,
with per-burst randomized particle count and spread so repeated
reveals don't feel identical -- constant identical reward habituates
faster than varied reward. Particles are appended as siblings of
.report-card, never inside it, so downloadCard()'s html2canvas capture
can never include stray particles regardless of timing. Skipped
entirely under prefers-reduced-motion.

Part of the gamified visual refresh: docs/superpowers/specs/2026-08-24-gamified-visual-refresh-design.md"
```

---

## Task 5: Gate the achievement ghost-text rotation to when it's visible

**Files:**
- Modify: `app.js:121-131`

**Interfaces:**
- Consumes: nothing new.
- Produces: nothing consumed elsewhere (self-contained).

- [ ] **Step 1: Add an IntersectionObserver and gate the rotation on it**

In `app.js`, change:

```js
// Achievement field: rotating ghost-text example prompts while empty and
// not focused (so it doesn't change under the user's cursor mid-thought).
let exampleIndex = 0;
setInterval(() => {
  if (achievementInput.value.length > 0 || document.activeElement === achievementInput) {
    return;
  }
  exampleIndex = (exampleIndex + 1) % ACHIEVEMENT_EXAMPLES.length;
  achievementInput.placeholder = ACHIEVEMENT_EXAMPLES[exampleIndex];
}, 2500);
achievementInput.placeholder = ACHIEVEMENT_EXAMPLES[0];
```

to:

```js
// Achievement field: rotating ghost-text example prompts while empty and
// not focused (so it doesn't change under the user's cursor mid-thought),
// and only while the field is actually visible on screen -- rotating it
// while the visitor is still filling out earlier fields further up the
// form would just be a distracting background flicker in peripheral view.
let exampleIndex = 0;
let achievementInViewport = false;
new IntersectionObserver((entries) => {
  achievementInViewport = entries[0].isIntersecting;
}).observe(achievementInput);

setInterval(() => {
  if (
    !achievementInViewport ||
    achievementInput.value.length > 0 ||
    document.activeElement === achievementInput
  ) {
    return;
  }
  exampleIndex = (exampleIndex + 1) % ACHIEVEMENT_EXAMPLES.length;
  achievementInput.placeholder = ACHIEVEMENT_EXAMPLES[exampleIndex];
}, 2500);
achievementInput.placeholder = ACHIEVEMENT_EXAMPLES[0];
```

- [ ] **Step 2: Verify in Chrome**

Reload the page so the achievement field starts below the fold (shrink the browser window if needed so the form doesn't fully fit). Watch the achievement field's placeholder for 5-10 seconds without scrolling — it should NOT change while off-screen. Scroll down until the achievement field is visible and wait — the placeholder should now rotate every 2.5s as before. Type something in the field and confirm rotation stops (existing behavior, unaffected). Clear it and click into the field (focus) and confirm it still doesn't rotate while focused (existing behavior, unaffected).

- [ ] **Step 3: Run tests and commit**

```bash
cd "C:\Users\Shreena\SharmaJiKaBeta"
npm test
git add app.js
git commit -m "Only rotate achievement ghost-text while it's on screen

Previously ticked every 2.5s even while the visitor was still filling
out earlier fields further up the form -- a distracting background
flicker in peripheral view rather than a helpful prompt. Now gated on
an IntersectionObserver; the rotation itself (concrete examples lower
blank-page paralysis) is unchanged once the field is visible.

Pre-existing UX fix folded into: docs/superpowers/specs/2026-08-24-gamified-visual-refresh-design.md"
```

---

## Task 6: Focus and visibly flag the job field on validation failure

**Files:**
- Modify: `app.js:14-22` (element references), `app.js:73-85` (submit handler), `app.js` (new listener near the other field listeners), `style.css` (new error-state rule)

**Interfaces:**
- Consumes: nothing new.
- Produces: CSS class `.input-error`, consumed only by this task's own JS.

- [ ] **Step 1: Add a reference to the job input**

In `app.js`, change the element-reference block:

```js
const form = document.getElementById('roast-form');
const submitBtn = document.getElementById('submit-btn');
const ageInput = document.getElementById('age');
const ageValueEl = document.getElementById('age-value');
const achievementInput = document.getElementById('achievement');
const achievementCountEl = document.getElementById('achievement-count');
const achievementMaxLength = achievementInput.maxLength;
const consultingEl = document.getElementById('consulting');
const resultEl = document.getElementById('result');
```

to:

```js
const form = document.getElementById('roast-form');
const submitBtn = document.getElementById('submit-btn');
const ageInput = document.getElementById('age');
const ageValueEl = document.getElementById('age-value');
const jobInput = document.getElementById('job');
const achievementInput = document.getElementById('achievement');
const achievementCountEl = document.getElementById('achievement-count');
const achievementMaxLength = achievementInput.maxLength;
const consultingEl = document.getElementById('consulting');
const resultEl = document.getElementById('result');
```

- [ ] **Step 2: Add the error CSS**

In `style.css`, add this rule immediately after the existing `.field input[type='text']:focus` rule (after line 83, before the `.gender-toggle` comment at line 85):

```css
/* Placed after .field input[type='text'] above so it wins the cascade at
   equal specificity -- overrides border-color and background on
   validation failure. #fdeceb matches .error-message's existing
   background below, so the two red-toned cues read as one system. */
.field input.input-error {
  border-color: var(--red);
  background: #fdeceb;
}
```

- [ ] **Step 3: Focus + flag the job field on validation failure**

In `app.js`, change the submit handler's validation catch block:

```js
  // Validate synchronously so an empty job field is rejected immediately,
  // not after sitting through the fake "Consulting Sharma ji..." delay.
  try {
    validateInput(input);
  } catch {
    renderError("Couldn't generate a roast: please fill in your job/field first.");
    finish();
    return;
  }
```

to:

```js
  // Validate synchronously so an empty job field is rejected immediately,
  // not after sitting through the fake "Consulting Sharma ji..." delay.
  try {
    validateInput(input);
  } catch {
    // Point directly at the problem instead of just describing it:
    // focus() scrolls the job field itself into view, so finish()'s
    // scroll to #result is skipped here -- the two would fight over
    // where the page lands. The text error still renders into #result
    // for anyone who scrolls there; the field-level focus + border is
    // the primary, immediate signal.
    renderError("Couldn't generate a roast: please fill in your job/field first.");
    jobInput.classList.add('input-error');
    jobInput.focus();
    return;
  }
```

- [ ] **Step 4: Clear the error state once the visitor starts fixing it**

In `app.js`, add this new listener. Place it right after the existing age-slider listener block:

```js
// Age slider: keep the live numeric readout in sync.
ageInput.addEventListener('input', () => {
  ageValueEl.textContent = ageInput.value;
});
ageValueEl.textContent = ageInput.value;

// Job field: clear the error-state border as soon as the visitor starts
// fixing it, so the red state doesn't linger after the problem is gone.
jobInput.addEventListener('input', () => {
  jobInput.classList.remove('input-error');
});
```

- [ ] **Step 5: Verify in Chrome**

Reload the page, leave the Job field empty, and submit. Confirm: the job field gets a visible red border/background tint, keyboard focus lands on it (a gold focus ring should also show, stacking with the red border), and the page does NOT jump down to the error message below the form. Start typing in the job field and confirm the red border/tint clears immediately. Then fill in a valid job and submit successfully to confirm the normal flow still works end-to-end.

- [ ] **Step 6: Run tests and commit**

```bash
cd "C:\Users\Shreena\SharmaJiKaBeta"
npm test
git add app.js style.css
git commit -m "Focus and visibly flag the job field on validation failure

Previously the error text said 'please fill in your job field' but
scroll/focus only went to #result -- the visitor had to find the
field themselves. Now focus() lands on the job input directly (with a
visible red border/background) instead of scrolling to the error
text, and the error state clears as soon as they start typing.

Pre-existing UX fix folded into: docs/superpowers/specs/2026-08-24-gamified-visual-refresh-design.md"
```

---

## Final verification (after all 6 tasks)

- [ ] Run `npm test` one more time from a clean state — all 44 tests pass.
- [ ] In Chrome, do one full end-to-end pass: submit the form once (confetti + stamp glow + Download "Get ready…" → "Download" transition), click "Roast me again" twice (confetti varies each time), download the image (clean PNG, no confetti), trigger the validation error (job field focus/border), and toggle `prefers-reduced-motion` in DevTools to confirm both glow and confetti degrade gracefully.
- [ ] `git log --oneline -6` shows the six commits from this plan, and `git status` is clean.
