const express = require('express');
const storeController = require('../controllers/store.controller');
const { requireAuth } = require('../middleware/auth.middleware');
const validate = require('../middleware/validate.middleware');
const { idParamSchema } = require('../validators/common.validator');
const { listStoresQuerySchema } = require('../validators/store.validator');

const router = express.Router();

router.use(requireAuth);

router.get(
  '/',
  validate(listStoresQuerySchema, 'query'),
  storeController.listStores
);
router.get(
  '/:id',
  validate(idParamSchema, 'params'),
  storeController.getStoreById
);

module.exports = router;
