const asyncHandler = require('../utils/asyncHandler');
const ownerService = require('../services/owner.service');

const getDashboard = asyncHandler(async (req, res) => {
  const result = await ownerService.getOwnerDashboard(req.user.id);
  res.status(200).json({
    success: true,
    data: result,
  });
});

const getRatings = asyncHandler(async (req, res) => {
  const result = await ownerService.getOwnerRatings(req.user.id, req.query);
  res.status(200).json({
    success: true,
    data: result,
  });
});

module.exports = {
  getDashboard,
  getRatings,
};
