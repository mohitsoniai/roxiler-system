const asyncHandler = require('../utils/asyncHandler');
const adminService = require('../services/admin.service');

const getStats = asyncHandler(async (req, res) => {
  const stats = await adminService.getDashboardStats();
  res.status(200).json({
    success: true,
    data: stats,
  });
});

const createUser = asyncHandler(async (req, res) => {
  const user = await adminService.createUser(req.body);
  res.status(201).json({
    success: true,
    message: 'User created successfully',
    data: { user },
  });
});

const listUsers = asyncHandler(async (req, res) => {
  const result = await adminService.listUsers(req.query);
  res.status(200).json({
    success: true,
    data: result,
  });
});

const getUserById = asyncHandler(async (req, res) => {
  const user = await adminService.getUserById(req.params.id);
  res.status(200).json({
    success: true,
    data: { user },
  });
});

const createStore = asyncHandler(async (req, res) => {
  const store = await adminService.createStore(req.body);
  res.status(201).json({
    success: true,
    message: 'Store created successfully',
    data: { store },
  });
});

const listStores = asyncHandler(async (req, res) => {
  const result = await adminService.listAdminStores(req.query);
  res.status(200).json({
    success: true,
    data: result,
  });
});

module.exports = {
  getStats,
  createUser,
  listUsers,
  getUserById,
  createStore,
  listStores,
};
