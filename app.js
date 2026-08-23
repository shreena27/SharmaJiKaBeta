import { generateRoast } from './roastEngine.js';
import { renderCard } from './cardRenderer.js';

const REVEAL_DELAY_MS = 550;
const ACHIEVEMENT_MAX_LENGTH = 60;
const ACHIEVEMENT_EXAMPLES = [
  'Got promoted?',
  'Finally called your mom back?',
  'Learned a new recipe?',
  'Ran a 5k?',
  'Fixed something without a YouTube tutorial?',
  'Survived a Monday?'
];

const form = document.getElementById('roast-form');
const ageInput = document.getElementById('age');
const ageValueEl = document.getElementById('age-value');
const achievementInput = document.getElementById('achievement');
const achievementCountEl = document.getElementById('achievement-count');
const consultingEl = document.getElementById('consulting');
const resultEl = document.getElementById('result');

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

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const input = readInput();

  resultEl.textContent = '';
  consultingEl.classList.remove('hidden');

  setTimeout(() => {
    consultingEl.classList.add('hidden');
    let result;
    try {
      result = generateRoast(input);
    } catch (error) {
      renderError(`Couldn't generate a roast: ${error.message}`);
      resultEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    renderCard(resultEl, result);
    resultEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, REVEAL_DELAY_MS);
});

// Age slider: keep the live numeric readout in sync.
ageInput.addEventListener('input', () => {
  ageValueEl.textContent = ageInput.value;
});

// Achievement field: live remaining-character count.
function updateAchievementCount() {
  const remaining = ACHIEVEMENT_MAX_LENGTH - achievementInput.value.length;
  achievementCountEl.textContent = `${remaining} characters left`;
  achievementCountEl.classList.toggle('warn', remaining <= 10);
}
achievementInput.addEventListener('input', updateAchievementCount);
updateAchievementCount();

// Achievement field: rotating ghost-text example prompts while empty.
let exampleIndex = 0;
setInterval(() => {
  if (achievementInput.value.length > 0 || document.activeElement === achievementInput) {
    return;
  }
  exampleIndex = (exampleIndex + 1) % ACHIEVEMENT_EXAMPLES.length;
  achievementInput.placeholder = ACHIEVEMENT_EXAMPLES[exampleIndex];
}, 2500);
achievementInput.placeholder = ACHIEVEMENT_EXAMPLES[0];
