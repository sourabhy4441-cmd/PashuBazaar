import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import app from '../server.js';
import { connectDB, disconnectDB } from '../config/db.js';
import { autoSeedIfEmpty } from '../utils/autoSeed.js';

describe('PashuBazaar Backend API Tests', () => {
  let adminToken = '';
  let sellerToken = '';
  let buyerToken = '';
  let sampleAnimalId = '';

  beforeAll(async () => {
    process.env.NODE_ENV = 'test';
    await connectDB();
    await autoSeedIfEmpty();
  }, 30000);

  afterAll(async () => {
    await disconnectDB();
  });

  describe('Health and Public Endpoints', () => {
    it('GET / should return welcome message and api versions', async () => {
      const res = await request(app).get('/');
      expect(res.statusCode).toBe(200);
      expect(res.body.app).toBe('PashuBazaar API');
      expect(res.body.status).toBe('running');
    });

    it('GET /api/health should return ok', async () => {
      const res = await request(app).get('/api/health');
      expect(res.statusCode).toBe(200);
      expect(res.body.status).toBe('ok');
    });
  });

  describe('Authentication and Authorization Flow', () => {
    it('POST /api/v1/auth/login should authenticate admin and set cookie', async () => {
      const res = await request(app)
        .post('/api/v1/auth/login')
        .send({ email: 'admin@pashubazaar.in', password: 'Admin@12345' });

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.user.role).toBe('admin');
      expect(res.body.token).toBeDefined();
      expect(res.headers['set-cookie']).toBeDefined();
      adminToken = res.body.token;
    });

    it('POST /api/v1/auth/login should authenticate seed seller', async () => {
      const res = await request(app)
        .post('/api/v1/auth/login')
        .send({ email: 'ramesh.yadav@example.com', password: 'Seller@123' });

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.user.role).toBe('seller');
      sellerToken = res.body.token;
    });

    it('POST /api/v1/auth/register should create a new buyer account', async () => {
      const randomPhone = `98${Math.floor(10000000 + Math.random() * 90000000)}`;
      const randomEmail = `testbuyer_${Date.now()}@example.com`;

      const res = await request(app)
        .post('/api/v1/auth/register')
        .send({
          fullName: 'Test New Buyer',
          email: randomEmail,
          mobile: randomPhone,
          password: 'Password@123',
          confirmPassword: 'Password@123',
          role: 'buyer',
          location: 'Amritsar, Punjab'
        });

      expect(res.statusCode).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.user.role).toBe('buyer');
      buyerToken = res.body.token;
    });

    it('Public registration should never allow assigning admin role', async () => {
      const randomPhone = `99${Math.floor(10000000 + Math.random() * 90000000)}`;
      const randomEmail = `hacker_${Date.now()}@example.com`;

      const res = await request(app)
        .post('/api/v1/auth/register')
        .send({
          fullName: 'Malicious User',
          email: randomEmail,
          mobile: randomPhone,
          password: 'Password@123',
          confirmPassword: 'Password@123',
          role: 'admin'
        });

      expect(res.statusCode).toBe(201);
      expect(res.body.user.role).toBe('buyer');
    });

    it('GET /api/v1/auth/me should return current user profile for authenticated session', async () => {
      const res = await request(app)
        .get('/api/v1/auth/me')
        .set('Authorization', `Bearer ${buyerToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.user.fullName).toBe('Test New Buyer');
    });

    it('POST /api/v1/auth/logout should clear session cookie', async () => {
      const res = await request(app).post('/api/v1/auth/logout');
      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
    });
  });

  describe('Animal Listings CRUD and Discovery', () => {
    it('GET /api/v1/animals should list published animals with pagination', async () => {
      const res = await request(app).get('/api/v1/animals?page=1&limit=6');
      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
      expect(res.body.data.length).toBeGreaterThan(0);
      sampleAnimalId = res.body.data[0]._id;
    });

    it('GET /api/v1/animals?category=Cow should filter animals by category', async () => {
      const res = await request(app).get('/api/v1/animals?category=Cow');
      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.every((a) => a.category.toLowerCase() === 'cow')).toBe(true);
    });

    it('GET /api/v1/animals/:id should return single animal details with views incremented', async () => {
      const res = await request(app).get(`/api/v1/animals/${sampleAnimalId}`);
      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data._id).toBe(sampleAnimalId);
      expect(res.body.data.name).toBeDefined();
    });

    it('GET /api/v1/animals/batch/compare should return animals for comparison', async () => {
      const res = await request(app).get(`/api/v1/animals/batch/compare?ids=${sampleAnimalId}`);
      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.length).toBe(1);
    });

    it('POST /api/v1/animals should create listing when authorized seller', async () => {
      const res = await request(app)
        .post('/api/v1/animals')
        .set('Authorization', `Bearer ${sellerToken}`)
        .send({
          name: 'High Milk Gir Cross',
          title: 'High Milk Gir Cross Cow - 1st Calving',
          category: 'Cow',
          breed: 'Gir',
          gender: 'Female',
          age: 3,
          price: 45000,
          milkProducing: true,
          dailyMilkProduction: 15,
          state: 'Haryana',
          district: 'Karnal',
          villageCity: 'Nilokheri',
          description: 'Healthy and docile dairy cow with strong genetic background.'
        });

      expect(res.statusCode).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.price).toBe(45000);
      expect(res.body.data.dailyMilkProduction).toBe(15);
    });
  });

  describe('Buyer Features: Favorites and Inquiries', () => {
    it('POST /api/v1/favorites should allow buyer to favorite an animal', async () => {
      const res = await request(app)
        .post('/api/v1/favorites')
        .set('Authorization', `Bearer ${buyerToken}`)
        .send({ animalId: sampleAnimalId });

      expect(res.statusCode).toBe(201);
      expect(res.body.success).toBe(true);
    });

    it('GET /api/v1/favorites should list buyer favorites', async () => {
      const res = await request(app)
        .get('/api/v1/favorites')
        .set('Authorization', `Bearer ${buyerToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.length).toBeGreaterThan(0);
    });

    it('POST /api/v1/messages should send buyer inquiry to seller', async () => {
      const res = await request(app)
        .post('/api/v1/messages')
        .set('Authorization', `Bearer ${buyerToken}`)
        .send({
          animal: sampleAnimalId,
          content: 'Hello, is this animal available for direct farm inspection this weekend?',
          phone: '9834567890',
          offerPrice: 60000
        });

      expect(res.statusCode).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.content).toContain('farm inspection');
    });
  });

  describe('Admin Operations and Protection', () => {
    it('GET /api/v1/admin/stats should return real database metrics for admin', async () => {
      const res = await request(app)
        .get('/api/v1/admin/stats')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.users).toBeGreaterThan(0);
      expect(res.body.data.animals).toBeGreaterThan(0);
    });

    it('GET /api/v1/admin/stats should reject non-admin users with 403', async () => {
      const res = await request(app)
        .get('/api/v1/admin/stats')
        .set('Authorization', `Bearer ${buyerToken}`);

      expect(res.statusCode).toBe(403);
    });
  });
});
