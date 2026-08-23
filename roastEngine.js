import roastBank from './roastBank.json' with { type: 'json' };

const GENDER = {
  beta: { label: 'Sharma Ji Ka Beta', inline: 'Sharma ji ka beta', fallback: 'Beta' },
  beti: { label: 'Sharma Ji Ki Beti', inline: 'Sharma ji ki beti', fallback: 'Beti' }
};

function normalizeGender(gender) {
  return gender === 'beti' ? 'beti' : 'beta';
}

const AGE_BRACKETS = [
  { key: 'under25', max: 24 },
  { key: '25to32', max: 32 },
  { key: '33plus', max: Infinity }
];

function ageBracket(age) {
  return AGE_BRACKETS.find((bracket) => age <= bracket.max).key;
}

export function normalizeText(value) {
  return (value ?? '').trim();
}

function pickRandom(pool) {
  return pool[Math.floor(Math.random() * pool.length)];
}

const TOKEN_PATTERN = /\{job\}|\{age\}|\{addr\}|\{rival\}/g;

function interpolate(text, ctx) {
  // Single-pass substitution: replace() with a global regex never re-scans
  // text it just inserted, so a token-shaped literal in user input (e.g. a
  // job or name containing "{age}") can't get wrongly re-substituted the
  // way a chain of sequential .replaceAll() calls would.
  return text.replace(TOKEN_PATTERN, (token) => {
    switch (token) {
      case '{job}':
        return ctx.job;
      case '{age}':
        return String(ctx.age);
      case '{addr}':
        return ctx.addr;
      case '{rival}':
        return ctx.rivalInline;
      default:
        return token;
    }
  });
}

function buildRow(rowName, line, ctx) {
  return {
    row: rowName,
    rival: interpolate(line.rival, ctx),
    you: interpolate(line.you, ctx)
  };
}

export function validateInput(input) {
  if (typeof input.job !== 'string' || input.job.trim() === '') {
    throw new TypeError('Job is required and must be a non-empty string');
  }
  if (typeof input.age !== 'number' || !Number.isFinite(input.age) || input.age < 0) {
    throw new TypeError('Age is required and must be a non-negative number');
  }
}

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
  // unrecognized value is a real, reachable case — hence the fallback here.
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
