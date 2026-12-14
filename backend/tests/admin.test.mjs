import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import app from '../server.js';
import { connectDB, disconnectDB } from '../config/db.js';
import Animal from '../models/Animal.js';
import User from '../models/User.js';
import Report from '../models/Report';
import AuditLog from '../models/AuditLog';

describe('Phase 5.0: Admin Panel & Marketplace Management Tests', () => {
  let adminToken = '';
  let adminUser = null;
  let sellerToken = '';
  let buyerToken = '';
  let testBuyerId = '';
  let testListingId = '';
  let testReportId = '';
  let createdCategoryId = '';

  beforeAll(async () => {
    process.env.NODE_ENV = 'test';
    await connectDB();

    // 1. Login Admin
    const adminLogin = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'admin@pashubazaar.in', password: 'Admin@12345' });
    adminToken = adminLogin.body.token;
    adminUser = adminLogin.body.user;

    // 2. Register fresh seller and buyer for isolated testing
    const rand = Date.now();
    const sellerRes = await request(app)
      .post('/api/v1/auth/register')
      .send({
        fullName: 'Admin Test Seller',
        email: `adm_seller_${rand}@example.com`,
        mobile: `91${Math.floor(10000000 + Math.random() * 90000000)}`,
        password: 'Password@123',
        confirmPassword: 'Password@123',
        role: 'seller',
        location: 'Karnal, Haryana'
      });
    sellerToken = sellerRes.body.token;
    const testSellerId = sellerRes.body.user._id || sellerRes.body.user.id;

    const buyerRes = await request(app)
      .post('/api/v1/auth/register')
      .send({
        fullName: 'Admin Test Buyer',
        email: `adm_buyer_${rand}@example.com`,
        mobile: `92${Math.floor(10000000 + Math.random() * 90000000)}`,
        password: 'Password@123',
        confirmPassword: 'Password@123',
        role: 'buyer',
        location: 'Ludhiana, Punjab'
      });
    buyerToken = buyerRes.body.token;
    testBuyerId = buyerRes.body.user._id || buyerRes.body.user.id;

    // 3. Create test animal listing
    const animal = await Animal.create({
      seller: testSellerId,
      name: `Admin Test Livestock ${rand}`,
      title: `Admin Test Livestock ${rand}`,
      category: 'Cow',
      breed: 'Sahiwal',
      price: 55000,
      age: 4,
      gender: 'Female',
      status: 'pending',
      approved: false,
      location: { state: 'Punjab', district: 'Ludhiana' }
    });
    testListingId = animal._id.toString();

    // 4. Create test report
    const report = await Report.create({
      reporter: testBuyerId,
      animal: testListingId,
      reason: 'Wrong information',
      description: 'Test report filed by buyer',
      status: 'pending'
    });
    testReportId = report._id.toString();
  }, 30000);

  afterAll(async () => {
    await disconnectDB();
  });

  it('1. Non-admin users (buyer or seller) should be rejected from admin endpoints with 403', async () => {
    // Buyer access attempt
    const buyerAttempt = await request(app)
      .get('/api/v1/admin/stats')
      .set('Authorization', `Bearer ${buyerToken}`);
    expect(buyerAttempt.statusCode).toBe(403);
    expect(buyerAttempt.body.success).toBe(false);

    // Seller access attempt
    const sellerAttempt = await request(app)
      .get('/api/v1/admin/users')
      .set('Authorization', `Bearer ${sellerToken}`);
    expect(sellerAttempt.statusCode).toBe(403);
    expect(sellerAttempt.body.success).toBe(false);
  });

  it('2. Admin should successfully retrieve marketplace statistics & analytics', async () => {
    const res = await request(app)
      .get('/api/v1/admin/stats')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.users).toBeGreaterThanOrEqual(3);
    expect(res.body.data.userBreakdown).toBeDefined();
    expect(res.body.data.userBreakdown.total).toBeGreaterThanOrEqual(3);
    expect(res.body.data.animals).toBeGreaterThanOrEqual(1);
    expect(typeof res.body.data.animalBreakdown.totalValuation).toBe('number');
    expect(Array.isArray(res.body.data.categoryDistribution)).toBe(true);
  });

  it('3. Admin should list, search and filter users', async () => {
    const res = await request(app)
      .get('/api/v1/admin/users?role=buyer&search=Admin Test Buyer')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data)).toBe(true);
    const found = res.body.data.find(u => u._id.toString() === testBuyerId.toString());
    expect(found).toBeDefined();
    expect(found.role).toBe('buyer');
  });

  it('4. Admin can suspend and reactivate a user account with audit logging', async () => {
    // Suspend user
    const suspendRes = await request(app)
      .patch(`/api/v1/admin/users/${testBuyerId}/block`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ reason: 'Fraudulent inquiries test' });

    expect(suspendRes.statusCode).toBe(200);
    expect(suspendRes.body.data.isBlocked).toBe(true);

    // Reactivate user
    const reactivateRes = await request(app)
      .patch(`/api/v1/admin/users/${testBuyerId}/block`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ reason: 'Identity verified' });

    expect(reactivateRes.statusCode).toBe(200);
    expect(reactivateRes.body.data.isBlocked).toBe(false);

    // Verify audit log entry
    const log = await AuditLog.findOne({ targetId: testBuyerId.toString() }).sort({ createdAt: -1 });
    expect(log).toBeDefined();
    expect(log.action).toBe('USER_UNBLOCK');
  });

  it('5. Admin cannot suspend their own account', async () => {
    const adminId = adminUser._id || adminUser.id;
    const res = await request(app)
      .patch(`/api/v1/admin/users/${adminId}/block`)
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.statusCode).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toMatch(/cannot block their own/i);
  });

  it('6. Admin can toggle seller verification status', async () => {
    const res = await request(app)
      .patch(`/api/v1/admin/users/${testBuyerId}/verify-seller`)
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.isVerifiedSeller).toBe(true);
  });

  it('7. Admin can moderate animal listing: Approve and Reject with reasons', async () => {
    // 1. Approve listing
    const approveRes = await request(app)
      .patch(`/api/v1/admin/animals/${testListingId}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'active' });

    expect(approveRes.statusCode).toBe(200);
    expect(approveRes.body.data.status).toBe('active');
    expect(approveRes.body.data.approved).toBe(true);

    // 2. Reject listing with reason
    const rejectRes = await request(app)
      .patch(`/api/v1/admin/animals/${testListingId}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'rejected', reason: 'Vaccination certificate required for Sahiwal Cow' });

    expect(rejectRes.statusCode).toBe(200);
    expect(rejectRes.body.data.status).toBe('rejected');
    expect(rejectRes.body.data.approved).toBe(false);

    // Verify audit log entry
    const log = await AuditLog.findOne({ targetId: testListingId }).sort({ createdAt: -1 });
    expect(log).toBeDefined();
    expect(log.action).toBe('LISTING_REJECT');
    expect(log.details.reason).toContain('Vaccination certificate');
  });

  it('8. Admin can manage livestock categories (seed, create, update, toggle)', async () => {
    // 1. List / auto-seed categories
    const listRes = await request(app)
      .get('/api/v1/admin/categories')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(listRes.statusCode).toBe(200);
    expect(listRes.body.count).toBeGreaterThanOrEqual(6); // Default 6 seeded

    // 2. Create new category
    const randCat = `Yak_${Date.now()}`;
    const createRes = await request(app)
      .post('/api/v1/admin/categories')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: randCat,
        hindiName: 'याक',
        description: 'High-altitude Himalayan livestock',
        icon: '🦬',
        order: 10
      });

    expect(createRes.statusCode).toBe(201);
    expect(createRes.body.data.name).toBe(randCat);
    createdCategoryId = createRes.body.data._id;

    // 3. Toggle category active status
    const toggleRes = await request(app)
      .patch(`/api/v1/admin/categories/${createdCategoryId}/toggle`)
      .set('Authorization', `Bearer ${adminToken}`);

    expect(toggleRes.statusCode).toBe(200);
    expect(toggleRes.body.data.isActive).toBe(false);

    // 4. Delete the test category
    const delRes = await request(app)
      .delete(`/api/v1/admin/categories/${createdCategoryId}`)
      .set('Authorization', `Bearer ${adminToken}`);

    expect(delRes.statusCode).toBe(200);
  });

  it('9. Admin can update report status with admin notes', async () => {
    const res = await request(app)
      .patch(`/api/v1/admin/reports/${testReportId}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        status: 'resolved',
        adminNotes: 'Listing was reviewed and seller updated the information.'
      });

    expect(res.statusCode).toBe(200);
    expect(res.body.data.status).toBe('resolved');
  });

  it('10. Admin can view chronological audit logs', async () => {
    const res = await request(app)
      .get('/api/v1/admin/logs?limit=10')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.data.length).toBeGreaterThanOrEqual(1);
    expect(res.body.data[0].admin).toBeDefined();
  });
});
