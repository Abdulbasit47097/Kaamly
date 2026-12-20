const request = require('supertest');
const bcrypt = require('bcryptjs');
const app = require('../src/app');
const { User, Category } = require('../src/models');

async function registerAndLogin(role = 'customer', overrides = {}) {
  const n = Math.random().toString(36).slice(2, 8);
  const res = await request(app).post('/api/auth/register').send({
    name: `Test ${role} ${n}`,
    email: `${role}.${n}@test.pk`,
    password: 'secret123',
    phone: '0300-1234567',
    role,
    ...overrides,
  });
  return { token: res.body.token, user: res.body.user };
}

async function createAdmin() {
  await User.create({
    name: 'Admin', email: 'admin@test.pk', role: 'admin',
    passwordHash: await bcrypt.hash('admin123', 10),
  });
  const res = await request(app).post('/api/auth/login')
    .send({ email: 'admin@test.pk', password: 'admin123' });
  return res.body.token;
}

async function createCategory(name = 'Plumber') {
  return Category.create({ name });
}

module.exports = { app, request, registerAndLogin, createAdmin, createCategory };
