const request = require('supertest');
const app = require('../app');
const db = require('../config/db');
const { csrfFrom, loginAs } = require('./helpers/session');

afterAll(() => {
  return db.pool.end();
});

describe('public and anonymous routes', () => {
  it('GET /health reports ok (happy-path GET)', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });

  it('redirects an anonymous user away from /organizer/events', async () => {
    const res = await request(app).get('/organizer/events');
    expect([302, 303]).toContain(res.status);
    expect(res.headers.location).toBe('/login');
  });
});

describe('organizer event routes and CSRF', () => {
  let organizer;
  beforeAll(async () => {
    organizer = await loginAs('organizer@campus.test', 'Organizer123!');
  });

  it('refuses a POST without a CSRF token with 403', async () => {
    const res = await organizer.post('/organizer/events').type('form').send({
      title: 'No CSRF Event',
      description: 'This request has no CSRF token.',
    });
    expect(res.status).toBe(403);
  });

  it('rejects an invalid event POST (title too short)', async () => {
    const _csrf = await csrfFrom(organizer, '/organizer/events/new');
    const res = await organizer.post('/organizer/events').type('form').send({
      _csrf,
      title: 'ab',
      description: 'Short',
      venue_key: 'gym',
      starts_at: '2026-12-30T09:00',
      ends_at: '2026-12-30T11:00',
      capacity: '50',
      audience: 'all',
    });
    expect(res.text).toContain('Title is too short.');
  });

  it('redirects after a valid event POST', async () => {
    const _csrf = await csrfFrom(organizer, '/organizer/events/new');
    const res = await organizer.post('/organizer/events').type('form').send({
      _csrf,
      title: 'Automated Test Summit',
      description: 'Created by automated route test suite.',
      venue_key: 'gym',
      starts_at: '2026-12-30T09:00',
      ends_at: '2026-12-30T11:00',
      capacity: '50',
      audience: 'all',
    });
    expect([302, 303]).toContain(res.status);
    expect(res.headers.location).toMatch(/^\/organizer\/events\/\d+$/);
  });
});

describe('ownership and roles', () => {
  it('student cannot access organizer dashboard (role refusal 403)', async () => {
    const student = await loginAs('student@campus.test', 'Student123!');
    const res = await student.get('/organizer/events');
    expect(res.status).toBe(403);
  });

  it('student cannot access admin panel (role refusal 403)', async () => {
    const student = await loginAs('student@campus.test', 'Student123!');
    const res = await student.get('/admin');
    expect(res.status).toBe(403);
  });

  it('organizer can access their own seeded event 1', async () => {
    const organizer = await loginAs('organizer@campus.test', 'Organizer123!');
    const res = await organizer.get('/organizer/events/1');
    expect(res.status).toBe(200);
    expect(res.text).toContain('Orientation Day');
  });

  it('student cannot edit another user event (cross-account access)', async () => {
    const student = await loginAs('student@campus.test', 'Student123!');
    const res = await student.get('/organizer/events/1');
    expect(res.status).toBe(403);
  });
});
describe('Public pages', () => {
  it('registration form has every field the server requires', async () => {
    const res = await request(app).get('/register');
    for (const name of ['first_name', 'last_name', 'student_id', 'email', 'password', 'confirm', 'college', 'program', 'year_level', 'section']) {
      expect(res.text).toContain(`name="${name}"`);
    }
  });

  it('login page shows no demo passwords', async () => {
    const res = await request(app).get('/login');
    expect(res.text).not.toContain('data-pass');
  });
});

describe('bad input is refused with a message, not a server error', () => {
  const base = {
    title: 'Input check', description: 'Invented description for a test.', venue_key: 'gym',
    starts_at: '2027-01-05T09:00', ends_at: '2027-01-05T11:00', capacity: '10', audience: 'all',
  };

  it.each([
    ['a title that is too long', { title: 'x'.repeat(300) }, 'Title is too long'],
    ['text instead of dates', { starts_at: 'abc', ends_at: 'abc' }, 'Enter a real date and time.'],
    ['an unknown status', { status: 'zzz' }, 'Invalid status.'],
  ])('rejects %s', async (_label, change, message) => {
    const organizer = await loginAs('organizer@campus.test', 'Organizer123!', 'organizer');
    const _csrf = await csrfFrom(organizer, '/organizer/events/new');
    const res = await organizer.post('/organizer/events').type('form').send({ _csrf, ...base, ...change });
    expect(res.status).toBe(200);
    expect(res.text).toContain(message);
  });
});
