import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import app from '../server.js';
import { connectDB, disconnectDB } from '../config/db.js';
import Animal from '../models/Animal.js';
import Notification from '../models/Notification.js';

describe('Phase 4.9: Notification System Integration Tests', () => {
  let sellerToken = '';
  let sellerId = '';
  let buyerToken = '';
  let buyerId = '';
  let thirdPartyToken = '';
  let sampleAnimalId = '';
  let createdInquiryId = '';
  let sellerNotificationId = '';
  let buyerNotificationId = '';

  beforeAll(async () => {
    process.env.NODE_ENV = 'test';
    await connectDB();

    const rand = Date.now();

    // 1. Register isolated test seller
    const sellerRes = await request(app)
      .post('/api/v1/auth/register')
      .send({
        fullName: 'Notif Test Seller',
        email: `notif_seller_${rand}@example.com`,
        mobile: `93${Math.floor(10000000 + Math.random() * 90000000)}`,
        password: 'Password@123',
        confirmPassword: 'Password@123',
        role: 'seller'
      });
    sellerToken = sellerRes.body.token;
    sellerId = sellerRes.body.user._id || sellerRes.body.user.id;

    // 2. Register isolated test buyer
    const buyerRes = await request(app)
      .post('/api/v1/auth/register')
      .send({
        fullName: 'Notif Test Buyer',
        email: `notif_buyer_${rand}@example.com`,
        mobile: `94${Math.floor(10000000 + Math.random() * 90000000)}`,
        password: 'Password@123',
        confirmPassword: 'Password@123',
        role: 'buyer'
      });
    buyerToken = buyerRes.body.token;
    buyerId = buyerRes.body.user._id || buyerRes.body.user.id;

    // 3. Register third party
    const thirdPartyRes = await request(app)
      .post('/api/v1/auth/register')
      .send({
        fullName: 'Stranger Danger',
        email: `stranger_${rand}@example.com`,
        mobile: `95${Math.floor(10000000 + Math.random() * 90000000)}`,
        password: 'Password@123',
        confirmPassword: 'Password@123',
        role: 'buyer'
      });
    thirdPartyToken = thirdPartyRes.body.token;

    // 4. Create dedicated seller animal for this suite
    const created = await Animal.create({
      seller: sellerId,
      name: `Notification Test Animal ${Date.now()}`,
      title: `Notification Test Animal ${Date.now()}`,
      category: 'Buffalo',
      breed: 'Murrah',
      price: 85000,
      age: 5,
      gender: 'Female',
      status: 'active',
      milkProducing: true,
      dailyMilkProduction: 16,
      location: { state: 'Haryana', district: 'Rohtak' }
    });
    sampleAnimalId = created._id.toString();
  }, 30000);

  afterAll(async () => {
    await disconnectDB();
  });

  it('1. Submitting an inquiry creates an "inquiry_new" notification for the seller', async () => {
    const inqRes = await request(app)
      .post('/api/v1/messages')
      .set('Authorization', `Bearer ${buyerToken}`)
      .send({
        animal: sampleAnimalId,
        content: `Notification inquiry test ${Date.now()}`,
        phone: '9876543210',
        offerPrice: 80000
      });

    expect(inqRes.statusCode).toBe(201);
    createdInquiryId = inqRes.body.data._id;

    // Check seller's notifications
    const notifRes = await request(app)
      .get('/api/v1/notifications?type=inquiry')
      .set('Authorization', `Bearer ${sellerToken}`);

    expect(notifRes.statusCode).toBe(200);
    expect(notifRes.body.success).toBe(true);
    expect(Array.isArray(notifRes.body.data)).toBe(true);

    const found = notifRes.body.data.find(
      n => n.type === 'inquiry_new' && n.inquiry?.toString() === createdInquiryId.toString()
    );
    expect(found).toBeDefined();
    expect(found.title).toMatch(/New Inquiry/i);
    expect(found.read).toBe(false);
    sellerNotificationId = found._id;
  });

  it('2. Seller replying creates an "inquiry_reply" notification for the buyer', async () => {
    const replyRes = await request(app)
      .post(`/api/v1/messages/${createdInquiryId}/reply`)
      .set('Authorization', `Bearer ${sellerToken}`)
      .send({
        message: 'Yes, inspection is available this Saturday morning at our dairy farm.'
      });

    expect(replyRes.statusCode).toBe(200);

    // Check buyer's notifications
    const notifRes = await request(app)
      .get('/api/v1/notifications')
      .set('Authorization', `Bearer ${buyerToken}`);

    expect(notifRes.statusCode).toBe(200);
    const replyNotif = notifRes.body.data.find(
      n => n.type === 'inquiry_reply' && n.inquiry?.toString() === createdInquiryId.toString()
    );
    expect(replyNotif).toBeDefined();
    expect(replyNotif.title).toMatch(/replied/i);
    expect(replyNotif.read).toBe(false);
    buyerNotificationId = replyNotif._id;
  });

  it('3. GET /unread-count accurately returns the number of unread notifications', async () => {
    const res = await request(app)
      .get('/api/v1/notifications/unread-count')
      .set('Authorization', `Bearer ${sellerToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(typeof res.body.unreadCount).toBe('number');
    expect(res.body.unreadCount).toBeGreaterThanOrEqual(1);
  });

  it('4. PATCH /:id/read marks notification as read', async () => {
    const readRes = await request(app)
      .patch(`/api/v1/notifications/${sellerNotificationId}/read`)
      .set('Authorization', `Bearer ${sellerToken}`);

    expect(readRes.statusCode).toBe(200);
    expect(readRes.body.success).toBe(true);
    expect(readRes.body.data.read).toBe(true);
  });

  it('5. PATCH /mark-all-read marks all unread notifications read for the user', async () => {
    const markAllRes = await request(app)
      .patch('/api/v1/notifications/mark-all-read')
      .set('Authorization', `Bearer ${buyerToken}`);

    expect(markAllRes.statusCode).toBe(200);
    expect(markAllRes.body.success).toBe(true);

    const countRes = await request(app)
      .get('/api/v1/notifications/unread-count')
      .set('Authorization', `Bearer ${buyerToken}`);

    expect(countRes.body.unreadCount).toBe(0);
  });

  it('6. Unauthorized 3rd party user cannot access or mark read another user\'s notification', async () => {
    const res = await request(app)
      .patch(`/api/v1/notifications/${sellerNotificationId}/read`)
      .set('Authorization', `Bearer ${thirdPartyToken}`);

    expect(res.statusCode).toBe(403);
    expect(res.body.success).toBe(false);
  });

  it('7. DELETE /:id deletes a single notification for the authorized recipient', async () => {
    const delRes = await request(app)
      .delete(`/api/v1/notifications/${sellerNotificationId}`)
      .set('Authorization', `Bearer ${sellerToken}`);

    expect(delRes.statusCode).toBe(200);
    expect(delRes.body.success).toBe(true);

    // Verify it is gone
    const checkRes = await request(app)
      .get('/api/v1/notifications')
      .set('Authorization', `Bearer ${sellerToken}`);

    const stillExists = checkRes.body.data.some(n => n._id.toString() === sellerNotificationId.toString());
    expect(stillExists).toBe(false);
  });
});
