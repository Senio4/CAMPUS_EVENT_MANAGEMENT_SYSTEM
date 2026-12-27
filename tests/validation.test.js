const { trimString, isEmail, isStrongPassword, checkEligibility } = require('../utils/helpers');

describe('trimString', () => {
  it('trims surrounding whitespace', () => {
    expect(trimString('  Tech Summit  ')).toBe('Tech Summit');
  });

  it('handles missing/null input without throwing', () => {
    expect(trimString(null)).toBe('');
    expect(trimString(undefined)).toBe('');
  });
});

describe('isEmail', () => {
  it('accepts a valid email', () => {
    expect(isEmail('student@campus.test')).toBe(true);
  });

  it('rejects an invalid email', () => {
    expect(isEmail('not-an-email')).toBe(false);
  });

  it('rejects empty and whitespace-only strings', () => {
    expect(isEmail('')).toBe(false);
    expect(isEmail('   ')).toBe(false);
  });
});

describe('isStrongPassword', () => {
  it.each([
    ['7 characters (below minimum)', false, 'Abc1234'],
    ['8 characters (exact minimum)', true, 'Abc12345'],
    ['letters only (no number)', false, 'Abcdefgh'],
    ['numbers only (no letter)', false, '12345678'],
    ['empty string', false, ''],
    ['special characters included', true, 'Peña123!'],
  ])('password of %s -> valid: %s', (label, expected, pw) => {
    expect(isStrongPassword(pw)).toBe(expected);
  });
});

describe('checkEligibility', () => {
  it('allows any student when eligible_colleges is empty', () => {
    expect(checkEligibility({ eligible_colleges: '' }, { role: 'student', college: 'CCS' }).ok).toBe(true);
  });

  it('rejects a student from an ineligible college', () => {
    const r = checkEligibility({ eligible_colleges: 'CHS' }, { role: 'student', college: 'CCS' });
    expect(r.ok).toBe(false);
  });

  it('always allows an admin regardless of college', () => {
    expect(checkEligibility({ eligible_colleges: 'CHS' }, { role: 'admin', college: null }).ok).toBe(true);
  });
});