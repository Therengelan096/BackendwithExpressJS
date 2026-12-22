const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const seedUsers = [
  {
    name: 'Admin Principal',
    email: 'admin@example.com',
    password: 'temp_password_123',
    role: 'ADMIN'
  },
  {
    name: 'John Wasa Redas',
    email: 'usuario1@ejemplo.com',
    password: 'temp_password_123',
    role: 'USER'
  },
  {
    name: 'Fernando Baltz Wasa',
    email: 'usuario2@ejemplo.com',
    password: 'temp_password_123',
    role: 'USER'
  },
  {
    name: 'Ricardo García',
    email: 'usuario3@ejemplo.com',
    password: 'temp_password_123',
    role: 'USER'
  }
];

async function populateUsers() {
  const result = await prisma.user.createMany({
    data: seedUsers,
    skipDuplicates: true
  });
  console.log(`Inserted ${result.count} new users.`);
}

async function clearUsers() {
  const result = await prisma.user.deleteMany({});
  console.log(`Deleted ${result.count} users.`);
}

async function resetDatabase() {
  await clearUsers();
  await populateUsers();
}

async function listUsers() {
  const users = await prisma.user.findMany({
    orderBy: { id: 'asc' }
  });
  console.log(`Found ${users.length} users:`);
  console.table(users);
}

async function updateUserName(email, newName) {
  if (!email || !newName) {
    console.log('Usage: node prisma/seed.js update <email> "<new name>"');
    return;
  }
  const updated = await prisma.user.update({
    where: { email: email.trim().toLowerCase() },
    data: { name: newName.trim() }
  });
  console.log('Updated user:', updated);
}

async function main() {
  const [, , command = 'seed', arg1, arg2] = process.argv;

  try {
    switch (command) {
      case 'seed':
        await populateUsers();
        break;
      case 'clear':
        await clearUsers();
        break;
      case 'reset':
        await resetDatabase();
        break;
      case 'list':
        await listUsers();
        break;
      case 'update':
        await updateUserName(arg1, arg2);
        break;
      default:
        console.log('Unknown command. Available commands: seed | clear | reset | list | update');
    }
  } catch (error) {
    console.error('Seed script error:', error.message);
    process.exitCode = 1;
  } finally {
    await prisma.$disconnect();
  }
}

if (require.main === module) {
  main();
}

module.exports = {
  seedUsers,
  populateUsers,
  clearUsers,
  resetDatabase,
  listUsers,
  updateUserName
};