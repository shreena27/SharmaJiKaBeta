const ROW_LABELS = {
  career: 'Career',
  ageAchievement: 'Life Achievement',
  maritalStatus: 'Marital Status',
  achievement: 'Your Achievement'
};

const STAMP_TEXT = 'NEEDS\nIMPROVEMENT';

function buildTable(result) {
  const table = document.createElement('table');
  table.className = 'card-table';

  const thead = document.createElement('thead');
  thead.innerHTML = `
    <tr>
      <th scope="col">Subject</th>
      <th scope="col">${result.rivalLabel}</th>
      <th scope="col">You</th>
    </tr>
  `;
  table.appendChild(thead);

  const tbody = document.createElement('tbody');
  for (const row of result.rows) {
    const tr = document.createElement('tr');

    const subject = document.createElement('td');
    subject.className = 'subject';
    subject.textContent = ROW_LABELS[row.row] ?? row.row;
    tr.appendChild(subject);

    const rivalCell = document.createElement('td');
    rivalCell.className = 'rival-cell';
    rivalCell.textContent = row.rival;
    tr.appendChild(rivalCell);

    const youCell = document.createElement('td');
    youCell.className = 'you-cell';
    youCell.textContent = row.you;
    tr.appendChild(youCell);

    tbody.appendChild(tr);
  }
  table.appendChild(tbody);

  return table;
}

// Renders `result` into `container` as the report-card markup and plays
// the reveal animation. `container` is cleared and fully replaced each
// call, so this naturally produces a correct 3-row or 4-row layout
// depending on result.rows.length -- there is no separate "4-row minus
// one" state to fall out of sync.
export function renderCard(container, result) {
  container.textContent = '';
  container.classList.remove('reveal');

  const card = document.createElement('div');
  card.className = 'report-card';

  const stamp = document.createElement('div');
  stamp.className = 'stamp';
  stamp.textContent = STAMP_TEXT;
  card.appendChild(stamp);

  const heading = document.createElement('h2');
  heading.textContent = 'Report Card';
  card.appendChild(heading);

  const subtitle = document.createElement('p');
  subtitle.className = 'subtitle';
  subtitle.textContent = `You vs. ${result.rivalLabel}`;
  card.appendChild(subtitle);

  card.appendChild(buildTable(result));

  const closing = document.createElement('p');
  closing.className = 'closing-remark';
  closing.textContent = result.closingRemark;
  card.appendChild(closing);

  container.appendChild(card);

  // Force a reflow before adding the animation class so the browser
  // registers the pre-animation state (opacity 0) instead of skipping
  // straight to the end state.
  void card.offsetWidth;
  card.classList.add('reveal');
}
