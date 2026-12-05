process.env.NODE_ENV = 'test';
process.env.DATABASE_URL =
  process.env.DATABASE_URL ||
  'postgresql://postgres:placeholder@localhost:5432/store_rating_db?schema=public';
process.env.JWT_SECRET =
  process.env.JWT_SECRET || 'test_jwt_secret_key_for_unit_tests_only_12345';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const app = require('../src/app');
const prisma = require('../src/config/prisma');
const { signToken } = require('../src/utils/jwt');

describe('Express App, Auth & Authorization Middleware Unit Tests', () => {
  it('returns 200 on GET /api/health', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.message, 'Store Rating API is healthy');
  });

  it('returns consistent 404 JSON for unknown routes', async () => {
    const res = await request(app).get('/api/unknown-endpoint');
    assert.equal(res.status, 404);
    assert.equal(res.body.success, false);
    assert.match(res.body.message, /Route not found/);
  });

  it('returns 401 when authorization header is missing or malformed', async () => {
    const missingRes = await request(app).get('/api/auth/me');
    assert.equal(missingRes.status, 401);
    assert.equal(missingRes.body.success, false);

    const invalidRes = await request(app)
      .get('/api/auth/me')
      .set('Authorization', 'Bearer invalid.jwt.token');
    assert.equal(invalidRes.status, 401);
    assert.equal(invalidRes.body.success, false);
  });

  it('returns 400 with field errors when register payload fails validation', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Too Short',
      email: 'not-an-email',
      address: '',
      password: 'weak',
    });
    assert.equal(res.status, 400);
    assert.equal(res.body.success, false);
    assert.ok(Array.isArray(res.body.errors));
    assert.ok(res.body.errors.length >= 3);
  });

  it('enforces role-based access control (403) using stubbed user lookup', async () => {
    const originalFindUnique = prisma.user.findUnique;
    prisma.user.findUnique = async ({ where }) => ({
      id: where.id,
      name: 'Normal User Stub Account Name',
      email: 'stubuser@example.com',
      address: '123 Stub Street',
      role: 'USER',
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    try {
      const userToken = signToken({ id: 99, role: 'USER' });

      const adminRes = await request(app)
        .get('/api/admin/stats')
        .set('Authorization', `Bearer ${userToken}`);
      assert.equal(adminRes.status, 403);
      assert.equal(adminRes.body.success, false);

      const ownerRes = await request(app)
        .get('/api/owner/dashboard')
        .set('Authorization', `Bearer ${userToken}`);
      assert.equal(ownerRes.status, 403);
      assert.equal(ownerRes.body.success, false);
    } finally {
      prisma.user.findUnique = originalFindUnique;
    }
  });
});
