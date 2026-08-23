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

function validateInput(input) {
  if (typeof input.job !== 'string' || input.job.trim() === '') {
    throw new TypeError('generateRoast: input.job is required and must be a non-empty string');
  }
  if (typeof input.age !== 'number' || !Number.isFinite(input.age) || input.age < 0) {
    throw new TypeError('generateRoast: input.age is required and must be a non-negative number');
  }
}

export function generateRoast(input) {
  validateInput(input);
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
    rivalLabel: RIVAL_LABEL[gender],
    rows,
    closingRemark: interpolate(closingTemplate, ctx)
  };
}
