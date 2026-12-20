const db = require('./setup');
const { app, request, registerAndLogin, createAdmin, createCategory } = require('./helpers');

beforeAll(db.connect);
afterEach(db.clear);
afterAll(db.disconnect);

async function makeWorker(category, city, extra = {}) {
  const { token } = await registerAndLogin('worker');
  const res = await request(app).post('/api/workers/profile')
    .set('Authorization', `Bearer ${token}`)
    .field('category', String(category._id))
    .field('city', city)
    .field('skills', 'Pipe fitting, Leak repair')
    .field('experienceYears', String(extra.experienceYears ?? 3))
    .field('charges', '1500');
  return { token, profile: res.body.profile, res };
}

describe('Worker profile and categories (FR-03, FR-04)', () => {
  test('worker creates profile and it starts as pending', async () => {
    const cat = await createCategory();
    const { res } = await makeWorker(cat, 'Kohat');
    expect(res.status).toBe(201);
    expect(res.body.profile.status).toBe('pending');
    expect(res.body.profile.skills).toEqual(['Pipe fitting', 'Leak repair']);
  });

  test('customer cannot create a worker profile (403)', async () => {
    const cat = await createCategory();
    const { token } = await registerAndLogin('customer');
    const res = await request(app).post('/api/workers/profile')
      .set('Authorization', `Bearer ${token}`)
      .send({ category: cat._id, city: 'Kohat' });
    expect(res.status).toBe(403);
  });

  test('worker cannot approve themselves by editing status', async () => {
    const cat = await createCategory();
    const { token } = await makeWorker(cat, 'Kohat');
    const res = await request(app).put('/api/workers/profile')
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'approved', area: 'KDA' });
    expect(res.status).toBe(200);
    expect(res.body.profile.status).toBe('pending');
    expect(res.body.profile.area).toBe('KDA');
  });

  test('admin can add a category, customer cannot', async () => {
    const adminToken = await createAdmin();
    const ok = await request(app).post('/api/categories')
      .set('Authorization', `Bearer ${adminToken}`).send({ name: 'Electrician' });
    expect(ok.status).toBe(201);

    const { token } = await registerAndLogin('customer');
    const denied = await request(app).post('/api/categories')
      .set('Authorization', `Bearer ${token}`).send({ name: 'Painter' });
    expect(denied.status).toBe(403);
  });

  test('deactivated category is hidden from the public list', async () => {
    const adminToken = await createAdmin();
    const cat = await createCategory('Welder');
    await request(app).delete(`/api/categories/${cat._id}`)
      .set('Authorization', `Bearer ${adminToken}`);
    const res = await request(app).get('/api/categories');
    expect(res.body.categories.map((c) => c.name)).not.toContain('Welder');
  });
});

describe('Admin approval and search (FR-05 to FR-08)', () => {
  test('search returns only approved workers', async () => {
    const adminToken = await createAdmin();
    const cat = await createCategory();
    const a = await makeWorker(cat, 'Kohat');
    await makeWorker(cat, 'Kohat'); // stays pending

    await request(app).patch(`/api/admin/workers/${a.profile._id}/status`)
      .set('Authorization', `Bearer ${adminToken}`).send({ status: 'approved' });

    const res = await request(app).get('/api/workers');
    expect(res.status).toBe(200);
    expect(res.body.total).toBe(1);
    expect(res.body.workers[0]._id).toBe(a.profile._id);
  });

  test('search by category and city returns correct results', async () => {
    const adminToken = await createAdmin();
    const plumber = await createCategory('Plumber');
    const electrician = await createCategory('Electrician');
    const w1 = await makeWorker(plumber, 'Kohat');
    const w2 = await makeWorker(plumber, 'Peshawar');
    const w3 = await makeWorker(electrician, 'Kohat');
    for (const w of [w1, w2, w3]) {
      await request(app).patch(`/api/admin/workers/${w.profile._id}/status`)
        .set('Authorization', `Bearer ${adminToken}`).send({ status: 'approved' });
    }

    const res = await request(app).get(`/api/workers?category=${plumber._id}&city=kohat`);
    expect(res.body.total).toBe(1);
    expect(res.body.workers[0]._id).toBe(w1.profile._id);
  });

  test('filter by minimum experience', async () => {
    const adminToken = await createAdmin();
    const cat = await createCategory();
    const junior = await makeWorker(cat, 'Kohat', { experienceYears: 1 });
    const senior = await makeWorker(cat, 'Kohat', { experienceYears: 10 });
    for (const w of [junior, senior]) {
      await request(app).patch(`/api/admin/workers/${w.profile._id}/status`)
        .set('Authorization', `Bearer ${adminToken}`).send({ status: 'approved' });
    }
    const res = await request(app).get('/api/workers?minExperience=5');
    expect(res.body.total).toBe(1);
    expect(res.body.workers[0]._id).toBe(senior.profile._id);
  });

  test('suspended worker disappears from search and profile page', async () => {
    const adminToken = await createAdmin();
    const cat = await createCategory();
    const w = await makeWorker(cat, 'Kohat');
    const setStatus = (status) => request(app).patch(`/api/admin/workers/${w.profile._id}/status`)
      .set('Authorization', `Bearer ${adminToken}`).send({ status });

    await setStatus('approved');
    expect((await request(app).get(`/api/workers/${w.profile._id}`)).status).toBe(200);

    await setStatus('suspended');
    expect((await request(app).get('/api/workers')).body.total).toBe(0);
    expect((await request(app).get(`/api/workers/${w.profile._id}`)).status).toBe(404);
  });

  test('admin lists pending workers', async () => {
    const adminToken = await createAdmin();
    const cat = await createCategory();
    await makeWorker(cat, 'Kohat');
    const res = await request(app).get('/api/admin/workers?status=pending')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).toBe(200);
    expect(res.body.workers).toHaveLength(1);
    expect(res.body.workers[0].user.name).toMatch(/Test worker/);
  });
});
