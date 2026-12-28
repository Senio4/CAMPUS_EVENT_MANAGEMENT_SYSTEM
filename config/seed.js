const bcrypt = require('bcryptjs');
const crypto = require('crypto');
require('dotenv').config();
const db = require('./db');

async function seed() {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('Refusing to seed demo accounts in production.');
  }
  const row = await db.get('SELECT COUNT(*) AS c FROM users');
  if (row.c > 0) return;

  console.log('Seeding demo data...');

  const insertUserSql = `
    INSERT INTO users (
      name, last_name, student_id, email, password_hash, role,
      college, program, department, year_level, section,
      organizer_position, organizer_office
    )
    VALUES (
      :name, :last_name, :student_id, :email, :password_hash, :role,
      :college, :program, :department, :year_level, :section,
      :organizer_position, :organizer_office
    )
  `;

  const users = [
    { name: 'System Admin', email: 'admin@campus.test', pw: 'Admin123!',
      role: 'admin', college: null, program: null, department: null,
      year_level: null, section: null, organizer_position: null, organizer_office: null },

    { name: 'Event Organizer', email: 'organizer@campus.test', pw: 'Organizer123!',
      role: 'organizer', college: 'CCS', program: null,
      department: 'College of Computer Studies',
      year_level: null, section: null,
      organizer_position: 'Events Officer', organizer_office: 'SASO' },

    { name: 'Prof. Maria Reyes', email: 'instructor@campus.test', pw: 'Instructor123!',
      role: 'instructor', college: 'CCS', program: 'BS Information Technology',
      department: 'College of Computer Studies',
      year_level: null, section: 'BSIT-A',
      organizer_position: null, organizer_office: null },

    { name: 'Prof. Carlos Mendoza', email: 'instructor2@campus.test', pw: 'Instructor123!',
      role: 'instructor', college: 'CCS', program: 'BS Computer Science',
      department: 'College of Computer Studies',
      year_level: null, section: 'BSCS-A,BSCS-B',
      organizer_position: null, organizer_office: null },

    { name: 'Prof. Anna Lim', email: 'instructor3@campus.test', pw: 'Instructor123!',
      role: 'instructor', college: 'CHS', program: 'BS Nursing',
      department: 'College of Health Sciences',
      year_level: null, section: 'BSN-A',
      organizer_position: null, organizer_office: null },

    { name: 'Juan Dela Cruz', email: 'student@campus.test', pw: 'Student123!',
      role: 'student', college: 'CCS', program: 'BS Information Technology',
      department: 'College of Computer Studies',
      year_level: '2nd Year', section: 'A',
      organizer_position: null, organizer_office: null },
    { name: 'Pedro Penduko', email: 'student3@campus.test', pw: 'Student123!',
      role: 'student', college: 'CCS', program: 'BS Information Technology',
      department: 'College of Computer Studies',
      year_level: '2nd Year', section: 'A',
      organizer_position: null, organizer_office: null },
    { name: 'Maria Santos', email: 'student2@campus.test', pw: 'Student123!',
      role: 'student', college: 'CCS', program: 'BS Information Technology',
      department: 'College of Computer Studies',
      year_level: '3rd Year', section: 'A',
      organizer_position: null, organizer_office: null },
    { name: 'Ana Lopez', email: 'student4@campus.test', pw: 'Student123!',
      role: 'student', college: 'CCS', program: 'BS Information Technology',
      department: 'College of Computer Studies',
      year_level: '3rd Year', section: 'A',
      organizer_position: null, organizer_office: null },

    { name: 'Jose Rizal', email: 'student5@campus.test', pw: 'Student123!',
      role: 'student', college: 'CCS', program: 'BS Computer Science',
      department: 'College of Computer Studies',
      year_level: '1st Year', section: 'A',
      organizer_position: null, organizer_office: null },
    { name: 'Andres Bonifacio', email: 'student6@campus.test', pw: 'Student123!',
      role: 'student', college: 'CCS', program: 'BS Computer Science',
      department: 'College of Computer Studies',
      year_level: '1st Year', section: 'B',
      organizer_position: null, organizer_office: null },
    { name: 'Gabriela Silang', email: 'student7@campus.test', pw: 'Student123!',
      role: 'student', college: 'CCS', program: 'BS Computer Science',
      department: 'College of Computer Studies',
      year_level: '2nd Year', section: 'A',
      organizer_position: null, organizer_office: null },

    { name: 'Emilio Aguinaldo', email: 'student8@campus.test', pw: 'Student123!',
      role: 'student', college: 'CCS', program: 'BS Information Systems',
      department: 'College of Computer Studies',
      year_level: '3rd Year', section: 'A',
      organizer_position: null, organizer_office: null },

    { name: 'Nurse Rizal', email: 'student9@campus.test', pw: 'Student123!',
      role: 'student', college: 'CHS', program: 'BS Nursing',
      department: 'College of Health Sciences',
      year_level: '3rd Year', section: 'A',
      organizer_position: null, organizer_office: null },
    { name: 'Nurse Sisa', email: 'student10@campus.test', pw: 'Student123!',
      role: 'student', college: 'CHS', program: 'BS Nursing',
      department: 'College of Health Sciences',
      year_level: '3rd Year', section: 'A',
      organizer_position: null, organizer_office: null },
    { name: 'Nurse Basilio', email: 'student11@campus.test', pw: 'Student123!',
      role: 'student', college: 'CHS', program: 'BS Nursing',
      department: 'College of Health Sciences',
      year_level: '4th Year', section: 'A',
      organizer_position: null, organizer_office: null },
  ];

  const ids = {};
  const special = { 'Juan Dela Cruz': 'Dela Cruz' };   // last names with more than one word
  let studentNo = 0;
  for (const u of users) {
    const hash = bcrypt.hashSync(u.pw, 10);
    const info = await db.run(insertUserSql, {
      name: u.name,
      last_name: special[u.name] || u.name.split(' ').pop(),
      student_id: u.role === 'student' ? '2024-' + String(++studentNo).padStart(5, '0') : null,
      email: u.email, password_hash: hash,
      role: u.role, college: u.college, program: u.program,
      department: u.department, year_level: u.year_level, section: u.section,
      organizer_position: u.organizer_position, organizer_office: u.organizer_office,
    });
    ids[u.email] = info.insertId;
  }

  const insertEventSql = `
    INSERT INTO events (title, description, banner_path, venue_key, venue_detail, starts_at, ends_at, capacity, status, organizer_id)
    VALUES (:title, :description, :banner_path, :venue_key, :venue_detail, :starts_at, :ends_at, :capacity, :status, :organizer_id)
  `;

  const now = Date.now();
  const iso = (ms) => new Date(ms).toISOString().slice(0, 16).replace('T', ' ');

  const events = [
    { title: 'Orientation Day (Live Demo)', description: 'Welcome event for new students.',
      banner_path: null, venue_key: 'auditorium', venue_detail: 'Main entrance',
      starts_at: iso(now - 30 * 60 * 1000), ends_at: iso(now + 3 * 60 * 60 * 1000),
      capacity: 200, status: 'ongoing', organizer_id: ids['organizer@campus.test'] },
    { title: 'CCS Tech Summit 2026', description: 'A day of talks, workshops, and a hackathon.',
      banner_path: null, venue_key: 'ccs-building', venue_detail: 'Main hall',
      starts_at: iso(now + 2 * 24 * 60 * 60 * 1000), ends_at: iso(now + 2 * 24 * 60 * 60 * 1000 + 6 * 60 * 60 * 1000),
      capacity: 150, status: 'open', organizer_id: ids['organizer@campus.test'] },
    { title: 'Nursing Skills Demo', description: 'Live demonstration of basic nursing skills.',
      banner_path: null, venue_key: 'acad-6', venue_detail: 'Skills Lab, 2nd floor',
      starts_at: iso(now + 3 * 24 * 60 * 60 * 1000), ends_at: iso(now + 3 * 24 * 60 * 60 * 1000 + 4 * 60 * 60 * 1000),
      capacity: 60, status: 'open', organizer_id: ids['organizer@campus.test'] },
  ];

  const eventIds = [];
  for (const e of events) {
    const info = await db.run(insertEventSql, e);
    eventIds.push(info.insertId);
  }

  const insertRegSql = `
    INSERT IGNORE INTO registrations (event_id, user_id, qr_token, present, present_at)
    VALUES (?, ?, ?, ?, ?)
  `;

  const nowIso = new Date().toISOString().slice(0, 19).replace('T', ' ');

  const registrations = [
    { email: 'student@campus.test',  eventIdx: 0, present: 1 },
    { email: 'student3@campus.test', eventIdx: 0, present: 1 },
    { email: 'student2@campus.test', eventIdx: 0, present: 1 },
    { email: 'student4@campus.test', eventIdx: 0, present: 0 },
    { email: 'student5@campus.test', eventIdx: 0, present: 1 },
    { email: 'student6@campus.test', eventIdx: 0, present: 0 },
    { email: 'student7@campus.test', eventIdx: 0, present: 1 },
    { email: 'student@campus.test',  eventIdx: 1, present: 0 },
    { email: 'student2@campus.test', eventIdx: 1, present: 0 },
    { email: 'student5@campus.test', eventIdx: 1, present: 0 },
    { email: 'student9@campus.test',  eventIdx: 2, present: 1 },
    { email: 'student10@campus.test', eventIdx: 2, present: 0 },
    { email: 'student11@campus.test', eventIdx: 2, present: 1 },
  ];

  for (const r of registrations) {
    await db.run(insertRegSql, [
      eventIds[r.eventIdx],
      ids[r.email],
      crypto.randomBytes(16).toString('hex'),
      r.present,
      r.present ? nowIso : null
    ]);
  }

  console.log('Seed complete. Demo logins:');
  console.log('  admin@campus.test        / Admin123!');
  console.log('  organizer@campus.test    / Organizer123!');
  console.log('  instructor@campus.test   / Instructor123!   (BSIT-A)');
  console.log('  instructor2@campus.test  / Instructor123!   (BSCS-A, BSCS-B)');
  console.log('  instructor3@campus.test  / Instructor123!   (BSN-A)');
  console.log('  student@campus.test      / Student123!');
}

module.exports = seed;

// Run directly with: npm run seed
if (require.main === module) {
  require('dotenv').config();
  const conn = require('./db');
  seed()
    .catch((e) => { console.error(e.message); process.exitCode = 1; })
    .finally(() => conn.pool.end());
}