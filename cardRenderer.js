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

async function downloadCard(cardEl, downloadBtn) {
  const originalLabel = downloadBtn.textContent;
  downloadBtn.disabled = true;
  downloadBtn.textContent = 'Saving…';
  try {
    const canvas = await window.html2canvas(cardEl, {
      backgroundColor: '#fffdf6',
      scale: 2
    });
    const link = document.createElement('a');
    link.download = 'sharma-ji-ka-beta-roast.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
  } catch {
    downloadBtn.textContent = "Couldn't save — try again";
    setTimeout(() => {
      downloadBtn.textContent = originalLabel;
    }, 2000);
    return;
  } finally {
    downloadBtn.disabled = false;
  }
  downloadBtn.textContent = originalLabel;
}

function buildActions(card, onRegenerate) {
  const actions = document.createElement('div');
  actions.className = 'card-actions';

  const regenerateBtn = document.createElement('button');
  regenerateBtn.type = 'button';
  regenerateBtn.className = 'regenerate-btn';
  regenerateBtn.textContent = 'Roast me again 🔥';
  regenerateBtn.addEventListener('click', onRegenerate);
  actions.appendChild(regenerateBtn);

  const downloadBtn = document.createElement('button');
  downloadBtn.type = 'button';
  downloadBtn.className = 'download-btn';
  downloadBtn.textContent = 'Download';
  // Disabled until the reveal animation settles: html2canvas renders a
  // blank image if the captured element still has a live CSS `animation`
  // property, even one that's visually finished but not yet cleared.
  downloadBtn.disabled = true;
  downloadBtn.addEventListener('click', () => downloadCard(card, downloadBtn));
  actions.appendChild(downloadBtn);

  return { actions, downloadBtn };
}

// Renders `result` into `container` as the report-card markup, plays the
// reveal animation, and adds a Download + Roast-me-again action row right
// under the card. `container` is cleared and fully replaced each call, so
// this naturally produces a correct 3-row or 4-row layout depending on
// result.rows.length -- there is no separate "4-row minus one" state to
// fall out of sync. `onRegenerate` is called (no arguments) when the user
// taps "Roast me again"; the caller owns re-running generation and calling
// renderCard again -- this module has no dependency on roastEngine.js.
export function renderCard(container, result, onRegenerate) {
  container.textContent = '';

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
  const { actions, downloadBtn } = buildActions(card, onRegenerate);
  container.appendChild(actions);

  // Force a reflow before adding the animation class so the browser
  // registers the pre-animation state (opacity 0) instead of skipping
  // straight to the end state.
  void card.offsetWidth;
  card.classList.add('reveal');

  // Once the animation finishes, swap to a plain settled state (see the
  // .revealed rule in style.css for why) so Download always captures
  // correctly, and only enable Download once that's true.
  card.addEventListener(
    'animationend',
    () => {
      card.classList.remove('reveal');
      card.classList.add('revealed');
      downloadBtn.disabled = false;
    },
    { once: true }
  );
}
