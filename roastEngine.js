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

function pickRandom(pool, exclude) {
  // A single retry-and-accept (re-roll once, keep whatever it lands on
  // even if it collides again) was tried first, but a second collision
  // is not "vanishingly unlikely" against an 8-10 entry pool -- it's a
  // 1-in-8 to 1-in-10 chance per pick, which made the no-repeat test
  // flakily fail on roughly 9 of 10 full-suite runs (verified: two
  // consecutive `npm test` runs produced 49/50 then 50/50 with the
  // retry-based version). Filtering the excluded value out before
  // picking is no more expensive and removes the collision entirely.
  if (exclude === undefined || pool.length <= 1) {
    return pool[Math.floor(Math.random() * pool.length)];
  }
  const candidates = pool.filter((line) => line !== exclude);
  return candidates[Math.floor(Math.random() * candidates.length)];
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

// previousResult stores *rendered* rival/you text (tokens already
// interpolated), but pickRandom's excluded-value check needs the exact
// pool entry (template object) to exclude. Re-interpolating each pool
// candidate with *this* call's ctx and comparing against the previous
// call's rendered text answers the right question -- "would picking
// this template again produce the exact same visible output as last
// time" -- correctly regardless of whether a line's tokens live in its
// rival field, its you field, or both (e.g. the ageAchievement line
// "By {age}, had a flat..." has a token in rival, not just you; a raw
// pre-interpolation text match would miss a repeat of that specific line).
function findPreviousLine(pool, previousResult, rowName, ctx) {
  const prevRow = previousResult?.rows.find((r) => r.row === rowName);
  if (!prevRow) return undefined;
  return pool.find((line) => interpolate(line.rival, ctx) === prevRow.rival && interpolate(line.you, ctx) === prevRow.you);
}

function findPreviousClosing(previousResult, ctx) {
  if (!previousResult) return undefined;
  return roastBank.closingRemarks.find((template) => interpolate(template, ctx) === previousResult.closingRemark);
}

// Only the `rival` side of the achievement row comes from a pool template --
// `you` is the user's own typed achievement text, not a template match, so
// (unlike findPreviousLine) this compares rival alone.
function findPreviousAchievementReaction(previousResult, ctx) {
  const prevRow = previousResult?.rows.find((r) => r.row === 'achievement');
  if (!prevRow) return undefined;
  return roastBank.achievementReaction.find((template) => interpolate(template, ctx) === prevRow.rival);
}

export function generateRoast(input, previousResult) {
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
  const careerLine = pickRandom(careerPool, findPreviousLine(careerPool, previousResult, 'career', ctx));

  const bracket = ageBracket(input.age);
  const ageAchievementPool = roastBank.ageAchievement[gender][bracket];
  const ageLine = pickRandom(ageAchievementPool, findPreviousLine(ageAchievementPool, previousResult, 'ageAchievement', ctx));

  // Unlike ageBracket() (always returns one of 3 known keys), maritalStatus
  // comes straight from the caller with no normalizing function, so an
  // unrecognized value is a real, reachable case — hence the fallback here.
  const maritalPool = roastBank.maritalStatus[gender][input.maritalStatus] ?? roastBank.wildcard;
  const maritalLine = pickRandom(maritalPool, findPreviousLine(maritalPool, previousResult, 'maritalStatus', ctx));

  const rows = [
    buildRow('career', careerLine, ctx),
    buildRow('ageAchievement', ageLine, ctx),
    buildRow('maritalStatus', maritalLine, ctx)
  ];

  if (achievement) {
    const reactionTemplate = pickRandom(roastBank.achievementReaction, findPreviousAchievementReaction(previousResult, ctx));
    rows.push({
      row: 'achievement',
      you: achievement,
      rival: interpolate(reactionTemplate, ctx)
    });
  }

  const closingTemplate = pickRandom(roastBank.closingRemarks, findPreviousClosing(previousResult, ctx));

  return {
    rivalLabel: GENDER[gender].label,
    rows,
    closingRemark: interpolate(closingTemplate, ctx)
  };
}
