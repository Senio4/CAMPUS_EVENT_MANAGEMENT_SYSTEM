const db = require('../config/db');
const User = require('./user');

// What the student typed on the registration form wins; old registrations fall back to the profile.
const REG_FIELDS = `
  COALESCE(r.reg_name, u.name)                                   AS name,
  u.email, u.college, u.avatar_path, u.student_id, u.last_name,
  COALESCE(r.reg_department, u.department)                       AS department,
  COALESCE(r.reg_program, u.program)                             AS program,
  COALESCE(r.reg_year_level, u.year_level)                       AS year_level,
  UPPER(TRIM(COALESCE(r.reg_section, u.section)))                AS section
`;

function baseSelect() {
  return `
    SELECT
      e.*,
      u.name AS organizer_name,
      (SELECT COUNT(*) FROM registrations r WHERE r.event_id = e.id) AS registered_count,
      (SELECT COUNT(*) FROM registrations r WHERE r.event_id = e.id AND r.present = 1) AS present_count
    FROM events e
    JOIN users u ON u.id = e.organizer_id
  `;
}

async function listPublic({ q = '', status = '' } = {}) {
  const where = [];
  const params = {};
  if (q) {
    where.push('(e.title LIKE :q OR e.description LIKE :q OR e.venue_key LIKE :q)');
    params.q = `%${q}%`;
  }
  if (status) {
    where.push('e.status = :status');
    params.status = status;
  }
  const sql = baseSelect()
    + (where.length ? ' WHERE ' + where.join(' AND ') : '')
    + ' ORDER BY e.starts_at ASC';
  return db.all(sql, params);
}

async function findById(id) {
  return db.get(baseSelect() + ' WHERE e.id = ?', [id]);
}

async function listByOrganizer(organizerId) {
  return db.all(baseSelect() + ' WHERE e.organizer_id = ? ORDER BY e.starts_at DESC', [organizerId]);
}

async function create(data) {
  const info = await db.run(`
    INSERT INTO events (title, description, banner_path, venue_key, venue_detail, starts_at, ends_at, capacity, eligible_colleges, status, organizer_id)
    VALUES (:title, :description, :banner_path, :venue_key, :venue_detail, :starts_at, :ends_at, :capacity, :eligible_colleges, :status, :organizer_id)
  `, { ...data, banner_path: data.banner_path || null, eligible_colleges: data.eligible_colleges || null });
  return info.insertId;
}

async function update(id, data) {
  return db.run(`
    UPDATE events SET
      title = :title, description = :description, banner_path = :banner_path,
      venue_key = :venue_key, venue_detail = :venue_detail,
      starts_at = :starts_at, ends_at = :ends_at,
      capacity = :capacity, eligible_colleges = :eligible_colleges, status = :status
    WHERE id = :id
  `, { id, ...data, banner_path: data.banner_path || null, eligible_colleges: data.eligible_colleges || null });
}

async function setStatus(id, status) {
  return db.run('UPDATE events SET status = ? WHERE id = ?', [status, id]);
}

async function remove(id) {
  return db.run('DELETE FROM events WHERE id = ?', [id]);
}

async function participants(eventId) {
  return db.all(`
    SELECT r.id AS reg_id, r.qr_token, r.present, r.present_at, r.created_at AS registered_at,
           u.id AS user_id, ${REG_FIELDS}
    FROM registrations r
    JOIN users u ON u.id = r.user_id
    WHERE r.event_id = ?
    ORDER BY department, program, year_level, section, name
  `, [eventId]);
}

// Locks the event row so two students cannot take the last seat.
// Returns the new id, or null if the event is full.
async function register(eventId, userId, qrToken, info = {}) {
  const conn = await db.pool.getConnection();
  try {
    await conn.beginTransaction();
    const [[event]] = await conn.execute('SELECT capacity FROM events WHERE id = ? FOR UPDATE', [eventId]);
    const [[taken]] = await conn.execute('SELECT COUNT(*) AS c FROM registrations WHERE event_id = ? FOR UPDATE', [eventId]);
    if (!event || taken.c >= event.capacity) {
      await conn.rollback();
      return null;
    }
    const [res] = await conn.execute(`
      INSERT INTO registrations (event_id, user_id, qr_token, reg_name, reg_department, reg_program, reg_year_level, reg_section)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      eventId, userId, qrToken,
      info.name || null, info.department || null, info.program || null,
      info.year_level || null, info.section || null,
    ]);
    await conn.commit();
    return res.insertId;
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

async function findRegistration(eventId, userId) {
  return db.get('SELECT * FROM registrations WHERE event_id = ? AND user_id = ?', [eventId, userId]);
}

async function findRegistrationByToken(token) {
  return db.get(`
    SELECT r.*, e.title AS event_title, u.name AS user_name
    FROM registrations r
    JOIN events e ON e.id = r.event_id
    JOIN users u ON u.id = r.user_id
    WHERE r.qr_token = ?
  `, [token]);
}

async function markPresent(regId) {
  const res = await db.run(`
    UPDATE registrations SET present = 1, present_at = UTC_TIMESTAMP()
    WHERE id = ? AND present = 0
  `, [regId]);
  return { changes: res.affectedRows };
}

async function myRegistrations(userId) {
  return db.all(`
    SELECT r.id, r.qr_token, r.present, r.present_at, r.created_at AS registered_at,
           e.id AS event_id, e.title AS event_title, e.starts_at, e.ends_at,
           e.venue_key, e.venue_detail, e.status AS event_status,
           e.banner_path,
           r.reg_name, r.reg_program, r.reg_year_level, r.reg_section
    FROM registrations r
    JOIN events e ON e.id = r.event_id
    WHERE r.user_id = ?
    ORDER BY e.starts_at DESC
  `, [userId]);
}

async function stats() {
  const count = async (sql) => (await db.get(sql)).c;
  const totalEvents   = await count('SELECT COUNT(*) AS c FROM events');
  const totalUsers    = await count('SELECT COUNT(*) AS c FROM users');
  const totalStudents = await count("SELECT COUNT(*) AS c FROM users WHERE role = 'student'");
  const totalRegs     = await count('SELECT COUNT(*) AS c FROM registrations');
  const totalPresent  = await count('SELECT COUNT(*) AS c FROM registrations WHERE present = 1');
  const byStatus = await db.all('SELECT status, COUNT(*) AS c FROM events GROUP BY status');
  return { totalEvents, totalUsers, totalStudents, totalRegs, totalPresent, byStatus };
}

// SQL condition: registrations whose program + section belong to this instructor
function instructorCondition(instructor) {
  if (!instructor || instructor.role !== 'instructor') return null;
  const { parts, params } = User.sectionConditions(instructor, {
    program: 'COALESCE(r.reg_program, u.program)',
    section: 'UPPER(TRIM(COALESCE(r.reg_section, u.section)))',
    year: 'COALESCE(r.reg_year_level, u.year_level)',
  });
  return parts.length ? { sql: '(' + parts.join(' OR ') + ')', params } : null;
}

async function attendanceByInstructor(eventId, instructor) {
  const cond = instructorCondition(instructor);
  if (!cond) return [];
  return db.all(`
    SELECT r.id AS reg_id, r.present, r.present_at, r.created_at AS registered_at,
           u.id AS user_id, ${REG_FIELDS}
    FROM registrations r
    JOIN users u ON u.id = r.user_id
    WHERE r.event_id = ? AND ${cond.sql}
    ORDER BY department, program, year_level, section, name
  `, [eventId, ...cond.params]);
}

async function eventsWithInstructorAttendance(instructor) {
  const cond = instructorCondition(instructor);
  if (!cond) return [];
  const mine = `SELECT 1 FROM registrations r JOIN users u ON u.id = r.user_id WHERE r.event_id = e.id AND ${cond.sql}`;
  const count = (extra) => `(SELECT COUNT(*) FROM registrations r JOIN users u ON u.id = r.user_id WHERE r.event_id = e.id ${extra} AND ${cond.sql})`;
  return db.all(`
    SELECT e.*, ou.name AS organizer_name,
      (SELECT COUNT(*) FROM registrations r WHERE r.event_id = e.id) AS registered_count,
      (SELECT COUNT(*) FROM registrations r WHERE r.event_id = e.id AND r.present = 1) AS present_count,
      ${count('')} AS section_registered_count,
      ${count('AND r.present = 1')} AS section_present_count
    FROM events e
    JOIN users ou ON ou.id = e.organizer_id
    WHERE EXISTS (${mine})
    ORDER BY e.starts_at DESC
  `, [...cond.params, ...cond.params, ...cond.params]);
}

module.exports = {
  listPublic, findById, listByOrganizer,
  create, update, setStatus, remove,
  participants, register, findRegistration, findRegistrationByToken,
  markPresent, myRegistrations, stats,
  attendanceByInstructor, eventsWithInstructorAttendance,
};