const prisma = require('../config/prisma');
const ApiError = require('../utils/ApiError');
const { getStoreRatingAggregates } = require('./store.service');

const getStoreRatingSummary = async (storeId) => {
  const ratingMap = await getStoreRatingAggregates([storeId]);
  return (
    ratingMap.get(storeId) || {
      averageRating: null,
      totalRatings: 0,
    }
  );
};

const submitRating = async (userId, { storeId, rating }) => {
  const store = await prisma.store.findUnique({
    where: { id: storeId },
    select: { id: true, name: true },
  });

  if (!store) {
    throw new ApiError(404, 'Store not found');
  }

  const existingRating = await prisma.rating.findUnique({
    where: {
      userId_storeId: { userId, storeId },
    },
  });

  if (existingRating) {
    throw new ApiError(
      409,
      'You have already rated this store. Please edit your existing rating.'
    );
  }

  const created = await prisma.rating.create({
    data: {
      userId,
      storeId,
      rating,
    },
    select: {
      id: true,
      userId: true,
      storeId: true,
      rating: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  const storeSummary = await getStoreRatingSummary(storeId);

  return {
    rating: created,
    storeSummary,
  };
};

const updateRating = async (userId, ratingId, { rating }) => {
  const existingRating = await prisma.rating.findUnique({
    where: { id: ratingId },
  });

  if (!existingRating) {
    throw new ApiError(404, 'Rating not found');
  }

  if (existingRating.userId !== userId) {
    throw new ApiError(403, 'You can only update your own ratings');
  }

  const updated = await prisma.rating.update({
    where: { id: ratingId },
    data: { rating },
    select: {
      id: true,
      userId: true,
      storeId: true,
      rating: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  const storeSummary = await getStoreRatingSummary(existingRating.storeId);

  return {
    rating: updated,
    storeSummary,
  };
};

const getMyRatings = async (userId) => {
  const ratings = await prisma.rating.findMany({
    where: { userId },
    orderBy: { updatedAt: 'desc' },
    select: {
      id: true,
      storeId: true,
      rating: true,
      createdAt: true,
      updatedAt: true,
      store: {
        select: {
          id: true,
          name: true,
          email: true,
          address: true,
        },
      },
    },
  });

  const storeIds = ratings.map((r) => r.storeId);
  const ratingMap = await getStoreRatingAggregates(storeIds);

  return ratings.map((item) => {
    const stats = ratingMap.get(item.storeId) || {
      averageRating: null,
      totalRatings: 0,
    };
    return {
      ...item,
      store: {
        ...item.store,
        averageRating: stats.averageRating,
        totalRatings: stats.totalRatings,
      },
    };
  });
};

module.exports = {
  submitRating,
  updateRating,
  getMyRatings,
};
