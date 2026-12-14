import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import app from '../server.js';
import { connectDB, disconnectDB } from '../config/db.js';
import Animal from '../models/Animal.js';
import User from '../models/User.js';

describe('Phase 4.8: Buyer-Seller Inquiry & Communication Tests', () => {
  let sellerToken = '';
  let sellerId = '';
  let buyerToken = '';
  let buyerId = '';
  let thirdPartyToken = '';
  let sampleAnimalId = '';
  let createdInquiryId = '';

  beforeAll(async () => {
    process.env.NODE_ENV = 'test';
    await connectDB();

    // 1. Login existing seed seller (Ramesh Yadav)
    const sellerLogin = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'ramesh.yadav@example.com', password: 'Seller@123' });
    sellerToken = sellerLogin.body.token;
    sellerId = sellerLogin.body.user._id || sellerLogin.body.user.id;

    // 2. Login existing seed buyer (Suresh Kumar)
    const buyerLogin = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'suresh.kumar@example.com', password: 'Buyer@123' });
    buyerToken = buyerLogin.body.token;
    buyerId = buyerLogin.body.user._id || buyerLogin.body.user.id;

    // 3. Register a 3rd party user to test access control / authorization boundaries
    const randomSuffix = Date.now();
    const thirdPartyRes = await request(app)
      .post('/api/v1/auth/register')
      .send({
        fullName: 'Third Party User',
        email: `unauthorized_${randomSuffix}@example.com`,
        mobile: `97${Math.floor(10000000 + Math.random() * 90000000)}`,
        password: 'Password@123',
        confirmPassword: 'Password@123',
        role: 'buyer'
      });
    thirdPartyToken = thirdPartyRes.body.token;

    // 4. Find an animal owned by the seller
    const animal = await Animal.findOne({ seller: sellerId });
    if (animal) {
      sampleAnimalId = animal._id.toString();
    } else {
      // Create animal if none exists
      const newAnimal = await Animal.create({
        seller: sellerId,
        title: 'High Milk Sahiwal Cow',
        category: 'Cow',
        breed: 'Sahiwal',
        price: 75000,
        age: 4,
        gender: 'Female',
        status: 'available',
        milkProducing: true,
        dailyMilkProduction: 18,
        location: { state: 'Punjab', district: 'Ludhiana', city: 'Khanna' }
      });
      sampleAnimalId = newAnimal._id.toString();
    }
  }, 30000);

  afterAll(async () => {
    await disconnectDB();
  });

  it('1. Buyer should successfully submit an inquiry with offer price and message', async () => {
    const res = await request(app)
      .post('/api/v1/messages')
      .set('Authorization', `Bearer ${buyerToken}`)
      .send({
        animal: sampleAnimalId,
        content: `I am interested in this cow for my dairy farm. Timestamp: ${Date.now()}`,
        phone: '9876543210',
        offerPrice: 70000
      });

    expect(res.statusCode).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.status).toBe('pending');
    expect(res.body.data.offerPrice).toBe(70000);
    expect(res.body.data.buyer).toBeDefined();
    expect(res.body.data.seller).toBeDefined();
    createdInquiryId = res.body.data._id;
  });

  it('2. Seller should NOT be able to submit an inquiry for their own animal listing', async () => {
    const res = await request(app)
      .post('/api/v1/messages')
      .set('Authorization', `Bearer ${sellerToken}`)
      .send({
        animal: sampleAnimalId,
        content: 'Trying to inquire my own cow',
        phone: '9812345678',
        offerPrice: 60000
      });

    expect(res.statusCode).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toMatch(/own livestock|cannot send an inquiry/i);
  });

  it('3. Duplicate spam inquiry within 30 seconds should be rejected with 409', async () => {
    const duplicateMessage = `Spam check test message ${Date.now()}`;
    // First inquiry
    const firstRes = await request(app)
      .post('/api/v1/messages')
      .set('Authorization', `Bearer ${buyerToken}`)
      .send({
        animal: sampleAnimalId,
        content: duplicateMessage,
        phone: '9876543210',
        offerPrice: 72000
      });
    expect(firstRes.statusCode).toBe(201);

    // Immediate duplicate inquiry
    const secondRes = await request(app)
      .post('/api/v1/messages')
      .set('Authorization', `Bearer ${buyerToken}`)
      .send({
        animal: sampleAnimalId,
        content: duplicateMessage,
        phone: '9876543210',
        offerPrice: 72000
      });

    expect(secondRes.statusCode).toBe(409);
    expect(secondRes.body.success).toBe(false);
    expect(secondRes.body.message).toMatch(/duplicate/i);
  });

  it('4. Seller should fetch inquiries and see the received inquiry', async () => {
    const res = await request(app)
      .get('/api/v1/messages/seller/inquiries')
      .set('Authorization', `Bearer ${sellerToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data)).toBe(true);
    const target = res.body.data.find((inq) => inq._id === createdInquiryId);
    expect(target).toBeDefined();
    expect(target.status).toBe('pending');
  });

  it('5. Seller responds to the inquiry: status should auto-advance to "responded"', async () => {
    const res = await request(app)
      .post(`/api/v1/messages/${createdInquiryId}/reply`)
      .set('Authorization', `Bearer ${sellerToken}`)
      .send({
        message: 'Namaste! Yes, the cow is available. You are welcome to visit our farm for milking inspection.'
      });

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.status).toBe('responded');
    expect(res.body.data.replies.length).toBe(1);
    expect(res.body.data.replies[0].senderRole).toBe('seller');
    expect(res.body.data.replies[0].message).toContain('milking inspection');
  });

  it('6. Buyer should view inquiries and see the seller response in conversation thread', async () => {
    const res = await request(app)
      .get('/api/v1/messages/buyer/inquiries')
      .set('Authorization', `Bearer ${buyerToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    const target = res.body.data.find((inq) => inq._id === createdInquiryId);
    expect(target).toBeDefined();
    expect(target.status).toBe('responded');
    expect(target.replies.length).toBe(1);
    expect(target.replies[0].senderRole).toBe('seller');
  });

  it('7. Buyer replies back with follow-up message in the same inquiry thread', async () => {
    const res = await request(app)
      .post(`/api/v1/messages/${createdInquiryId}/reply`)
      .set('Authorization', `Bearer ${buyerToken}`)
      .send({
        message: 'Thank you! I will arrive on Saturday morning at 7:00 AM for morning milking.'
      });

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.replies.length).toBe(2);
    expect(res.body.data.replies[1].senderRole).toBe('buyer');
    expect(res.body.data.replies[1].message).toContain('Saturday morning');
  });

  it('8. Status can be updated to "accepted" and "closed"', async () => {
    // Seller accepts the deal
    const acceptRes = await request(app)
      .patch(`/api/v1/messages/${createdInquiryId}/status`)
      .set('Authorization', `Bearer ${sellerToken}`)
      .send({ status: 'accepted' });

    expect(acceptRes.statusCode).toBe(200);
    expect(acceptRes.body.data.status).toBe('accepted');

    // Buyer closes the inquiry
    const closeRes = await request(app)
      .patch(`/api/v1/messages/${createdInquiryId}/status`)
      .set('Authorization', `Bearer ${buyerToken}`)
      .send({ status: 'closed' });

    expect(closeRes.statusCode).toBe(200);
    expect(closeRes.body.data.status).toBe('closed');
  });

  it('9. Unauthorized 3rd party user should get 403 when trying to reply to or change inquiry status', async () => {
    // 3rd party tries to reply
    const replyRes = await request(app)
      .post(`/api/v1/messages/${createdInquiryId}/reply`)
      .set('Authorization', `Bearer ${thirdPartyToken}`)
      .send({ message: 'I am an intruder trying to hijack this chat' });

    expect(replyRes.statusCode).toBe(403);
    expect(replyRes.body.success).toBe(false);

    // 3rd party tries to update status
    const statusRes = await request(app)
      .patch(`/api/v1/messages/${createdInquiryId}/status`)
      .set('Authorization', `Bearer ${thirdPartyToken}`)
      .send({ status: 'accepted' });

    expect(statusRes.statusCode).toBe(403);
    expect(statusRes.body.success).toBe(false);
  });
});
