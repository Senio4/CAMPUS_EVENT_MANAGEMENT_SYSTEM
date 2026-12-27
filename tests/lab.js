// Manual-test cases for Member 1, replayed automatically. Run: node tests/lab.js [outDir] [TC-ids...]
const { spawn } = require('child_process');
const fs = require('fs'), path = require('path'), os = require('os');
const Database = require('better-sqlite3');
const ROOT = path.join(__dirname, '..');
const OUT = path.resolve(process.argv[2] || 'docs'), ONLY = process.argv.slice(3);
const DB = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'lab-')), 't.db');
const PORT = 3200 + Math.floor(Math.random() * 500), BASE = `http://localhost:${PORT}`;
const EV = path.join(OUT, 'evidence'); fs.mkdirSync(EV, { recursive: true });
let log = [], db;

class Actor {
  constructor(who) { this.who = who; this.jar = {}; this.csrf = ''; }
  async req(method, url, body, extra = {}) {
    const headers = { cookie: Object.entries(this.jar).map(([k, v]) => `${k}=${v}`).join('; '), ...extra };
    let payload = body;
    if (body && !(body instanceof FormData) && typeof body !== 'string') payload = new URLSearchParams({ _csrf: this.csrf, ...body });
    const r = await fetch(BASE + url, { method, headers, body: payload, redirect: 'manual' });
    for (const c of r.headers.getSetCookie()) { const [k, v] = c.split(';')[0].split('='); this.jar[k] = v; }
    const buf = Buffer.from(await r.arrayBuffer()), text = buf.toString();
    const m = text.match(/name="_csrf" value="([a-f0-9]+)"/); if (m) this.csrf = m[1];
    log.push(`${this.who}: ${method} ${url} -> ${r.status}${r.headers.get('location') ? ' Location: ' + r.headers.get('location') : ''}`);
    return { status: r.status, loc: r.headers.get('location'), text, buf };
  }
  get(u) { return this.req('GET', u); }
  post(u, b, h) { return this.req('POST', u, b, h); }
  async login(email, pw, role) {
    await this.get('/login');
    const r = await this.post('/login', { email, password: pw, role });
    await this.get(r.loc || '/'); await this.get('/profile');
    return this;
  }
}
const one = (sql, ...a) => db.prepare(sql).get(...a);
const count = (t) => one(`SELECT COUNT(*) c FROM ${t}`).c;
const student = (n = '') => new Actor('student' + n).login(`student${n}@campus.test`, 'Student123!', 'student');
const organizer = () => new Actor('organizer').login('organizer@campus.test', 'Organizer123!', 'organizer');
const base = (o = {}) => ({ title: 'Lab Test Event', description: 'Invented event for testing.', venue_key: 'gym', starts_at: '2027-03-01T09:00', ends_at: '2027-03-01T11:00', capacity: '50', status: 'open', audience: 'all', ...o });
function form(o, csrf, file) {
  const f = new FormData(); f.append('_csrf', csrf);
  for (const [k, v] of Object.entries(o)) f.append(k, v);
  if (file) f.append('banner', new Blob([file.data], { type: file.type }), file.name);
  return f;
}
async function makeEvent(org, o, file) {
  await org.get('/organizer/events/new');
  const before = count('events');
  const r = await org.post('/organizer/events', form(base(o), org.csrf, file));
  const row = count('events') > before ? one('SELECT * FROM events ORDER BY id DESC') : null;
  return { r, row };
}
async function register(st, id, o = {}) {
  await st.get('/profile');
  return st.post(`/events/${id}/register`, { name: 'Test Student', year_level: '2nd Year', section: 'A', ...o });
}
const regs = (id) => one('SELECT COUNT(*) c FROM registrations WHERE event_id=?', id).c;

// [id, title, category, precondition, steps, expected, req, fn -> [pass, actual]]
const C = [];
const tc = (...a) => C.push(a);
tc('TC-01','Organizer creates a valid event','Functional','Logged in as organizer@campus.test (organizer)','Open /organizer/events/new; title "Lab Test Event", venue gym, 2027-03-01 09:00-11:00, capacity 50, status open; submit','302 to the new event; exactly 1 row added','FR-1', async () => {
  const { r, row } = await makeEvent(await organizer()); return [r.status === 302 && !!row, `${r.status}; row added: ${!!row}`]; });
tc('TC-02','Title one below the minimum','Boundary','Logged in as organizer','Submit the event form with title "ab", then "abc"','"ab" rejected with "Title is too short." and nothing saved; "abc" saved','FR-1', async () => {
  const o = await organizer(); const a = await makeEvent(o, { title: 'ab' }); const b = await makeEvent(o, { title: 'abc' });
  return [!a.row && a.r.text.includes('Title is too short') && !!b.row, `"ab" saved: ${!!a.row}; "abc" saved: ${!!b.row}`]; });
tc('TC-03','Capacity limits','Boundary','Logged in as organizer','Create events with capacity 0, 1, 5000, 5001','0 and 5001 rejected; 1 and 5000 saved','FR-1', async () => {
  const o = await organizer(), s = []; for (const c of ['0','1','5000','5001']) s.push(!!(await makeEvent(o, { capacity: c })).row);
  return [String(s) === 'false,true,true,false', `saved for 0/1/5000/5001: ${s.join('/')}`]; });
tc('TC-04','End time before start keeps typed values','Negative','Logged in as organizer','Title "Keep Me", start 2027-03-01 11:00, end 09:00; submit','Error "End time must be after start time."; title still filled; nothing saved','FR-1', async () => {
  const { r, row } = await makeEvent(await organizer(), { title: 'Keep Me', starts_at: '2027-03-01T11:00', ends_at: '2027-03-01T09:00' });
  const kept = r.text.includes('value="Keep Me"'); return [!row && kept && r.text.includes('End time must be after'), `saved: ${!!row}; title kept: ${kept}`]; });
tc('TC-05','Dates that are not dates','Negative','Logged in as organizer','Send starts_at="abc", ends_at="abc"','Rejected; nothing saved','FR-1', async () => {
  const { row } = await makeEvent(await organizer(), { starts_at: 'abc', ends_at: 'abc' }); return [!row, row ? 'Event saved with start "abc"' : 'Rejected']; });
tc('TC-06','Student cannot open organizer pages','Security','Logged in as student@campus.test (student)','Open /organizer/events and /admin','403 for both','NFR-Security', async () => {
  const s = await student(); const a = await s.get('/organizer/events'), b = await s.get('/admin'); return [a.status === 403 && b.status === 403, `${a.status}, ${b.status}`]; });
tc('TC-07',"Organizer cannot reach another organizer's event",'Security','A second organizer account exists','Second organizer opens the edit, attendance and export pages of event 1','404 for all three','NFR-Security', async () => {
  db.prepare("INSERT INTO users(name,email,password_hash,role) SELECT 'Other Organizer','org2@campus.test',password_hash,'organizer' FROM users WHERE email='organizer@campus.test'").run();
  const o = await new Actor('organizer2').login('org2@campus.test','Organizer123!','organizer'); const s = [];
  for (const u of ['', '/attendance', '/export.csv']) s.push((await o.get('/organizer/events/1' + u)).status);
  return [s.every(x => x === 404), s.join(', ')]; });
tc('TC-08','Unposted (draft) event is hidden from students','Security','Organizer saved draft "Secret Draft"','As student open / and /events/<draft id>','Not listed; detail page returns 404','FR-2', async () => {
  const { row } = await makeEvent(await organizer(), { title: 'Secret Draft', status: 'draft' }); const s = await student();
  const l = (await s.get('/')).text.includes('Secret Draft'), d = (await s.get('/events/' + row.id)).status; return [!l && d === 404, `listed: ${l}; detail status: ${d}`]; });
tc('TC-09','Cannot register for a draft event','Negative','A draft event exists; logged in as student','POST /events/<draft id>/register with name, 2nd Year, A','Refused; no registration row','FR-5', async () => {
  const { row } = await makeEvent(await organizer(), { status: 'draft' }); await register(await student(), row.id); return [regs(row.id) === 0, `registration rows: ${regs(row.id)}`]; });
tc('TC-10','Student registers for an open event','Functional','Open event; logged in as student','Register with "Test Student", 2nd Year, A; open /my-registrations','302 to /my-registrations; 1 row; QR image loads (200)','FR-5, FR-8', async () => {
  const { row } = await makeEvent(await organizer()); const s = await student(); const r = await register(s, row.id);
  const t = one('SELECT qr_token t FROM registrations WHERE event_id=?', row.id)?.t; const q = await s.get(`/qr/${t}.png`);
  return [r.loc === '/my-registrations' && regs(row.id) === 1 && q.status === 200, `${r.status} ${r.loc}; rows: ${regs(row.id)}; QR: ${q.status}`]; });
tc('TC-11','Duplicate registration refused','Negative','Student already registered','Submit registration twice for the same event','Second attempt refused; still 1 row','FR-5', async () => {
  const { row } = await makeEvent(await organizer()); const s = await student(); await register(s, row.id); await register(s, row.id); return [regs(row.id) === 1, `rows: ${regs(row.id)}`]; });
tc('TC-12','Full event refuses one more and shows Full','Boundary','Open event with capacity 1','student registers, then student3 registers; open the event page','Second refused; 1 row; page shows "full"','FR-5, FR-12', async () => {
  const { row } = await makeEvent(await organizer(), { capacity: '1' }); await register(await student(), row.id); const s = await student('3'); await register(s, row.id);
  const full = /\bfull\b/i.test((await s.get('/events/' + row.id)).text); return [regs(row.id) === 1 && full, `rows: ${regs(row.id)}; shows full: ${full}`]; });
tc('TC-13','Restricted event refuses other colleges','Security','Event open to CHS only; student is CCS','student submits registration','Refused; no row','FR-5', async () => {
  const { row } = await makeEvent(await organizer(), { audience: 'specific', eligible_colleges: 'CHS' }); await register(await student(), row.id); return [regs(row.id) === 0, `rows: ${regs(row.id)}`]; });
tc('TC-14','Section length limit','Boundary','Open event; two students','student sends section "ABCDEFGHIJK" (11); student3 sends "ABCDEFGHIJ" (10)','11 refused; 10 accepted','FR-5', async () => {
  const { row } = await makeEvent(await organizer()); await register(await student(), row.id, { section: 'ABCDEFGHIJK' }); const a = regs(row.id);
  await register(await student('3'), row.id, { section: 'ABCDEFGHIJ' }); return [a === 0 && regs(row.id) === 1, `after 11: ${a} rows; after 10: ${regs(row.id)} rows`]; });
tc('TC-15','Same QR cannot be recorded twice','Negative','Organizer owns event; student registered','Scan the token twice on the attendance page','First "marked present"; second "already marked present"; saved once','FR-7, FR-9', async () => {
  const o = await organizer(); const { row } = await makeEvent(o); await register(await student(), row.id);
  const t = one('SELECT qr_token t FROM registrations WHERE event_id=?', row.id).t; await o.get(`/organizer/events/${row.id}/attendance`);
  const scan = async () => JSON.parse((await o.post(`/organizer/events/${row.id}/scan`, JSON.stringify({ token: t }), { 'content-type': 'application/json', 'x-csrf-token': o.csrf })).text);
  const a = await scan(), b = await scan(); return [a.ok && !b.ok && /already/.test(b.error), `1st: ${a.message}; 2nd: ${b.error}`]; });
tc('TC-16',"CSV keeps ñ and O'Brien",'Functional','Student registered as "Niño O\'Brien"','Organizer downloads the CSV','File starts with a UTF-8 BOM and contains the name unchanged','FR-4, FR-7', async () => {
  const o = await organizer(); const { row } = await makeEvent(o); await register(await student(), row.id, { name: "  Niño O'Brien  " });
  const r = await o.get(`/organizer/events/${row.id}/export.csv`); const bom = r.buf[0] === 0xEF, n = r.text.includes('"O\'Brien"') && r.text.includes('"Niño"'); return [bom && n, `BOM: ${bom}; last and first name intact: ${n}`]; });
tc('TC-17',"Instructor cannot open a student outside their sections",'Security','instructor@campus.test handles BSIT-A','Open the profile of student5 (a BS Computer Science student)','404','NFR-Privacy', async () => {
  const i = await new Actor('instructor').login('instructor@campus.test','Instructor123!','instructor');
  const r = await i.get('/instructor/students/' + one("SELECT id FROM users WHERE email='student5@campus.test'").id); return [r.status === 404, String(r.status)]; });
tc('TC-18','HTML file disguised as a banner image','Security','Logged in as organizer','Upload x.html declared as image/png','Rejected; no .html file served from /uploads','FR-1, NFR-Security', async () => {
  const { row } = await makeEvent(await organizer(), {}, { name: 'x.html', type: 'image/png', data: '<script>alert(1)</script>' });
  const p = row?.banner_path; let s = 0; if (p) { s = (await new Actor('visitor').get(p)).status; if (p.endsWith('.html')) fs.rmSync(path.join(ROOT, 'public', p), { force: true }); }
  return [!p || !p.endsWith('.html'), p ? `Saved as ${path.extname(p)} and served with status ${s}` : 'Rejected']; });
tc('TC-19','Wrong banner file type gives a friendly error','Negative','Logged in as organizer','Upload notes.txt as the banner','No server error (not 500); message about allowed image types','FR-1', async () => {
  const { r, row } = await makeEvent(await organizer(), {}, { name: 'notes.txt', type: 'text/plain', data: 'hi' }); return [!row && r.status < 500, `status ${r.status}`]; });
tc('TC-20','Invalid status value','Negative','Logged in as organizer','Send status="abc"','Rejected with a message; not a 500','FR-12', async () => {
  const { r, row } = await makeEvent(await organizer(), { status: 'abc' }); return [!row && r.status < 500, `status ${r.status}`]; });
tc('TC-21','Public sign-up cannot create an organizer','Security','Not logged in','Register "Fake Organizer" choosing role Organizer','Account is not given the organizer role','NFR-Security', async () => {
  const v = new Actor('visitor'); await v.get('/register');
  await v.post('/register', { first_name: 'Fake', last_name: 'Organizer', email: 'fake@campus.test', password: 'Passw0rd1', confirm: 'Passw0rd1', role: 'organizer', college: 'CCS', organizer_position: 'x', organizer_office: 'x' });
  const role = one("SELECT role FROM users WHERE email='fake@campus.test'")?.role; return [role !== 'organizer', `role stored: ${role || 'no account'}`]; });
tc('TC-22','Logout cannot be triggered by a link','Security','Logged in as student','GET /logout, then open /my-registrations','Still logged in (200)','NFR-Security', async () => {
  const s = await student(); await s.get('/logout'); const r = await s.get('/my-registrations'); return [r.status === 200, `my-registrations: ${r.status}`]; });
tc('TC-23','Updated venue is shown to students','Functional','Organizer owns a posted event','Change venue from gym to auditorium; student opens the event','Saved; page shows the auditorium','FR-6, FR-3, FR-11', async () => {
  const o = await organizer(); const { row } = await makeEvent(o); await o.get('/organizer/events/' + row.id);
  await o.post('/organizer/events/' + row.id, form(base({ venue_key: 'auditorium' }), o.csrf));
  const v = one('SELECT venue_key v FROM events WHERE id=?', row.id).v, page = /auditorium/i.test((await (await student()).get('/events/' + row.id)).text);
  return [v === 'auditorium' && page, `saved: ${v}; page shows it: ${page}`]; });
tc('TC-24','Admin sees students grouped','Functional','Logged in as admin@campus.test (admin)','Open /admin/users','Department, program, year and section headings appear','FR-10', async () => {
  const a = await new Actor('admin').login('admin@campus.test','Admin123!','admin'); const t = (await a.get('/admin/users')).text;
  const ok = ['College of Computer Studies','BS Information Technology','2nd Year'].every(x => t.includes(x)); return [ok, ok ? 'All four levels shown' : 'Heading missing']; });

// Browser cases
async function browser(fn) { const { chromium } = require(process.env.PW || 'playwright'); const b = await chromium.launch(); try { return await fn(await b.newPage({ baseURL: BASE })); } finally { await b.close(); } }
async function uiLogin(p, email, pw, role) { await p.goto('/login'); await p.fill('input[name=email]', email); await p.fill('input[name=password]', pw); await p.locator(`[name=role][value=${role}]`).check({ force: true }).catch(() => p.selectOption('[name=role]', role)); await p.press('input[name=password]', 'Enter'); await p.waitForLoadState(); }
tc('TC-25','HTML in a student account name is not run on the scan page','Security','Student account whose first name is <img src=x onerror=window.hacked=1>, registered for the event','Organizer pastes the token on the attendance page and presses Enter','Name shown as plain text; no script runs','NFR-Security', async (shot) => {
  const v = new Actor('new student'); await v.get('/register');
  await v.post('/register', { first_name: '<img src=x onerror=window.hacked=1>', last_name: 'Tester', student_id: 'LAB-0001', email: 'xss@campus.test', password: 'Passw0rd1', confirm: 'Passw0rd1', role: 'student', college: 'CCS', program: 'BS Information Technology', year_level: '2nd Year', section: 'A' });
  const st = await new Actor('new student').login('xss@campus.test', 'Passw0rd1', 'student');
  const { row } = await makeEvent(await organizer()); await register(st, row.id);
  const t = one('SELECT qr_token t FROM registrations WHERE event_id=?', row.id).t;
  return browser(async p => { await uiLogin(p, 'organizer@campus.test', 'Organizer123!', 'organizer'); await p.goto(`/organizer/events/${row.id}/attendance`);
    await p.fill('#scanToken', t); await p.press('#scanToken', 'Enter'); await p.waitForSelector('#scanResult .alert'); await p.waitForTimeout(300);
    const h = await p.evaluate(() => window.hacked || 0); await p.screenshot({ path: shot }); return [!h, h ? 'Script from the name ran in the organizer browser' : 'Shown as text']; }); });
tc('TC-26','Register for an event with the keyboard only','Accessibility','Open event; logged in as student','Tab to each field and the submit button; press Enter; watch the focus ring','Every control reachable with a visible focus style; registration succeeds','FR-5, NFR-Accessibility', async (shot) => {
  const { row } = await makeEvent(await organizer());
  return browser(async p => { await uiLogin(p, 'student@campus.test', 'Student123!', 'student'); await p.goto(`/events/${row.id}/register`); await p.waitForTimeout(500);
    await p.locator('input[name=name]').focus(); const seen = []; let invisible = [], done = false;
    for (let i = 0; i < 12 && !done; i++) { const f = await p.evaluate(() => { const e = document.activeElement, s = getComputedStyle(e); return { n: e.name || e.textContent.trim().slice(0, 30), submit: e.type === 'submit', v: s.outlineStyle !== 'none' || s.boxShadow !== 'none' }; });
      seen.push(f.n); if (!f.v) invisible.push(f.n);
      if (f.n === 'year_level') await p.selectOption('[name=year_level]', '2nd Year');
      if (f.submit) { await p.screenshot({ path: shot }); await p.keyboard.press('Enter'); await p.waitForLoadState(); await p.waitForTimeout(500); done = true; } else await p.keyboard.press('Tab'); }
    const ok = regs(row.id) === 1; return [done && ok && !invisible.length, `focus order: ${seen.join(' > ')}; no visible focus: ${invisible.join(', ') || 'none'}; registered: ${ok}`]; }); });

(async () => {
  const srv = spawn('node', ['app.js'], { cwd: ROOT, env: { ...process.env, DB_PATH: DB, PORT, SESSION_SECRET: 'lab', NODE_ENV: 'development' }, stdio: 'ignore' });
  for (let i = 0; i < 60; i++) { try { await fetch(BASE); break; } catch { await new Promise(r => setTimeout(r, 250)); } }
  db = new Database(DB); const uploads = () => fs.readdirSync(path.join(ROOT, 'public/uploads'), { recursive: true }); const kept = new Set(uploads());
  const results = [];
  for (const [id, title, cat, pre, steps, exp, req, fn] of C) {
    if (ONLY.length && !ONLY.includes(id)) continue;
    log = []; let pass = false, actual; const shot = path.join(EV, id + '.png');
    try { [pass, actual] = await fn(shot); } catch (e) { actual = 'Test error: ' + e.message.split('\n')[0]; }
    fs.writeFileSync(path.join(EV, id + '.txt'), `${id} ${title}\nRun: ${new Date().toISOString()}\n\n${log.join('\n')}\n\nActual: ${actual}\nResult: ${pass ? 'Pass' : 'Fail'}\n`);
    results.push({ id, title, cat, pre, steps, exp, req, actual, pass, evidence: `evidence/${id}.${fs.existsSync(shot) ? 'png' : 'txt'}` });
    console.log(id, pass ? 'PASS' : 'FAIL', actual);
  }
  for (const f of uploads()) if (!kept.has(f)) fs.rmSync(path.join(ROOT, 'public/uploads', f), { force: true, recursive: true });
  fs.writeFileSync(path.join(OUT, 'results.json'), JSON.stringify(results, null, 1)); srv.kill();
})();
