const prisma = require('../config/prisma');
const { getStoreRatingAggregates } = require('./store.service');

const getOwnerDashboard = async (ownerId) => {
  const stores = await prisma.store.findMany({
    where: { ownerId },
    orderBy: { createdAt: 'asc' },
    select: {
      id: true,
      name: true,
      email: true,
      address: true,
      createdAt: true,
    },
  });

  if (stores.length === 0) {
    return {
      stores: [],
      primaryStore: null,
      averageRating: null,
      totalRatings: 0,
    };
  }

  const storeIds = stores.map((s) => s.id);
  const [ratingMap, aggregate] = await Promise.all([
    getStoreRatingAggregates(storeIds),
    prisma.rating.aggregate({
      where: { storeId: { in: storeIds } },
      _avg: { rating: true },
      _count: { rating: true },
    }),
  ]);

  const enrichedStores = stores.map((store) => {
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
    stores: enrichedStores,
    primaryStore: enrichedStores[0],
    averageRating:
      aggregate._avg.rating !== null
        ? Number(aggregate._avg.rating.toFixed(2))
        : null,
    totalRatings: aggregate._count.rating,
  };
};

const getOwnerRatings = async (ownerId, query) => {
  const { search, sortBy, order, page, limit } = query;
  const skip = (page - 1) * limit;

  const where = {
    store: {
      ownerId,
    },
    ...(search
      ? {
          OR: [
            { user: { name: { contains: search, mode: 'insensitive' } } },
            { user: { email: { contains: search, mode: 'insensitive' } } },
            { store: { name: { contains: search, mode: 'insensitive' } } },
          ],
        }
      : {}),
  };

  let orderBy;
  if (sortBy === 'userName') {
    orderBy = { user: { name: order } };
  } else if (sortBy === 'userEmail') {
    orderBy = { user: { email: order } };
  } else {
    orderBy = { [sortBy]: order };
  }

  const [ratings, total] = await Promise.all([
    prisma.rating.findMany({
      where,
      orderBy,
      skip,
      take: limit,
      select: {
        id: true,
        rating: true,
        createdAt: true,
        updatedAt: true,
        store: {
          select: {
            id: true,
            name: true,
          },
        },
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    }),
    prisma.rating.count({ where }),
  ]);

  return {
    ratings: ratings.map((item) => ({
      id: item.id,
      rating: item.rating,
      submittedAt: item.updatedAt,
      createdAt: item.createdAt,
      updatedAt: item.updatedAt,
      storeId: item.store.id,
      storeName: item.store.name,
      userId: item.user.id,
      userName: item.user.name,
      userEmail: item.user.email,
    })),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
};

module.exports = {
  getOwnerDashboard,
  getOwnerRatings,
};
