import roastBank from './roastBank.json' with { type: 'json' };

const RIVAL_LABEL = {
  beta: 'Sharma Ji Ka Beta',
  beti: 'Sharma Ji Ki Beti'
};

const RIVAL_INLINE = {
  beta: 'Sharma ji ka beta',
  beti: 'Sharma ji ki beti'
};

const ADDRESS_FALLBACK = {
  beta: 'Beta',
  beti: 'Beti'
};

function normalizeGender(gender) {
  return gender === 'beti' ? 'beti' : 'beta';
}

function ageBracket(age) {
  if (age < 25) return 'under25';
  if (age <= 32) return '25to32';
  return '33plus';
}

function pickRandom(pool) {
  return pool[Math.floor(Math.random() * pool.length)];
}

function interpolate(text, ctx) {
  return text
    .replaceAll('{job}', ctx.job)
    .replaceAll('{age}', String(ctx.age))
    .replaceAll('{addr}', ctx.addr)
    .replaceAll('{rival}', ctx.rivalInline);
}

function buildRow(rowName, line, ctx) {
  return {
    row: rowName,
    rival: interpolate(line.rival, ctx),
    you: interpolate(line.you, ctx)
  };
}

export function generateRoast(input) {
  const gender = normalizeGender(input.gender);
  const name = (input.name ?? '').trim();
  const achievement = (input.achievement ?? '').trim();
  const ctx = {
    job: input.job,
    age: input.age,
    addr: name || ADDRESS_FALLBACK[gender],
    rivalInline: RIVAL_INLINE[gender]
  };

  const careerPool = roastBank.career[gender];
  const careerLine = pickRandom(careerPool);

  const bracket = ageBracket(input.age);
  const agePool = roastBank.ageAchievement[gender][bracket] ?? roastBank.wildcard;
  const ageLine = pickRandom(agePool);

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
    rivalLabel: RIVAL_LABEL[gender],
    rows,
    closingRemark: interpolate(closingTemplate, ctx)
  };
}
