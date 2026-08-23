import { generateRoast } from './roastEngine.js';

const ROW_LABELS = {
  career: 'Career',
  ageAchievement: 'Age Achievement',
  maritalStatus: 'Marital Status',
  achievement: 'Your Stated Achievement'
};

const resultEl = document.getElementById('result');

function readInput(form) {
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

function renderResult(result) {
  resultEl.textContent = '';

  const heading = document.createElement('p');
  heading.textContent = `You vs. ${result.rivalLabel}`;
  resultEl.appendChild(heading);

  for (const row of result.rows) {
    const p = document.createElement('p');
    const label = ROW_LABELS[row.row] ?? row.row;
    p.textContent = `${label} — ${result.rivalLabel}: ${row.rival} | You: ${row.you}`;
    resultEl.appendChild(p);
  }

  const closing = document.createElement('p');
  closing.textContent = result.closingRemark;
  resultEl.appendChild(closing);
}

function renderError(message) {
  resultEl.textContent = message;
}

const form = document.getElementById('roast-form');
form.addEventListener('submit', (event) => {
  event.preventDefault();
  const input = readInput(form);

  let result;
  try {
    result = generateRoast(input);
  } catch (error) {
    renderError(`Couldn't generate a roast: ${error.message}`);
    return;
  }

  renderResult(result);
});
