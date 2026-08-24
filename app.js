import { generateRoast, validateInput, normalizeText } from './roastEngine.js';
import { renderCard } from './cardRenderer.js';
import roastBank from './roastBank.json' with { type: 'json' };

const REVEAL_DELAY_MS = 550;
const ACHIEVEMENT_EXAMPLES = [
  'Got promoted?',
  'Finally called your mom back?',
  'Learned a new recipe?',
  'Ran a 5k?',
  'Fixed something without a YouTube tutorial?',
  'Survived a Monday?'
];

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

  const marathon = document.createElement('div');
  marathon.className = 'sticky rot-l2';
  marathon.textContent = pickRandom(roastBank.stickyMarathon);
  trailingEl.appendChild(marathon);
}
renderStickyNotes();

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
const resultRowEl = document.getElementById('result-row');

function readInput() {
  const data = new FormData(form);
  return {
    gender: data.get('gender'),
    name: data.get('name'),
    age: Number(data.get('age')),
    job: data.get('job'),
    maritalStatus: data.get('maritalStatus'),
    achievement: data.get('achievement')
  };
}

function renderError(message) {
  resultEl.textContent = '';
  const p = document.createElement('p');
  p.className = 'error-message';
  p.textContent = message;
  resultEl.appendChild(p);
}

function finish() {
  submitBtn.disabled = false;
  resultEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function editAnswers() {
  resultRowEl.classList.remove('has-result');
  resultEl.textContent = '';
  formPanelHeadingScrollIntoView();
}

function formPanelHeadingScrollIntoView() {
  document.getElementById('form-panel').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// Shared by the submit handler and regenerate(): runs generateRoast and
// renders an error in place of a result on failure, so both callers get
// identical error handling from one place instead of two hand-copies.
function tryGenerateRoast(input, previousResult) {
  try {
    return generateRoast(input, previousResult);
  } catch (error) {
    renderError(`Couldn't generate a roast: ${error.message}`);
    return null;
  }
}

let lastResult = null;

// Re-rolls a new roast, instantly -- no fake delay beat here. That beat
// earns its keep once, building anticipation for a first-time reveal;
// replaying it on every "Roast me again" tap would just be friction on
// a loop that's supposed to feel fast and frictionless.
//
// Reads the form fresh on every call rather than reusing whatever input
// produced the current result: on desktop the form stays visible and
// editable after a result appears (Task 9), so a visitor can change a
// field and tap "Roast me again" without ever touching the "Roast me"
// submit button -- reusing a stale input would silently ignore that
// edit and roast against values no longer showing on screen.
function regenerate() {
  const input = readInput();
  const result = tryGenerateRoast(input, lastResult);
  if (!result) return;
  lastResult = result;
  renderCard(resultEl, result, regenerate, editAnswers);
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const input = readInput();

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

  submitBtn.disabled = true;
  consultingEl.classList.remove('hidden');

  setTimeout(() => {
    consultingEl.classList.add('hidden');
    const result = tryGenerateRoast(input, lastResult);
    if (!result) {
      finish();
      return;
    }
    lastResult = result;
    resultRowEl.classList.add('has-result');
    renderCard(resultEl, result, regenerate, editAnswers);
    finish();
  }, REVEAL_DELAY_MS);
});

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

// Achievement field: live remaining-character count. Counts the
// normalizeText()-ed length -- the same trim rule roastEngine.js uses to
// decide whether achievement is blank -- so a whitespace-only value
// doesn't claim characters it won't actually use.
function updateAchievementCount() {
  const remaining = achievementMaxLength - normalizeText(achievementInput.value).length;
  achievementCountEl.textContent = `${remaining} characters left`;
  achievementCountEl.classList.toggle('warn', remaining <= 10);
}
achievementInput.addEventListener('input', updateAchievementCount);
updateAchievementCount();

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
