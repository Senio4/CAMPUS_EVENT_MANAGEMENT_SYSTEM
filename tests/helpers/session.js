const request = require('supertest');
const app = require('../../app');

async function csrfFrom(agent, path) {
  const res = await agent.get(path);
  const match = res.text.match(/name="_csrf" value="([^"]+)"/);
  if (!match) {
    throw new Error(`No _csrf field found on ${path} (status ${res.status})`);
  }
  return match[1];
}

async function loginAs(email, password, role = email.split('@')[0]) {
  const agent = request.agent(app);
  const _csrf = await csrfFrom(agent, '/login');
  const res = await agent.post('/login').type('form').send({ _csrf, email, password, role });
  if (![302, 303].includes(res.status)) {
    throw new Error(`Login failed for ${email} (status ${res.status})`);
  }
  if (res.headers.location === '/login') {
    throw new Error(`Login rejected for ${email} as ${role}`);
  }
  return agent;
}

module.exports = { csrfFrom, loginAs };