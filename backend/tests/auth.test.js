const db = require('./setup');
const { app, request, registerAndLogin } = require('./helpers');

beforeAll(db.connect);
afterEach(db.clear);
afterAll(db.disconnect);

describe('Auth module (FR-01, FR-02)', () => {
  const valid = { name: 'Ali', email: 'ali@test.pk', password: 'secret123', role: 'customer' };

  test('register with valid data returns 201 and a token', async () => {
    const res = await request(app).post('/api/auth/register').send(valid);
    expect(res.status).toBe(201);
    expect(res.body.token).toBeDefined();
    expect(res.body.user.role).toBe('customer');
    expect(res.body.user.passwordHash).toBeUndefined();
  });

  test('register with duplicate email returns 400', async () => {
    await request(app).post('/api/auth/register').send(valid);
    const res = await request(app).post('/api/auth/register').send(valid);
    expect(res.status).toBe(400);
  });

  test('register as admin is not allowed', async () => {
    const res = await request(app).post('/api/auth/register').send({ ...valid, role: 'admin' });
    expect(res.status).toBe(400);
  });

  test('register with short password returns 400', async () => {
    const res = await request(app).post('/api/auth/register').send({ ...valid, password: '123' });
    expect(res.status).toBe(400);
  });

  test('login with wrong password returns 401', async () => {
    await request(app).post('/api/auth/register').send(valid);
    const res = await request(app).post('/api/auth/login')
      .send({ email: valid.email, password: 'wrongpass' });
    expect(res.status).toBe(401);
  });

  test('login with correct password returns token', async () => {
    await request(app).post('/api/auth/register').send(valid);
    const res = await request(app).post('/api/auth/login')
      .send({ email: valid.email, password: valid.password });
    expect(res.status).toBe(200);
    expect(res.body.token).toBeDefined();
  });

  test('GET /me without token returns 401', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.status).toBe(401);
  });

  test('customer cannot access admin route (403)', async () => {
    const { token } = await registerAndLogin('customer');
    const res = await request(app).get('/api/admin/workers')
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(403);
  });
});
