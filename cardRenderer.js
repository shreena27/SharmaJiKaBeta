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

const STAMP_TEXT = 'NEEDS\nIMPROVEMENT';
const DOWNLOAD_LABEL = 'Download';
const PREPARING_LABEL = 'Get ready…';
// The reveal animation is 420ms; if `animationend` hasn't fired by this
// point (backgrounded tab, a browser/extension quirk that neutralizes the
// animation, etc.) settle the card anyway so Download never stays
// permanently disabled.
const SETTLE_FALLBACK_MS = 700;

// Creates `tag`, sets its className/textContent (when given), appends it to
// `parent`, and returns it -- the one-liner every element in this card is
// built from, so callers read as a flat list of what the markup contains.
function addEl(parent, tag, { className, text } = {}) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text != null) el.textContent = text;
  parent.appendChild(el);
  return el;
}

function buildTable(result) {
  const table = document.createElement('table');
  table.className = 'card-table';

  const headRow = addEl(addEl(table, 'thead'), 'tr');
  for (const text of ['Subject', result.rivalLabel, 'You']) {
    addEl(headRow, 'th', { text }).setAttribute('scope', 'col');
  }

  const tbody = addEl(table, 'tbody');
  for (const row of result.rows) {
    const tr = addEl(tbody, 'tr');
    const icon = ROW_ICONS[row.row];
    const label = ROW_LABELS[row.row] ?? row.row;
    addEl(tr, 'td', { className: 'subject', text: icon ? `${icon} ${label}` : label });
    addEl(tr, 'td', { className: 'rival-cell', text: row.rival });
    addEl(tr, 'td', { className: 'you-cell', text: row.you });
  }

  return table;
}

// Captures `cardEl` to a PNG via html2canvas and triggers a browser
// download of it. Pure capture-and-save -- the caller owns button state.
async function downloadCard(cardEl) {
  const canvas = await window.html2canvas(cardEl, {
    // Read the card's own live background instead of hardcoding a second
    // copy of the CSS value, so the two can't drift apart.
    backgroundColor: getComputedStyle(cardEl).backgroundColor,
    scale: 2
  });
  const link = document.createElement('a');
  link.download = 'sharma-ji-ka-beta-roast.png';
  link.href = canvas.toDataURL('image/png');
  link.click();
}

function buildActions(card, onRegenerate) {
  const actions = document.createElement('div');
  actions.className = 'card-actions';
  actions.setAttribute('data-html2canvas-ignore', 'true');

  const regenerateBtn = addEl(actions, 'button', { className: 'regenerate-btn', text: 'Roast me again 🔥' });
  regenerateBtn.type = 'button';
  regenerateBtn.addEventListener('click', onRegenerate);

  const downloadBtn = addEl(actions, 'button', { className: 'download-btn', text: PREPARING_LABEL });
  downloadBtn.type = 'button';
  // Disabled until the reveal animation settles: html2canvas renders a
  // blank image if the captured element still has a live CSS `animation`
  // property, even one that's visually finished but not yet cleared. Shows
  // an explicit "Get ready…" label rather than relying on the 60%-opacity
  // dim alone (.regenerate-btn:disabled / .download-btn:disabled in style.css) -- a passive
  // dim is easy to miss under a fast/impulsive tap, and a tap that gets no
  // response at all reads as broken rather than busy.
  downloadBtn.disabled = true;

  // Ordinary closure variable instead of a property stashed on the button
  // element -- a fresh attempt always wins, so a pending "revert to
  // Download" timer from a previous failed attempt is cancelled here
  // before it can stomp this attempt's text later.
  let revertTimeoutId = null;
  downloadBtn.addEventListener('click', async () => {
    clearTimeout(revertTimeoutId);
    downloadBtn.disabled = true;
    regenerateBtn.disabled = true; // regenerating mid-capture would detach card
    downloadBtn.textContent = 'Saving…';
    try {
      await downloadCard(card);
      downloadBtn.textContent = DOWNLOAD_LABEL;
    } catch {
      downloadBtn.textContent = "Couldn't save — try again";
      revertTimeoutId = setTimeout(() => {
        downloadBtn.textContent = DOWNLOAD_LABEL;
      }, 2000);
    } finally {
      downloadBtn.disabled = false;
      regenerateBtn.disabled = false;
    }
  });

  return { actions, downloadBtn };
}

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
    particle.setAttribute('aria-hidden', 'true');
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

// Renders `result` into `container` as the report-card markup, plays the
// reveal animation, and adds a Download + Roast-me-again action row right
// under the card. `container` is cleared and fully replaced each call, so
// this naturally produces a correct 3-row or 4-row layout depending on
// result.rows.length -- there is no separate "4-row minus one" state to
// fall out of sync. `onRegenerate` is called (no arguments) when the user
// taps "Roast me again"; the caller owns re-running generation and calling
// renderCard again -- this module has no dependency on roastEngine.js.
export function renderCard(container, result, onRegenerate, onEditAnswers) {
  container.textContent = '';

  const card = addEl(container, 'div', { className: 'report-card' });
  const stamp = addEl(card, 'div', { className: 'stamp', text: STAMP_TEXT });
  const editLink = addEl(card, 'button', { className: 'edit-link', text: '← Edit answers' });
  editLink.type = 'button';
  editLink.setAttribute('data-html2canvas-ignore', 'true');
  editLink.addEventListener('click', onEditAnswers);
  addEl(card, 'div', { className: 'stamp-emoji', text: '😂' });
  addEl(card, 'h2', { text: '📋 Report Card' });
  addEl(card, 'p', { className: 'subtitle', text: `You vs. ${result.rivalLabel}` });
  card.appendChild(buildTable(result));
  addEl(card, 'p', { className: 'closing-remark', text: result.closingRemark });
  const { actions, downloadBtn } = buildActions(card, onRegenerate);
  card.appendChild(actions);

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
  spawnConfetti(container, card, reducedMotion);

  // Once the animation finishes, swap to a plain settled state (see the
  // .revealed rule in style.css for why) so Download always captures
  // correctly, and only enable Download once that's true. settle() is
  // idempotent since either the real event or the fallback timer (never
  // both meaningfully) can call it.
  let settled = false;
  // Guards against a bubbled `animationend` from a descendant (the stamp's
  // own glow-pulse animation, added in this plan, bubbles up through
  // `card`). Only the card's own animation -- or the no-argument fallback
  // timer call, where there's no event to check -- should settle the card.
  function settle(event) {
    if (event && event.target !== card) return;
    if (settled) return;
    settled = true;
    card.classList.remove('reveal');
    card.classList.add('revealed');
    stamp.classList.remove('glow-pulse');
    stamp.classList.add('glow-settled');
    downloadBtn.disabled = false;
    downloadBtn.textContent = DOWNLOAD_LABEL;
  }
  card.addEventListener('animationend', settle, { once: true });
  setTimeout(settle, SETTLE_FALLBACK_MS);
}
