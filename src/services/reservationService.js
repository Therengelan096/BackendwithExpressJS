const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const reservationService = require('../services/reservationService');

exports.createReservation = async (data) => {
    const conflict = await prisma.appointment.findFirst({
        where: {
            date: data.date,
            timeBlockId: data.timeBlockId,
        }
    });
    if (conflict) {
        throw new Error('Time slot already booked');
    }
    return prisma.appointment.create({data});
};

exports.getReservations = async id => {
    return prisma.appointment.findUnique({
        where: { id: parseInt(id, 10) }
    });
};

exports.updateReservation = async (id, data) => {
    const conflict = await prisma.appointment.findFirst({
        where: {
            date: data.date,
            timeBlockId: data.timeBlockId,
            id: { not: parseInt(id, 10) }
        }
    });
    if (conflict) {
        throw new Error('Time slot already booked');
    }
    return prisma.appointment.update({
        where: { id: parseInt(id, 10) },
        data
    });
};

exports.deleteReservation = async id => {
    return prisma.appointment.delete({
        where: { id: parseInt(id, 10) }
    });
};