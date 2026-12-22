const db = require('../config/db');
const { displayName, compareByName } = require('../utils/helpers');

function findByEmail(email) {
  return db.prepare('SELECT * FROM users WHERE email = ?').get(email);
}

function findByStudentId(studentId) {
  return db.prepare('SELECT * FROM users WHERE student_id = ?').get(studentId);
}

function findById(id) {
  return db.prepare(`
    SELECT id, name, last_name, student_id, email, role, college, program, department, year_level, section,
           organizer_position, organizer_office, avatar_path
    FROM users WHERE id = ?
  `).get(id);
}

function findDetailById(id) {
  return db.prepare(`
    SELECT id, name, last_name, student_id, email, role, college, program, department, year_level, section,
           organizer_position, organizer_office, avatar_path, created_at
    FROM users WHERE id = ?
  `).get(id);
}

function setAvatar(id, avatarPath) {
  return db.prepare('UPDATE users SET avatar_path = ? WHERE id = ?').run(avatarPath || null, id);
}

function create({
  name, last_name, student_id, email, password_hash, role,
  college, program, department, year_level, section,
  organizer_position, organizer_office,
}) {
  const info = db.prepare(`
    INSERT INTO users (
      name, last_name, student_id, email, password_hash, role,
      college, program, department, year_level, section,
      organizer_position, organizer_office
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    name, last_name || null, student_id || null, email, password_hash, role,
    college || null, program || null, department || null,
    year_level || null, section || null,
    organizer_position || null, organizer_office || null
  );
  return info.lastInsertRowid;
}

function listStudentsGrouped() {
  const rows = db.prepare(`
    SELECT id, name, last_name, student_id, email, college, program, department, year_level, section, avatar_path
    FROM users WHERE role = 'student'
  `).all().map(r => ({ ...r, display_name: displayName(r) }));
  const cmp = (x, y) => String(x || '').localeCompare(String(y || ''));
  rows.sort((a, b) => cmp(a.department, b.department) || cmp(a.program, b.program) ||
    cmp(a.year_level, b.year_level) || cmp(a.section, b.section) || compareByName(a, b));

  const groups = {};
  for (const r of rows) {
    const dep = r.department || 'Unassigned Department';
    const prog = r.program || 'Unassigned Program';
    const yr = r.year_level || 'Unassigned Year';
    const sec = r.section || 'Unassigned Section';
    groups[dep] ??= {};
    groups[dep][prog] ??= {};
    groups[dep][prog][yr] ??= {};
    groups[dep][prog][yr][sec] ??= [];
    groups[dep][prog][yr][sec].push(r);
  }
  return groups;
}

function listAll() {
  const rows = db.prepare(`
    SELECT id, name, last_name, student_id, email, role, college, program, department, year_level, section,
           organizer_position, organizer_office, avatar_path, created_at
    FROM users
  `).all().map(r => ({ ...r, display_name: displayName(r) }));
  return rows.sort((a, b) => String(a.role).localeCompare(String(b.role)) || compareByName(a, b));
}

function updateRole(id, role) {
  return db.prepare('UPDATE users SET role = ? WHERE id = ?').run(role, id);
}

function parseSectionCodes(str) {
  return String(str || '')
    .split(',')
    .map(s => s.trim().toUpperCase())
    .filter(Boolean)
    .map(code => {
      const dashIdx = code.indexOf('-');
      if (dashIdx === -1) return { program: '', section: code };
      return {
        program: code.slice(0, dashIdx).trim(),
        section: code.slice(dashIdx + 1).trim(),
      };
    });
}

function programShortToLong(shortCode) {
  const { COLLEGES } = require('../config/constants');
  for (const college of COLLEGES) {
    if (!college.shortCodes) continue;
    for (const [prog, short] of Object.entries(college.shortCodes)) {
      if (short.toUpperCase() === shortCode.toUpperCase()) return prog;
    }
  }
  return null;
}

// Builds the SQL that matches students to the sections an instructor handles.
//   "BSIT-A"   -> program BSIT, section A, any year level
//   "BSIT-2A"  -> program BSIT, section A, 2nd year only (old "2A" style sections still match too)
// cols = the SQL expressions for the program, section and year level columns.
function sectionConditions(instructor, cols) {
  const parts = [];
  const params = [];
  if (!instructor || instructor.role !== 'instructor') return { parts, params };
  for (const code of parseSectionCodes(instructor.section)) {
    const longProgram = programShortToLong(code.program);
    if (!longProgram) continue;
    const m = /^(\d)([A-Z]+)$/.exec(code.section);
    if (m) {
      parts.push(`(${cols.program} = ? AND (${cols.section} = ? OR (${cols.section} = ? AND ${cols.year} LIKE ?)))`);
      params.push(longProgram, code.section, m[2], m[1] + '%');
    } else {
      parts.push(`(${cols.program} = ? AND ${cols.section} = ?)`);
      params.push(longProgram, code.section);
    }
  }
  return { parts, params };
}

function listStudentsByInstructor(instructor) {
  if (!instructor || instructor.role !== 'instructor') return [];
  const { parts: conditions, params } = sectionConditions(instructor, {
    program: 'program', section: 'UPPER(TRIM(section))', year: 'year_level',
  });
  if (!conditions.length) return [];

  const rows = db.prepare(`
    SELECT id, name, last_name, student_id, email, college, program, department, year_level, section, avatar_path
    FROM users
    WHERE role = 'student'
      AND (${conditions.join(' OR ')})
  `).all(...params).map(r => ({ ...r, display_name: displayName(r) }));
  const cmp = (x, y) => String(x || '').localeCompare(String(y || ''));
  return rows.sort((a, b) => cmp(a.program, b.program) || cmp(a.year_level, b.year_level) ||
    cmp(a.section, b.section) || compareByName(a, b));
}

function findInstructors() {
  return db.prepare(`
    SELECT id, name, email, college, program, department, section
    FROM users WHERE role = 'instructor' ORDER BY name
  `).all();
}

module.exports = {
  findByEmail, findByStudentId, findById, findDetailById, setAvatar, create, listStudentsGrouped, listAll, updateRole,
  parseSectionCodes, programShortToLong, sectionConditions, listStudentsByInstructor, findInstructors,
};