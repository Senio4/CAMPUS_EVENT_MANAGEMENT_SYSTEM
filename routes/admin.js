const express = require('express');
const router = express.Router();

const Event = require('../models/event');
const User = require('../models/user');
const { requireRole } = require('../middleware/auth');
const { eventStatus, formatDate, venueLabel, VENUES } = require('../utils/helpers');

router.use(requireRole('admin'));

router.get('/', async (req, res) => {
  const stats = await Event.stats();
  const events = (await Event.listPublic({})).map(e => ({
    ...e,
    live_status: eventStatus(e),
    venue_label: venueLabel(e.venue_key),
    starts_fmt: formatDate(e.starts_at),
  }));
  const users = await User.listAll();
  const grouped = await User.listStudentsGrouped();
  res.render('admin/dashboard', { title: 'Admin Dashboard', stats, events, users, grouped, venues: VENUES });
});

router.get('/users', async (req, res) => {
  const users = await User.listAll();
  const grouped = await User.listStudentsGrouped();
  res.render('admin/users', { title: 'Users', users, grouped });
});

router.get('/users/:id', async (req, res) => {
  const id = Number.parseInt(req.params.id, 10);
  const person = Number.isInteger(id) ? await User.findDetailById(id) : null;
  if (!person) {
    return res.status(404).render('error', { title: 'User not found', code: 404, message: 'That user does not exist.' });
  }
  const registrations = (await Event.myRegistrations(id)).map(r => ({
    ...r, starts_fmt: formatDate(r.starts_at), live_status: eventStatus({ status: r.event_status, starts_at: r.starts_at, ends_at: r.ends_at }),
  }));
  res.render('user-detail', { title: person.name, person, registrations, backHref: '/admin/users', backLabel: 'Users' });
});

router.post('/users/:id/role', async (req, res) => {
  const id = Number(req.params.id);
  const role = String(req.body.role || '');
  if (!['student', 'organizer', 'instructor', 'admin'].includes(role)) {
    req.flash('error', 'Invalid role.');
    return res.redirect('/admin/users');
  }
  if (id === req.user.id) {
    req.flash('error', 'You cannot change your own role.');
    return res.redirect('/admin/users');
  }
  await User.updateRole(id, role);
  req.flash('success', 'Role updated.');
  res.redirect('/admin/users');
});

module.exports = router;