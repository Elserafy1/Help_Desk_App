import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export default prisma;

export async function logActivity(ticketId, userId, action, details = null) {
  return prisma.ticketActivity.create({
    data: { ticketId, userId, action, details },
  });
}

export const userSelect = {
  id: true,
  fullName: true,
  email: true,
  role: true,
  department: true,
  phone: true,
  createdAt: true,
};

export const ticketInclude = {
  createdBy: { select: userSelect },
  assignedTo: { select: userSelect },
  duplicateOf: { select: { id: true, ticketNumber: true, title: true } },
};
