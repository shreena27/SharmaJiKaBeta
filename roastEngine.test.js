import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generateRoast, validateInput } from './roastEngine.js';
import roastBank from './roastBank.json' with { type: 'json' };

const baseInput = {
  gender: 'beta',
  name: 'Rohan',
  age: 28,
  job: 'Data Analyst',
  maritalStatus: 'single',
  achievement: 'Learned guitar'
};

function rowByType(result, rowType) {
  return result.rows.find((r) => r.row === rowType);
}

test('validateInput is exported so app.js can pre-check synchronously before the reveal delay', () => {
  assert.doesNotThrow(() => validateInput(baseInput));
  assert.throws(() => validateInput({ ...baseInput, job: '' }), /job/i);
});

test('missing job throws instead of leaking "undefined" into output', () => {
  const { job, ...rest } = baseInput;
  assert.throws(() => generateRoast(rest), /job/i);
});

test('blank/whitespace-only job throws', () => {
  assert.throws(() => generateRoast({ ...baseInput, job: '   ' }), /job/i);
});

test('missing age throws', () => {
  const { age, ...rest } = baseInput;
  assert.throws(() => generateRoast(rest), /age/i);
});

test('non-numeric age throws', () => {
  assert.throws(() => generateRoast({ ...baseInput, age: 'twenty-eight' }), /age/i);
});

test('NaN age throws', () => {
  assert.throws(() => generateRoast({ ...baseInput, age: NaN }), /age/i);
});

test('negative age throws', () => {
  assert.throws(() => generateRoast({ ...baseInput, age: -5 }), /age/i);
});

test('full valid input returns all four rows plus a closing remark', () => {
  const result = generateRoast(baseInput);
  assert.equal(result.rows.length, 4);
  assert.ok(rowByType(result, 'career'));
  assert.ok(rowByType(result, 'ageAchievement'));
  assert.ok(rowByType(result, 'maritalStatus'));
  assert.ok(rowByType(result, 'achievement'));
  assert.equal(typeof result.closingRemark, 'string');
  assert.ok(result.closingRemark.length > 0);
});

test('blank achievement omits the achievement row entirely', () => {
  const result = generateRoast({ ...baseInput, achievement: '' });
  assert.equal(result.rows.length, 3);
  assert.equal(rowByType(result, 'achievement'), undefined);
});

test('whitespace-only achievement is treated as blank', () => {
  const result = generateRoast({ ...baseInput, achievement: '   ' });
  assert.equal(rowByType(result, 'achievement'), undefined);
});

const AGE_BRACKET_CASES = [[19, 'under25'], [24, 'under25'], [25, '25to32'], [32, '25to32'], [33, '33plus'], [50, '33plus']];

for (const gender of ['beta', 'beti']) {
  for (const [age, bracket] of AGE_BRACKET_CASES) {
    test(`age ${age} selects the ${bracket} bracket for ${gender}`, () => {
      const result = generateRoast({ ...baseInput, gender, age });
      const row = rowByType(result, 'ageAchievement');
      const pool = roastBank.ageAchievement[gender][bracket];
      const matches = pool.some(
        (line) =>
          row.rival === line.rival.replace('{age}', String(age)) &&
          row.you === line.you.replace('{age}', String(age))
      );
      assert.ok(matches, `expected a line from bracket ${bracket}`);
    });
  }
}

for (const gender of ['beta', 'beti']) {
  for (const status of ['single', 'relationship', 'married', 'parentsAsking']) {
    test(`marital status '${status}' selects from the matching bucket for ${gender}`, () => {
      const result = generateRoast({ ...baseInput, gender, maritalStatus: status });
      const row = rowByType(result, 'maritalStatus');
      const pool = roastBank.maritalStatus[gender][status];
      const matches = pool.some((line) => row.rival === line.rival && row.you === line.you);
      assert.ok(matches, `expected a line from the '${status}' bucket`);
    });
  }
}

test('unrecognized gender falls back to beta rather than throwing', () => {
  const result = generateRoast({ ...baseInput, gender: 'unknown' });
  assert.equal(result.rivalLabel, 'Sharma Ji Ka Beta');
});

test('gender=beta produces the Beta rival label', () => {
  const result = generateRoast({ ...baseInput, gender: 'beta' });
  assert.equal(result.rivalLabel, 'Sharma Ji Ka Beta');
});

test('gender=beti produces the Beti rival label', () => {
  const result = generateRoast({ ...baseInput, gender: 'beti' });
  assert.equal(result.rivalLabel, 'Sharma Ji Ki Beti');
});

test('name is interpolated into the closing remark when given', () => {
  const result = generateRoast({ ...baseInput, name: 'Priya' });
  assert.ok(result.closingRemark.includes('Priya'));
  assert.ok(!result.closingRemark.includes('{addr}'));
});

test('blank name falls back to "Beta" for gender=beta', () => {
  const result = generateRoast({ ...baseInput, gender: 'beta', name: '' });
  assert.ok(result.closingRemark.includes('Beta'));
});

test('blank name falls back to "Beti" for gender=beti', () => {
  const result = generateRoast({ ...baseInput, gender: 'beti', name: '' });
  assert.ok(result.closingRemark.includes('Beti'));
});

test('job text is interpolated verbatim into the career row', () => {
  const result = generateRoast({ ...baseInput, job: 'Underwater Basket Weaver' });
  const row = rowByType(result, 'career');
  assert.ok(row.you.includes('Underwater Basket Weaver'));
});

test('leading/trailing whitespace in job is trimmed before interpolation', () => {
  const result = generateRoast({ ...baseInput, job: '  Data Analyst  ' });
  const row = rowByType(result, 'career');
  assert.ok(row.you.includes("'Data Analyst'"));
  assert.ok(!row.you.includes(' Data Analyst '));
});

test('achievement row echoes the literal achievement text with no leftover tokens', () => {
  const result = generateRoast({ ...baseInput, achievement: 'Ran a 5k' });
  const row = rowByType(result, 'achievement');
  assert.equal(row.you, 'Ran a 5k');
  assert.ok(!row.rival.includes('{rival}'));
  assert.ok(row.rival.length > 0);
});

test('a job value containing a token-shaped literal is not corrupted by later substitutions', () => {
  const result = generateRoast({ ...baseInput, job: 'Person turning {age} soon' });
  const row = rowByType(result, 'career');
  assert.ok(row.you.includes('Person turning {age} soon'));
});

test('a name value containing a token-shaped literal is not corrupted by later substitutions', () => {
  const result = generateRoast({ ...baseInput, name: '{rival} is cool' });
  assert.ok(result.closingRemark.includes('{rival} is cool'));
});

test('an unrecognized marital status falls back to the wildcard bank', () => {
  const result = generateRoast({ ...baseInput, maritalStatus: 'not_a_real_status' });
  const row = rowByType(result, 'maritalStatus');
  const matches = roastBank.wildcard.some(
    (line) => row.rival === line.rival && row.you === line.you.replace('{addr}', 'Rohan')
  );
  assert.ok(matches, 'expected a line from the wildcard bank');
});

test('every roast-bank bucket has at least 8 variants to avoid obvious repetition', () => {
  for (const gender of ['beta', 'beti']) {
    assert.ok(roastBank.career[gender].length >= 8, `career/${gender}`);
    for (const bracket of ['under25', '25to32', '33plus']) {
      assert.ok(roastBank.ageAchievement[gender][bracket].length >= 8, `ageAchievement/${gender}/${bracket}`);
    }
    for (const status of ['single', 'relationship', 'married', 'parentsAsking']) {
      assert.ok(roastBank.maritalStatus[gender][status].length >= 8, `maritalStatus/${gender}/${status}`);
    }
  }
  assert.ok(roastBank.closingRemarks.length >= 8);
  assert.ok(roastBank.wildcard.length >= 8);
  assert.ok(roastBank.achievementReaction.length >= 8);
  assert.ok(roastBank.stickyWarning.length >= 8);
  assert.ok(roastBank.stickyMarathon.length >= 8);
  assert.ok(roastBank.stickyFactsNotFeelings.length >= 8);
});

test('repeated calls stay within the valid pool (randomness sanity check)', () => {
  const seen = new Set();
  for (let i = 0; i < 30; i += 1) {
    const result = generateRoast(baseInput);
    const row = rowByType(result, 'career');
    seen.add(row.rival);
  }
  assert.ok(seen.size > 1, 'expected more than one distinct career line across 30 calls');
});

test('generateRoast(input, previousResult) avoids repeating the exact career line back-to-back', () => {
  let repeats = 0;
  for (let i = 0; i < 40; i += 1) {
    const first = generateRoast(baseInput);
    const second = generateRoast(baseInput, first);
    const firstCareer = rowByType(first, 'career');
    const secondCareer = rowByType(second, 'career');
    if (firstCareer.rival === secondCareer.rival && firstCareer.you === secondCareer.you) {
      repeats += 1;
    }
  }
  assert.equal(repeats, 0, `expected zero exact career repeats across 40 trials, got ${repeats}`);
});

test('generateRoast(input, previousResult) avoids repeating the exact age-achievement line back-to-back', () => {
  let repeats = 0;
  for (let i = 0; i < 40; i += 1) {
    const first = generateRoast(baseInput);
    const second = generateRoast(baseInput, first);
    const firstAge = rowByType(first, 'ageAchievement');
    const secondAge = rowByType(second, 'ageAchievement');
    if (firstAge.rival === secondAge.rival && firstAge.you === secondAge.you) {
      repeats += 1;
    }
  }
  assert.equal(repeats, 0, `expected zero exact ageAchievement repeats across 40 trials, got ${repeats}`);
});

test('generateRoast(input, previousResult) avoids repeating the exact marital-status line back-to-back', () => {
  let repeats = 0;
  for (let i = 0; i < 40; i += 1) {
    const first = generateRoast(baseInput);
    const second = generateRoast(baseInput, first);
    const firstMarital = rowByType(first, 'maritalStatus');
    const secondMarital = rowByType(second, 'maritalStatus');
    if (firstMarital.rival === secondMarital.rival && firstMarital.you === secondMarital.you) {
      repeats += 1;
    }
  }
  assert.equal(repeats, 0, `expected zero exact maritalStatus repeats across 40 trials, got ${repeats}`);
});

test('generateRoast(input, previousResult) avoids repeating the exact closing remark back-to-back', () => {
  let repeats = 0;
  for (let i = 0; i < 40; i += 1) {
    const first = generateRoast(baseInput);
    const second = generateRoast(baseInput, first);
    if (first.closingRemark === second.closingRemark) {
      repeats += 1;
    }
  }
  assert.equal(repeats, 0, `expected zero exact closing-remark repeats across 40 trials, got ${repeats}`);
});

test('generateRoast(input, previousResult) avoids repeating the exact achievement-reaction line back-to-back', () => {
  let repeats = 0;
  for (let i = 0; i < 40; i += 1) {
    const first = generateRoast(baseInput);
    const second = generateRoast(baseInput, first);
    const firstReaction = rowByType(first, 'achievement');
    const secondReaction = rowByType(second, 'achievement');
    if (firstReaction.rival === secondReaction.rival) {
      repeats += 1;
    }
  }
  assert.equal(repeats, 0, `expected zero exact achievement-reaction repeats across 40 trials, got ${repeats}`);
});

test('generateRoast(input) with no previousResult behaves exactly as before (no crash, valid result)', () => {
  const result = generateRoast(baseInput, undefined);
  assert.equal(result.rows.length, 4);
  assert.equal(typeof result.closingRemark, 'string');
});

test('generateRoast still returns a valid result even when previousResult is from a completely different input (gender switch)', () => {
  const first = generateRoast({ ...baseInput, gender: 'beta' });
  const second = generateRoast({ ...baseInput, gender: 'beti' }, first);
  assert.equal(second.rivalLabel, 'Sharma Ji Ki Beti');
  assert.equal(second.rows.length, 4);
});
