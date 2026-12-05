require('dotenv').config();
const { PrismaClient, Role } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding Store Rating database...');

  const saltRounds = 10;
  const [
    adminPassword,
    userPassword,
    priyaPassword,
    arjunPassword,
    ownerPassword,
    owner2Password,
    owner3Password,
  ] = await Promise.all([
    bcrypt.hash('Admin@123', saltRounds),
    bcrypt.hash('User@1234', saltRounds),
    bcrypt.hash('Priya@123', saltRounds),
    bcrypt.hash('Arjun@123', saltRounds),
    bcrypt.hash('Owner@123', saltRounds),
    bcrypt.hash('Owner2@12', saltRounds),
    bcrypt.hash('Owner3@12', saltRounds),
  ]);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: {},
    create: {
      name: 'System Administrator Account',
      email: 'admin@example.com',
      password: adminPassword,
      address: '100 Central Plaza, MI Road, Jaipur, Rajasthan 302001',
      role: Role.ADMIN,
    },
  });

  const demoUser = await prisma.user.upsert({
    where: { email: 'user@example.com' },
    update: {},
    create: {
      name: 'Mohit Kumar Sharma Regular',
      email: 'user@example.com',
      password: userPassword,
      address: '42 Malviya Nagar, Sector 4, Jaipur, Rajasthan 302017',
      role: Role.USER,
    },
  });

  const priyaUser = await prisma.user.upsert({
    where: { email: 'priya.user@example.com' },
    update: {},
    create: {
      name: 'Priya Patel Normal Customer',
      email: 'priya.user@example.com',
      password: priyaPassword,
      address: '18 Vaishali Nagar, Queens Road, Jaipur, Rajasthan 302021',
      role: Role.USER,
    },
  });

  const arjunUser = await prisma.user.upsert({
    where: { email: 'arjun.user@example.com' },
    update: {},
    create: {
      name: 'Arjun Verma Verified Buyer',
      email: 'arjun.user@example.com',
      password: arjunPassword,
      address: '75 C-Scheme, Ashok Marg, Jaipur, Rajasthan 302001',
      role: Role.USER,
    },
  });

  const owner1 = await prisma.user.upsert({
    where: { email: 'owner@example.com' },
    update: {},
    create: {
      name: 'Vikram Singh Store Manager',
      email: 'owner@example.com',
      password: ownerPassword,
      address: '12 Johari Bazaar, Pink City, Jaipur, Rajasthan 302003',
      role: Role.STORE_OWNER,
    },
  });

  const owner2 = await prisma.user.upsert({
    where: { email: 'owner2@example.com' },
    update: {},
    create: {
      name: 'Ananya Gupta Retail Owner',
      email: 'owner2@example.com',
      password: owner2Password,
      address: '89 Raja Park, Lane 3, Jaipur, Rajasthan 302004',
      role: Role.STORE_OWNER,
    },
  });

  const owner3 = await prisma.user.upsert({
    where: { email: 'owner3@example.com' },
    update: {},
    create: {
      name: 'Rohan Mehta Boutique Owner',
      email: 'owner3@example.com',
      password: owner3Password,
      address: '204 Tonk Road, Bapu Nagar, Jaipur, Rajasthan 302015',
      role: Role.STORE_OWNER,
    },
  });

  const store1 = await prisma.store.upsert({
    where: { email: 'contact@sunrisecoffee.example.com' },
    update: {},
    create: {
      name: 'Sunrise Artisan Coffee Roasters',
      email: 'contact@sunrisecoffee.example.com',
      address: '14 Statue Circle, C-Scheme, Jaipur, Rajasthan 302001',
      ownerId: owner1.id,
    },
  });

  const store2 = await prisma.store.upsert({
    where: { email: 'hello@emeraldmarket.example.com' },
    update: {},
    create: {
      name: 'Emerald Valley Organic Market',
      email: 'hello@emeraldmarket.example.com',
      address: '56 Gaurav Tower Road, Malviya Nagar, Jaipur, Rajasthan 302017',
      ownerId: owner2.id,
    },
  });

  const store3 = await prisma.store.upsert({
    where: { email: 'support@apexelectronics.example.com' },
    update: {},
    create: {
      name: 'Apex Electronics & Gadgets Hub',
      email: 'support@apexelectronics.example.com',
      address: '88 Sansar Chandra Road, Sindhi Camp, Jaipur, Rajasthan 302001',
      ownerId: owner3.id,
    },
  });

  const store4 = await prisma.store.upsert({
    where: { email: 'care@heritagebooks.example.com' },
    update: {},
    create: {
      name: 'Jaipur Heritage Book & Tea Lounge',
      email: 'care@heritagebooks.example.com',
      address: '33 Hawa Mahal Road, Badi Chaupar, Jaipur, Rajasthan 302002',
      ownerId: owner3.id,
    },
  });

  const ratingsData = [
    { userId: demoUser.id, storeId: store1.id, rating: 5 },
    { userId: priyaUser.id, storeId: store1.id, rating: 4 },
    { userId: arjunUser.id, storeId: store1.id, rating: 4 },
    { userId: priyaUser.id, storeId: store2.id, rating: 5 },
    { userId: arjunUser.id, storeId: store2.id, rating: 3 },
    { userId: demoUser.id, storeId: store3.id, rating: 4 },
    { userId: arjunUser.id, storeId: store3.id, rating: 5 },
    { userId: priyaUser.id, storeId: store4.id, rating: 5 },
  ];

  for (const item of ratingsData) {
    await prisma.rating.upsert({
      where: {
        userId_storeId: {
          userId: item.userId,
          storeId: item.storeId,
        },
      },
      update: { rating: item.rating },
      create: item,
    });
  }

  console.log('Seed completed successfully:', {
    admin: admin.email,
    users: [demoUser.email, priyaUser.email, arjunUser.email],
    owners: [owner1.email, owner2.email, owner3.email],
    stores: [store1.name, store2.name, store3.name, store4.name],
    ratingsCount: ratingsData.length,
  });
}

main()
  .catch((error) => {
    console.error('Error seeding database:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
