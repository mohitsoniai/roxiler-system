const express = require('express');
const adminController = require('../controllers/admin.controller');
const { requireAuth, requireRole } = require('../middleware/auth.middleware');
const validate = require('../middleware/validate.middleware');
const { idParamSchema } = require('../validators/common.validator');
const {
  createUserSchema,
  createStoreSchema,
  listUsersQuerySchema,
  listAdminStoresQuerySchema,
} = require('../validators/admin.validator');

const router = express.Router();

router.use(requireAuth, requireRole('ADMIN'));

router.get('/stats', adminController.getStats);
router.post('/users', validate(createUserSchema), adminController.createUser);
router.get(
  '/users',
  validate(listUsersQuerySchema, 'query'),
  adminController.listUsers
);
router.get(
  '/users/:id',
  validate(idParamSchema, 'params'),
  adminController.getUserById
);
router.post(
  '/stores',
  validate(createStoreSchema),
  adminController.createStore
);
router.get(
  '/stores',
  validate(listAdminStoresQuerySchema, 'query'),
  adminController.listStores
);

module.exports = router;
