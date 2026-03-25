import 'dotenv/config';
import request from 'supertest';
import mongoose from 'mongoose';
import app from '../src/app.js';

describe('Auth Endpoints', () => {
  let token = '';

  const testUser = {
    name: 'Test User',
    email: `testauth_${Date.now()}@example.com`,
    password: 'Password123'
  };

  beforeAll(async () => {
    await mongoose.connect(process.env.MONGODB_TEST_URI);
  });

  afterAll(async () => {
    await mongoose.connection.dropDatabase();
    await mongoose.connection.close();
  });

  describe('POST /api/auth/register', () => {
    it('debería registrar un nuevo usuario y devolver 201 con token', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send(testUser);

      expect(res.status).toBe(201);
      expect(res.body).toHaveProperty('token');
      expect(res.body).toHaveProperty('user');
      expect(res.body.user.email).toBe(testUser.email);
    });

    it('debería devolver 400 si el email ya está registrado', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send(testUser);

      expect(res.status).toBe(400);
    });

    it('debería devolver 400 si faltan campos obligatorios', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({ email: 'solo@email.com' });

      expect(res.status).toBe(400);
    });
  });

  describe('POST /api/auth/login', () => {
    it('debería devolver 201 con token cuando las credenciales son válidas', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: testUser.email, password: testUser.password });

      expect(res.status).toBe(201);
      expect(res.body).toHaveProperty('token');
      token = res.body.token;
    });

    it('debería devolver 401 si la contraseña es incorrecta', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: testUser.email, password: 'wrongpassword' });

      expect(res.status).toBe(401);
    });
  });

  describe('GET /api/auth/me', () => {
    it('debería devolver 200 con los datos del usuario autenticado', async () => {
      const res = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty('user');
      expect(res.body.user.email).toBe(testUser.email);
    });

    it('debería devolver 401 si no se envía token', async () => {
      const res = await request(app)
        .get('/api/auth/me');

      expect(res.status).toBe(401);
    });
  });

  describe('PATCH /api/auth/change-password', () => {
    it('debería devolver 401 si la contraseña actual es incorrecta', async () => {
      const res = await request(app)
        .patch('/api/auth/change-password')
        .set('Authorization', `Bearer ${token}`)
        .send({ currentPassword: 'wrongpassword', newPassword: 'NewPassword456' });

      expect(res.status).toBe(401);
    });

    it('debería devolver 401 sin token', async () => {
      const res = await request(app)
        .patch('/api/auth/change-password')
        .send({ currentPassword: testUser.password, newPassword: 'NewPassword456' });

      expect(res.status).toBe(401);
    });

    it('debería devolver 200 al cambiar contraseña con datos correctos', async () => {
      const res = await request(app)
        .patch('/api/auth/change-password')
        .set('Authorization', `Bearer ${token}`)
        .send({ currentPassword: testUser.password, newPassword: 'NewPassword456' });

      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty('message');
    });
  });
});
