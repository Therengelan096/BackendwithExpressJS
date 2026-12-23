const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function populateDatabase() {
    console.log('Starting database seed...');

    // 1. Create users (using upsert so running seed twice won't crash)
    const hashedUserPassword = await bcrypt.hash('user123', 10);
    const hashedAdminPassword = await bcrypt.hash('admin123', 10);

    const user1 = await prisma.user.upsert({
        where: { email: 'user1@example.com' },
        update: {},
        create: {
            name: 'John Doe',
            email: 'user1@example.com',
            password: hashedUserPassword,
            role: 'USER'
        }
    });

    const user2 = await prisma.user.upsert({
        where: { email: 'admin@example.com' },
        update: {},
        create: {
            name: 'Admin User',
            email: 'admin@example.com',
            password: hashedAdminPassword,
            role: 'ADMIN'
        }
    });

    // 2. Create time blocks
    const timeBlock1 = await prisma.timeBlock.create({
        data: {
            startTime: new Date('2023-10-01T09:00:00Z'),
            endTime: new Date('2023-10-01T10:00:00Z')
        }
    });

    const timeBlock2 = await prisma.timeBlock.create({
        data: {
            startTime: new Date('2023-10-01T10:00:00Z'),
            endTime: new Date('2023-10-01T11:00:00Z')
        }
    });

    // 3. Create appointments connecting users and time blocks
    const appointment1 = await prisma.appointment.create({
        data: {
            date: new Date('2023-10-01T09:00:00Z'),
            user: { connect: { id: user1.id } },
            timeBlock: { connect: { id: timeBlock1.id } }
        }
    });

    const appointment2 = await prisma.appointment.create({
        data: {
            date: new Date('2023-10-01T10:00:00Z'),
            user: { connect: { id: user2.id } },
            timeBlock: { connect: { id: timeBlock2.id } }
        }
    });

    console.log('Seeded successfully:');
    console.log(`- Users: ${user1.email}, ${user2.email}`);
    console.log(`- TimeBlocks IDs: ${timeBlock1.id}, ${timeBlock2.id}`);
    console.log(`- Appointments IDs: ${appointment1.id}, ${appointment2.id}`);
}

async function clearDatabase() {
    // Delete in dependency order: child tables first, then parent tables
    const deletedAppointments = await prisma.appointment.deleteMany({});
    const deletedTimeBlocks = await prisma.timeBlock.deleteMany({});
    const deletedUsers = await prisma.user.deleteMany({});

    console.log(`Deleted ${deletedAppointments.count} appointments.`);
    console.log(`Deleted ${deletedTimeBlocks.count} time blocks.`);
    console.log(`Deleted ${deletedUsers.count} users.`);
}

async function resetDatabase() {
    await clearDatabase();
    await populateDatabase();
}

async function listData() {
    const appointments = await prisma.appointment.findMany({
        include: {
            user: { select: { id: true, name: true, email: true, role: true } },
            timeBlock: true
        },
        orderBy: { id: 'asc' }
    });

    console.log(`Found ${appointments.length} appointments:`);
    console.dir(appointments, { depth: null });
}

async function main() {
    const [, , command = 'seed'] = process.argv;

    try {
        switch (command) {
            case 'seed':
                await populateDatabase();
                break;
            case 'clear':
                await clearDatabase();
                break;
            case 'reset':
                await resetDatabase();
                break;
            case 'list':
                await listData();
                break;
            default:
                console.log('Unknown command. Available commands: seed | clear | reset | list');
        }
    } catch (error) {
        console.error('Seed script error:', error);
        process.exitCode = 1;
    } finally {
        await prisma.$disconnect();
    }
}

if (require.main === module) {
    main();
}

module.exports = {
    populateDatabase,
    clearDatabase,
    resetDatabase,
    listData
};