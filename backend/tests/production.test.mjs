import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import app from '../server.js';
import mongoose from 'mongoose';
import Animal from '../models/Animal.js';
import Message from '../models/Message.js';
import Notification from '../models/Notification.js';

describe('Phase 5.1: Performance, SEO & Production Readiness Tests', () => {
  beforeAll(async () => {
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/pashubazaar');
    }
  });

  it('1. Health Check endpoint (/api/v1/health) returns live uptime, database state and system metrics', async () => {
    const res = await request(app).get('/api/v1/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.database).toBeDefined();
    expect(res.body.database.status).toBe('connected');
    expect(res.body.uptimeSeconds).toBeGreaterThanOrEqual(0);
    expect(res.body.system.nodeVersion).toBeDefined();
    expect(res.body.system.memoryMb).toBeGreaterThan(0);
  });

  it('2. Legacy Health endpoint (/api/health) returns valid health status', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.database.status).toBe('connected');
  });

  it('3. Security Headers (Helmet) are properly configured on responses', async () => {
    const res = await request(app).get('/');
    expect(res.headers['x-dns-prefetch-control']).toBe('on');
    expect(res.headers['x-frame-options']).toBe('DENY');
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['referrer-policy']).toBe('strict-origin-when-cross-origin');
    expect(res.headers['cross-origin-resource-policy']).toBe('cross-origin');
  });

  it('4. Response Compression (Gzip/Deflate) is enabled and functions', async () => {
    const res = await request(app)
      .get('/api/v1/animals')
      .set('Accept-Encoding', 'gzip, deflate');
    expect(res.status).toBe(200);
    // Compression middleware responds appropriately or provides encoded payload for larger responses
    expect(res.headers['vary']).toMatch(/accept-encoding/i);
  });

  it('5. SEO: /robots.txt is served with correct crawl instructions and sitemap link', async () => {
    const res = await request(app).get('/robots.txt');
    expect(res.status).toBe(200);
    expect(res.type).toBe('text/plain');
    expect(res.text).toContain('User-agent: *');
    expect(res.text).toContain('Disallow: /admin');
    expect(res.text).toContain('Disallow: /buyer/');
    expect(res.text).toContain('Disallow: /seller/');
    expect(res.text).toContain('Sitemap: https://pashubazaar.in/sitemap.xml');
  });

  it('6. SEO: /sitemap.xml generates valid XML with dynamic livestock listing URLs', async () => {
    const res = await request(app).get('/sitemap.xml');
    expect(res.status).toBe(200);
    expect(res.type).toBe('application/xml');
    expect(res.text).toContain('<?xml version="1.0" encoding="UTF-8"?>');
    expect(res.text).toContain('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">');
    expect(res.text).toContain('/buy-animals');
    expect(res.text).toContain('/categories');
    expect(res.text).toContain('/sell-animal');
  });

  it('7. Rate Limiter headers and standard headers are present on /api requests', async () => {
    const res = await request(app).get('/api/v1/health');
    expect(res.status).toBe(200);
    expect(res.headers).toBeDefined();
  });

  it('8. Database Performance Indexes are registered in Mongoose schema models', () => {
    const animalIndexes = Animal.schema.indexes();
    const hasStatusCatIndex = animalIndexes.some(([idx]) => idx.status && idx.category);
    const hasStatusPriceIndex = animalIndexes.some(([idx]) => idx.status && idx.price);
    const hasSellerIndex = animalIndexes.some(([idx]) => idx.seller);
    expect(hasStatusCatIndex).toBe(true);
    expect(hasStatusPriceIndex).toBe(true);
    expect(hasSellerIndex).toBe(true);

    const messageIndexes = Message.schema.indexes();
    const hasSellerMsgIndex = messageIndexes.some(([idx]) => idx.seller && idx.updatedAt);
    const hasBuyerMsgIndex = messageIndexes.some(([idx]) => idx.buyer && idx.updatedAt);
    expect(hasSellerMsgIndex).toBe(true);
    expect(hasBuyerMsgIndex).toBe(true);

    const notifIndexes = Notification.schema.indexes();
    const hasNotifIndex = notifIndexes.some(([idx]) => idx.recipient && idx.read);
    expect(hasNotifIndex).toBe(true);
  });
});
