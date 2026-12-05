const bcrypt = require('bcryptjs');
const prisma = require('../config/prisma');
const ApiError = require('../utils/ApiError');
const { publicUserSelect } = require('./auth.service');
const { getStoreRatingAggregates, listStores } = require('./store.service');

const SALT_ROUNDS = 10;

const getDashboardStats = async () => {
  const [totalUsers, totalStores, totalRatings] = await Promise.all([
    prisma.user.count(),
    prisma.store.count(),
    prisma.rating.count(),
  ]);

  return {
    totalUsers,
    totalStores,
    totalRatings,
  };
};

const createUser = async ({ name, email, password, address, role }) => {
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    throw new ApiError(409, 'An account with this email already exists');
  }

  const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

  const user = await prisma.user.create({
    data: {
      name,
      email,
      password: hashedPassword,
      address,
      role,
    },
    select: publicUserSelect,
  });

  return user;
};

const listUsers = async (query) => {
  const { name, email, address, role, search, sortBy, order, page, limit } = query;
  const andConditions = [];

  if (search) {
    andConditions.push({
      OR: [
        { name: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
        { address: { contains: search, mode: 'insensitive' } },
      ],
    });
  }

  if (name) {
    andConditions.push({ name: { contains: name, mode: 'insensitive' } });
  }
  if (email) {
    andConditions.push({ email: { contains: email, mode: 'insensitive' } });
  }
  if (address) {
    andConditions.push({ address: { contains: address, mode: 'insensitive' } });
  }
  if (role) {
    andConditions.push({ role });
  }

  const where = andConditions.length > 0 ? { AND: andConditions } : {};
  const skip = (page - 1) * limit;

  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where,
      orderBy: { [sortBy]: order },
      skip,
      take: limit,
      select: publicUserSelect,
    }),
    prisma.user.count({ where }),
  ]);

  return {
    users,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
};

const getUserById = async (userId) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: publicUserSelect,
  });

  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  if (user.role !== 'STORE_OWNER') {
    return user;
  }

  const ownedStores = await prisma.store.findMany({
    where: { ownerId: user.id },
    orderBy: { createdAt: 'asc' },
    select: {
      id: true,
      name: true,
      email: true,
      address: true,
      createdAt: true,
    },
  });

  const storeIds = ownedStores.map((s) => s.id);
  const [ratingMap, ownerAggregate] = await Promise.all([
    getStoreRatingAggregates(storeIds),
    storeIds.length
      ? prisma.rating.aggregate({
          where: { storeId: { in: storeIds } },
          _avg: { rating: true },
          _count: { rating: true },
        })
      : Promise.resolve({ _avg: { rating: null }, _count: { rating: 0 } }),
  ]);

  const stores = ownedStores.map((store) => {
    const stats = ratingMap.get(store.id) || {
      averageRating: null,
      totalRatings: 0,
    };
    return {
      ...store,
      averageRating: stats.averageRating,
      totalRatings: stats.totalRatings,
    };
  });

  return {
    ...user,
    storeRating:
      ownerAggregate._avg.rating !== null
        ? Number(ownerAggregate._avg.rating.toFixed(2))
        : null,
    totalStoreRatings: ownerAggregate._count.rating,
    stores,
  };
};

const createStore = async ({ name, email, address, ownerId }) => {
  const existingStore = await prisma.store.findUnique({ where: { email } });
  if (existingStore) {
    throw new ApiError(409, 'A store with this email already exists');
  }

  if (ownerId !== null && ownerId !== undefined) {
    const owner = await prisma.user.findUnique({
      where: { id: ownerId },
      select: { id: true, role: true },
    });

    if (!owner) {
      throw new ApiError(404, 'Selected store owner was not found');
    }

    if (owner.role !== 'STORE_OWNER') {
      throw new ApiError(
        400,
        'Assigned owner must have the STORE_OWNER role'
      );
    }
  }

  const store = await prisma.store.create({
    data: {
      name,
      email,
      address,
      ownerId: ownerId ?? null,
    },
    select: {
      id: true,
      name: true,
      email: true,
      address: true,
      ownerId: true,
      createdAt: true,
      updatedAt: true,
      owner: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
  });

  return {
    ...store,
    averageRating: null,
    totalRatings: 0,
  };
};

const listAdminStores = async (query) => {
  return listStores(query, { includeOwner: true, currentUserId: null });
};

module.exports = {
  getDashboardStats,
  createUser,
  listUsers,
  getUserById,
  createStore,
  listAdminStores,
};
