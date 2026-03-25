import 'dotenv/config';
import request from 'supertest';
import mongoose from 'mongoose';
import app from '../src/app.js';

describe('Podcasts Endpoints', () => {
  let userToken = '';
  let adminToken = '';
  let podcastId = '';

  const testUser = {
    name: 'Test User Podcasts',
    email: `testuser_${Date.now()}@example.com`,
    password: 'Password123'
  };

  const testAdmin = {
    name: 'Test Admin',
    email: `testadmin_${Date.now()}@example.com`,
    password: 'Password123',
    role: 'admin'
  };

  beforeAll(async () => {
    await mongoose.connect(process.env.MONGODB_TEST_URI);

    // Registrar usuario normal
    const userRes = await request(app)
      .post('/api/auth/register')
      .send(testUser);
    userToken = userRes.body.token;

    // Registrar admin e inyectar rol directamente en BD
    const adminRes = await request(app)
      .post('/api/auth/register')
      .send(testAdmin);
    adminToken = adminRes.body.token;

    // Actualizar rol a admin en BD
    const { default: User } = await import('../src/models/user.model.js');
    await User.findByIdAndUpdate(adminRes.body.user._id, { role: 'admin' });

    // Volver a hacer login para obtener el token con el user actualizado
    const loginRes = await request(app)
      .post('/api/auth/login')
      .send({ email: testAdmin.email, password: testAdmin.password });
    adminToken = loginRes.body.token;
  });

  afterAll(async () => {
    await mongoose.connection.dropDatabase();
    await mongoose.connection.close();
  });

  describe('GET /api/podcasts', () => {
    it('debería devolver 200 con paginación (solo publicados)', async () => {
      const res = await request(app)
        .get('/api/podcasts');

      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty('data');
      expect(res.body).toHaveProperty('pagination');
      expect(Array.isArray(res.body.data)).toBe(true);
    });

    it('debería respetar los parámetros ?page y ?limit', async () => {
      const res = await request(app)
        .get('/api/podcasts?page=1&limit=5');

      expect(res.status).toBe(200);
      expect(res.body.pagination.page).toBe(1);
      expect(res.body.pagination.limit).toBe(5);
    });
  });

  describe('POST /api/podcasts', () => {
    it('debería crear un podcast y devolver 201 con token válido', async () => {
      const res = await request(app)
        .post('/api/podcasts')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          title: 'Podcast de prueba',
          description: 'Descripción del podcast de prueba',
          category: 'tech',
          duration: 120,
          episodes: 3
        });

      expect(res.status).toBe(201);
      expect(res.body).toHaveProperty('_id');
      expect(res.body.title).toBe('Podcast de prueba');
      podcastId = res.body._id;
    });

    it('debería devolver 401 si no se envía token', async () => {
      const res = await request(app)
        .post('/api/podcasts')
        .send({
          title: 'Podcast sin auth',
          description: 'Descripción sin autenticación'
        });

      expect(res.status).toBe(401);
    });
  });

  describe('GET /api/podcasts/:id', () => {
    it('debería devolver 200 con el podcast si existe', async () => {
      const res = await request(app)
        .get(`/api/podcasts/${podcastId}`);

      expect(res.status).toBe(200);
      expect(res.body._id).toBe(podcastId);
    });

    it('debería devolver 404 si el podcast no existe', async () => {
      const res = await request(app)
        .get('/api/podcasts/64abc000000000000000dead');

      expect(res.status).toBe(404);
    });
  });

  describe('PUT /api/podcasts/:id', () => {
    it('debería devolver 200 al actualizar el propio podcast', async () => {
      const res = await request(app)
        .put(`/api/podcasts/${podcastId}`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ title: 'Título actualizado', description: 'Descripción actualizada del podcast' });

      expect(res.status).toBe(200);
      expect(res.body.title).toBe('Título actualizado');
    });

    it('debería devolver 403 si no es el autor', async () => {
      const res = await request(app)
        .put(`/api/podcasts/${podcastId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ title: 'Intento no autorizado' });

      expect(res.status).toBe(403);
    });

    it('debería devolver 404 si el podcast no existe', async () => {
      const res = await request(app)
        .put('/api/podcasts/64abc000000000000000dead')
        .set('Authorization', `Bearer ${userToken}`)
        .send({ title: 'No existe' });

      expect(res.status).toBe(404);
    });
  });

  describe('PATCH /api/podcasts/:id/publish', () => {
    it('debería devolver 200 al cambiar el estado de publicación', async () => {
      const res = await request(app)
        .patch(`/api/podcasts/${podcastId}/publish`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty('published');
    });

    it('debería devolver 403 para usuario normal', async () => {
      const res = await request(app)
        .patch(`/api/podcasts/${podcastId}/publish`)
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(403);
    });
  });

  describe('DELETE /api/podcasts/:id', () => {
    it('debería devolver 403 para un usuario normal', async () => {
      const res = await request(app)
        .delete(`/api/podcasts/${podcastId}`)
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(403);
    });

    it('debería devolver 200 para un admin', async () => {
      const res = await request(app)
        .delete(`/api/podcasts/${podcastId}`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
    });
  });

  describe('GET /api/podcasts/admin/all', () => {
    it('debería devolver 200 con todos los podcasts para admin', async () => {
      const res = await request(app)
        .get('/api/podcasts/admin/all')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
    });

    it('debería devolver 403 para un usuario normal', async () => {
      const res = await request(app)
        .get('/api/podcasts/admin/all')
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(403);
    });
  });
});
