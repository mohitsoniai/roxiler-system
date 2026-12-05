const asyncHandler = require('../utils/asyncHandler');
const storeService = require('../services/store.service');

const listStores = asyncHandler(async (req, res) => {
  const result = await storeService.listStores(req.query, {
    includeOwner: false,
    currentUserId: req.user.id,
  });

  res.status(200).json({
    success: true,
    data: result,
  });
});

const getStoreById = asyncHandler(async (req, res) => {
  const store = await storeService.getStoreById(req.params.id, req.user.id);
  res.status(200).json({
    success: true,
    data: { store },
  });
});

module.exports = {
  listStores,
  getStoreById,
};
