const asyncHandler = require('../utils/asyncHandler');
const ratingService = require('../services/rating.service');

const submitRating = asyncHandler(async (req, res) => {
  const result = await ratingService.submitRating(req.user.id, req.body);
  res.status(201).json({
    success: true,
    message: 'Rating submitted successfully',
    data: result,
  });
});

const updateRating = asyncHandler(async (req, res) => {
  const result = await ratingService.updateRating(
    req.user.id,
    req.params.id,
    req.body
  );
  res.status(200).json({
    success: true,
    message: 'Rating updated successfully',
    data: result,
  });
});

const getMyRatings = asyncHandler(async (req, res) => {
  const ratings = await ratingService.getMyRatings(req.user.id);
  res.status(200).json({
    success: true,
    data: { ratings },
  });
});

module.exports = {
  submitRating,
  updateRating,
  getMyRatings,
};
