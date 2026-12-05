const express = require('express');
const ownerController = require('../controllers/owner.controller');
const { requireAuth, requireRole } = require('../middleware/auth.middleware');
const validate = require('../middleware/validate.middleware');
const { ownerRatingsQuerySchema } = require('../validators/store.validator');

const router = express.Router();

router.use(requireAuth, requireRole('STORE_OWNER'));

router.get('/dashboard', ownerController.getDashboard);
router.get(
  '/ratings',
  validate(ownerRatingsQuerySchema, 'query'),
  ownerController.getRatings
);

module.exports = router;
