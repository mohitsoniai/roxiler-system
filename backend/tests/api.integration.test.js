process.env.NODE_ENV = 'test';
require('dotenv').config();

const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const app = require('../src/app');
const prisma = require('../src/config/prisma');

const runSuffix = Date.now();
const createdUserEmails = [];
const createdStoreEmails = [];

describe('Store Rating API Integration Tests', () => {
  let adminToken;
  let ownerToken;
  let userToken;
  let userId;
  let ownerId;
  let storeId;
  let ratingId;

  before(async () => {
    await prisma.$connect();
  });

  after(async () => {
    if (createdStoreEmails.length > 0) {
      await prisma.store.deleteMany({
        where: { email: { in: createdStoreEmails } },
      });
    }
    if (createdUserEmails.length > 0) {
      await prisma.user.deleteMany({
        where: { email: { in: createdUserEmails } },
      });
    }
    await prisma.$disconnect();
  });

  it('logs in seeded admin and fetches dashboard stats', async () => {
    const loginRes = await request(app).post('/api/auth/login').send({
      email: 'admin@example.com',
      password: 'Admin@123',
    });

    assert.equal(loginRes.status, 200);
    assert.equal(loginRes.body.success, true);
    assert.equal(loginRes.body.data.user.role, 'ADMIN');
    assert.equal(loginRes.body.data.user.password, undefined);
    adminToken = loginRes.body.data.token;

    const statsRes = await request(app)
      .get('/api/admin/stats')
      .set('Authorization', `Bearer ${adminToken}`);

    assert.equal(statsRes.status, 200);
    assert.equal(typeof statsRes.body.data.totalUsers, 'number');
    assert.equal(typeof statsRes.body.data.totalStores, 'number');
    assert.equal(typeof statsRes.body.data.totalRatings, 'number');
  });

  it('rejects unauthenticated and unauthorized access', async () => {
    const unauthRes = await request(app).get('/api/admin/stats');
    assert.equal(unauthRes.status, 401);

    const invalidLogin = await request(app).post('/api/auth/login').send({
      email: 'admin@example.com',
      password: 'WrongPassword@1',
    });
    assert.equal(invalidLogin.status, 401);
    assert.equal(invalidLogin.body.success, false);
  });

  it('registers a normal user, enforces validation, and blocks admin access', async () => {
    const invalidSignup = await request(app).post('/api/auth/register').send({
      name: 'Too Short',
      email: `bad_${runSuffix}@example.com`,
      address: 'Jaipur',
      password: 'weak',
    });
    assert.equal(invalidSignup.status, 400);

    const email = `test_user_${runSuffix}@example.com`;
    createdUserEmails.push(email);

    const signupRes = await request(app).post('/api/auth/register').send({
      name: 'Integration Test Normal User',
      email,
      address: '101 Test Avenue, Jaipur',
      password: 'TestUser@123',
    });

    assert.equal(signupRes.status, 201);
    assert.equal(signupRes.body.data.user.role, 'USER');
    assert.equal(signupRes.body.data.user.password, undefined);
    userToken = signupRes.body.data.token;
    userId = signupRes.body.data.user.id;

    const forbiddenAdminRes = await request(app)
      .get('/api/admin/users')
      .set('Authorization', `Bearer ${userToken}`);
    assert.equal(forbiddenAdminRes.status, 403);
  });

  it('allows admin to create a store owner and store, and prevents duplicate ratings', async () => {
    const ownerEmail = `test_owner_${runSuffix}@example.com`;
    const storeEmail = `test_store_${runSuffix}@example.com`;
    createdUserEmails.push(ownerEmail);
    createdStoreEmails.push(storeEmail);

    const ownerRes = await request(app)
      .post('/api/admin/users')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Integration Test Store Owner',
        email: ownerEmail,
        address: '202 Market Street, Jaipur',
        password: 'TestOwner@12',
        role: 'STORE_OWNER',
      });

    assert.equal(ownerRes.status, 201);
    ownerId = ownerRes.body.data.user.id;

    const storeRes = await request(app)
      .post('/api/admin/stores')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Integration Test Coffee Roastery',
        email: storeEmail,
        address: '303 Pink City Lane, Jaipur',
        ownerId,
      });

    assert.equal(storeRes.status, 201);
    storeId = storeRes.body.data.store.id;

    // Login as the new store owner
    const ownerLoginRes = await request(app).post('/api/auth/login').send({
      email: ownerEmail,
      password: 'TestOwner@12',
    });
    assert.equal(ownerLoginRes.status, 200);
    ownerToken = ownerLoginRes.body.data.token;

    // Normal user searches for the store
    const searchRes = await request(app)
      .get('/api/stores')
      .query({ search: 'Integration Test Coffee' })
      .set('Authorization', `Bearer ${userToken}`);

    assert.equal(searchRes.status, 200);
    assert.equal(searchRes.body.data.stores.length, 1);
    assert.equal(searchRes.body.data.stores[0].myRating, null);

    // Normal user submits rating
    const rateRes = await request(app)
      .post('/api/ratings')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ storeId, rating: 4 });

    assert.equal(rateRes.status, 201);
    assert.equal(rateRes.body.data.rating.rating, 4);
    assert.equal(rateRes.body.data.storeSummary.averageRating, 4);
    ratingId = rateRes.body.data.rating.id;

    // Duplicate rating should fail with 409
    const dupRateRes = await request(app)
      .post('/api/ratings')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ storeId, rating: 5 });
    assert.equal(dupRateRes.status, 409);

    // Modify existing rating
    const updateRateRes = await request(app)
      .put(`/api/ratings/${ratingId}`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ rating: 5 });
    assert.equal(updateRateRes.status, 200);
    assert.equal(updateRateRes.body.data.rating.rating, 5);
    assert.equal(updateRateRes.body.data.storeSummary.averageRating, 5);

    // Store owner sees only their store's ratings
    const ownerDashRes = await request(app)
      .get('/api/owner/dashboard')
      .set('Authorization', `Bearer ${ownerToken}`);
    assert.equal(ownerDashRes.status, 200);
    assert.equal(ownerDashRes.body.data.averageRating, 5);
    assert.equal(ownerDashRes.body.data.totalRatings, 1);

    const ownerRatingsRes = await request(app)
      .get('/api/owner/ratings')
      .set('Authorization', `Bearer ${ownerToken}`);
    assert.equal(ownerRatingsRes.status, 200);
    assert.equal(ownerRatingsRes.body.data.ratings.length, 1);
    assert.equal(ownerRatingsRes.body.data.ratings[0].userId, userId);

    // Admin views store owner details including store rating
    const ownerDetailsRes = await request(app)
      .get(`/api/admin/users/${ownerId}`)
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(ownerDetailsRes.status, 200);
    assert.equal(ownerDetailsRes.body.data.user.storeRating, 5);
  });

  it('allows user to update password and login with new password', async () => {
    const email = `test_user_${runSuffix}@example.com`;
    const pwdRes = await request(app)
      .put('/api/auth/password')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        currentPassword: 'TestUser@123',
        newPassword: 'Updated@123',
      });

    assert.equal(pwdRes.status, 200);

    const newLoginRes = await request(app).post('/api/auth/login').send({
      email,
      password: 'Updated@123',
    });
    assert.equal(newLoginRes.status, 200);
  });
});
