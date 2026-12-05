const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const {
  registerSchema,
  changePasswordSchema,
} = require('../src/validators/auth.validator');
const { submitRatingSchema } = require('../src/validators/rating.validator');
const { listUsersQuerySchema } = require('../src/validators/admin.validator');

describe('Validation Schemas', () => {
  it('accepts valid registration payload', () => {
    const result = registerSchema.safeParse({
      name: 'Mohit Kumar Sharma Demo',
      email: 'Mohit.Demo@Example.COM',
      address: '42 Malviya Nagar, Jaipur',
      password: 'Mohit@123',
    });

    assert.equal(result.success, true);
    assert.equal(result.data.email, 'mohit.demo@example.com');
  });

  it('rejects name shorter than 20 characters', () => {
    const result = registerSchema.safeParse({
      name: 'Short Name',
      email: 'valid@example.com',
      address: 'Jaipur',
      password: 'Mohit@123',
    });

    assert.equal(result.success, false);
    assert.match(result.error.issues[0].message, /at least 20/i);
  });

  it('rejects name longer than 60 characters', () => {
    const result = registerSchema.safeParse({
      name: 'A'.repeat(61),
      email: 'valid@example.com',
      address: 'Jaipur',
      password: 'Mohit@123',
    });

    assert.equal(result.success, false);
    assert.match(result.error.issues[0].message, /60/);
  });

  it('rejects address longer than 400 characters', () => {
    const result = registerSchema.safeParse({
      name: 'Valid Full Name Twenty Chars',
      email: 'valid@example.com',
      address: 'B'.repeat(401),
      password: 'Mohit@123',
    });

    assert.equal(result.success, false);
    assert.match(result.error.issues[0].message, /400/);
  });

  it('enforces password rules (8-16 chars, uppercase, special char)', () => {
    const tooShort = changePasswordSchema.safeParse({
      currentPassword: 'Old@1234',
      newPassword: 'Ab@1',
    });
    assert.equal(tooShort.success, false);

    const noUppercase = changePasswordSchema.safeParse({
      currentPassword: 'Old@1234',
      newPassword: 'lowercase@123',
    });
    assert.equal(noUppercase.success, false);

    const noSpecial = changePasswordSchema.safeParse({
      currentPassword: 'Old@1234',
      newPassword: 'Password123',
    });
    assert.equal(noSpecial.success, false);

    const valid = changePasswordSchema.safeParse({
      currentPassword: 'Old@1234',
      newPassword: 'Mohit@123',
    });
    assert.equal(valid.success, true);
  });

  it('accepts only integer ratings from 1 to 5', () => {
    assert.equal(
      submitRatingSchema.safeParse({ storeId: 1, rating: 5 }).success,
      true
    );
    assert.equal(
      submitRatingSchema.safeParse({ storeId: 1, rating: 0 }).success,
      false
    );
    assert.equal(
      submitRatingSchema.safeParse({ storeId: 1, rating: 6 }).success,
      false
    );
    assert.equal(
      submitRatingSchema.safeParse({ storeId: 1, rating: 3.5 }).success,
      false
    );
  });

  it('sanitizes and validates admin user query parameters', () => {
    const result = listUsersQuerySchema.safeParse({
      name: '  mohit  ',
      role: 'USER',
      sortBy: 'name',
      order: 'asc',
      page: '2',
      limit: '15',
    });
    assert.equal(result.success, true);
    assert.equal(result.data.name, 'mohit');
    assert.equal(result.data.page, 2);
    assert.equal(result.data.limit, 15);

    const invalidSort = listUsersQuerySchema.safeParse({
      sortBy: 'password',
    });
    assert.equal(invalidSort.success, false);
  });
});
