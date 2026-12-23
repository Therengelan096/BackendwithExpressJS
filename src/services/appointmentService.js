const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const getUserAppointments = async (userId) => {
    try {
        const appointments = await prisma.appointment.findMany({
            where: { userId: parseInt(userId) },
            include: {
                timeBlock: true
            }
        });
        return appointments;
    } catch (error) {
        throw new Error('Error fetching appointments');
    }
};

module.exports = {
    getUserAppointments
};