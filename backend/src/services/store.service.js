const prisma = require('../config/prisma');
const ApiError = require('../utils/ApiError');

/**
 * Computes averageRating and totalRatings dynamically for a list of store IDs.
 */
const getStoreRatingAggregates = async (storeIds) => {
  if (!storeIds.length) {
    return new Map();
  }

  const aggregates = await prisma.rating.groupBy({
    by: ['storeId'],
    where: { storeId: { in: storeIds } },
    _avg: { rating: true },
    _count: { rating: true },
  });

  const map = new Map();
  for (const row of aggregates) {
    map.set(row.storeId, {
      averageRating:
        row._avg.rating !== null ? Number(row._avg.rating.toFixed(2)) : null,
      totalRatings: row._count.rating,
    });
  }
  return map;
};

/**
 * Builds the Prisma `where` clause for store filtering/searching.
 */
const buildStoreWhere = ({ search, name, email, address }) => {
  const andConditions = [];

  if (search) {
    andConditions.push({
      OR: [
        { name: { contains: search, mode: 'insensitive' } },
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

  return andConditions.length > 0 ? { AND: andConditions } : {};
};

const listStores = async (query, options = {}) => {
  const { includeOwner = false, currentUserId = null } = options;
  const { page, limit, sortBy, order } = query;
  const where = buildStoreWhere(query);
  const skip = (page - 1) * limit;

  const storeSelect = {
    id: true,
    name: true,
    email: true,
    address: true,
    ownerId: true,
    createdAt: true,
    updatedAt: true,
    ...(includeOwner
      ? {
          owner: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        }
      : {}),
  };

  let stores;
  let total;

  if (sortBy === 'rating') {
    const matchingStores = await prisma.store.findMany({
      where,
      select: { id: true, name: true },
    });
    total = matchingStores.length;

    const ratingMap = await getStoreRatingAggregates(
      matchingStores.map((s) => s.id)
    );

    const sortedIds = matchingStores
      .sort((a, b) => {
        const ratingA = ratingMap.get(a.id)?.averageRating ?? -1;
        const ratingB = ratingMap.get(b.id)?.averageRating ?? -1;
        if (ratingA !== ratingB) {
          return order === 'asc' ? ratingA - ratingB : ratingB - ratingA;
        }
        return a.name.localeCompare(b.name);
      })
      .slice(skip, skip + limit)
      .map((s) => s.id);

    const fetchedStores = await prisma.store.findMany({
      where: { id: { in: sortedIds } },
      select: storeSelect,
    });

    const storeById = new Map(fetchedStores.map((s) => [s.id, s]));
    stores = sortedIds.map((id) => storeById.get(id)).filter(Boolean);
  } else {
    const [rows, count] = await Promise.all([
      prisma.store.findMany({
        where,
        orderBy: { [sortBy]: order },
        skip,
        take: limit,
        select: storeSelect,
      }),
      prisma.store.count({ where }),
    ]);
    stores = rows;
    total = count;
  }

  const storeIds = stores.map((s) => s.id);
  const [ratingMap, userRatings] = await Promise.all([
    getStoreRatingAggregates(storeIds),
    currentUserId && storeIds.length
      ? prisma.rating.findMany({
          where: {
            userId: currentUserId,
            storeId: { in: storeIds },
          },
          select: {
            id: true,
            storeId: true,
            rating: true,
            createdAt: true,
            updatedAt: true,
          },
        })
      : Promise.resolve([]),
  ]);

  const userRatingMap = new Map(userRatings.map((r) => [r.storeId, r]));

  const enrichedStores = stores.map((store) => {
    const stats = ratingMap.get(store.id) || {
      averageRating: null,
      totalRatings: 0,
    };
    const myRatingRecord = userRatingMap.get(store.id) || null;

    return {
      ...store,
      averageRating: stats.averageRating,
      totalRatings: stats.totalRatings,
      ...(currentUserId !== null ? { myRating: myRatingRecord } : {}),
    };
  });

  return {
    stores: enrichedStores,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
};

const getStoreById = async (storeId, currentUserId = null) => {
  const store = await prisma.store.findUnique({
    where: { id: storeId },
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

  if (!store) {
    throw new ApiError(404, 'Store not found');
  }

  const [ratingMap, myRating] = await Promise.all([
    getStoreRatingAggregates([store.id]),
    currentUserId
      ? prisma.rating.findUnique({
          where: {
            userId_storeId: {
              userId: currentUserId,
              storeId: store.id,
            },
          },
          select: {
            id: true,
            rating: true,
            createdAt: true,
            updatedAt: true,
          },
        })
      : Promise.resolve(null),
  ]);

  const stats = ratingMap.get(store.id) || {
    averageRating: null,
    totalRatings: 0,
  };

  return {
    ...store,
    averageRating: stats.averageRating,
    totalRatings: stats.totalRatings,
    myRating,
  };
};

module.exports = {
  getStoreRatingAggregates,
  listStores,
  getStoreById,
};
