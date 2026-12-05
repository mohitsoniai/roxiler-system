const express = require('express');
const ratingController = require('../controllers/rating.controller');
const { requireAuth, requireRole } = require('../middleware/auth.middleware');
const validate = require('../middleware/validate.middleware');
const { idParamSchema } = require('../validators/common.validator');
const {
  submitRatingSchema,
  updateRatingSchema,
} = require('../validators/rating.validator');

const router = express.Router();

router.use(requireAuth, requireRole('USER'));

router.get('/my', ratingController.getMyRatings);
router.post('/', validate(submitRatingSchema), ratingController.submitRating);
router.put(
  '/:id',
  validate(idParamSchema, 'params'),
  validate(updateRatingSchema),
  ratingController.updateRating
);

module.exports = router;
