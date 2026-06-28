import { Router } from 'express';
import prisma from '../utils/db.js';
import { authenticate, requireRole } from '../middleware/auth.js';

const router = Router();

router.get('/employee', authenticate, requireRole('EMPLOYEE'), async (req, res) => {
  try {
    const userId = req.user.id;
    const [total, open, waiting, resolved] = await Promise.all([
      prisma.ticket.count({ where: { createdById: userId } }),
      prisma.ticket.count({
        where: { createdById: userId, status: { in: ['NEW', 'IN_PROGRESS'] } },
      }),
      prisma.ticket.count({
        where: { createdById: userId, status: 'WAITING_FOR_USER' },
      }),
      prisma.ticket.count({
        where: { createdById: userId, status: { in: ['RESOLVED', 'CLOSED'] } },
      }),
    ]);

    const recentTickets = await prisma.ticket.findMany({
      where: { createdById: userId },
      orderBy: { updatedAt: 'desc' },
      take: 5,
      select: {
        id: true,
        ticketNumber: true,
        title: true,
        status: true,
        priority: true,
        updatedAt: true,
      },
    });

    res.json({ metrics: { total, open, waiting, resolved }, recentTickets });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to load dashboard' });
  }
});

router.get('/support', authenticate, requireRole('SUPPORT'), async (req, res) => {
  try {
    const [total, newCount, inProgress, waiting, assignedToMe] = await Promise.all([
      prisma.ticket.count(),
      prisma.ticket.count({ where: { status: 'NEW' } }),
      prisma.ticket.count({ where: { status: 'IN_PROGRESS' } }),
      prisma.ticket.count({ where: { status: 'WAITING_FOR_USER' } }),
      prisma.ticket.count({ where: { assignedToId: req.user.id, status: { notIn: ['CLOSED', 'DUPLICATE'] } } }),
    ]);

    const recentTickets = await prisma.ticket.findMany({
      orderBy: { updatedAt: 'desc' },
      take: 8,
      select: {
        id: true,
        ticketNumber: true,
        title: true,
        status: true,
        priority: true,
        updatedAt: true,
      },
    });

    res.json({
      metrics: { total, new: newCount, inProgress, waiting, assignedToMe },
      recentTickets,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to load dashboard' });
  }
});

router.get('/admin', authenticate, requireRole('MANAGER'), async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [
      total,
      newCount,
      inProgress,
      waiting,
      resolved,
      closed,
      duplicate,
      highPriority,
      createdToday,
      resolvedTickets,
      delayedTickets,
      totalUsers,
      supportStaff,
    ] = await Promise.all([
      prisma.ticket.count(),
      prisma.ticket.count({ where: { status: 'NEW' } }),
      prisma.ticket.count({ where: { status: 'IN_PROGRESS' } }),
      prisma.ticket.count({ where: { status: 'WAITING_FOR_USER' } }),
      prisma.ticket.count({ where: { status: 'RESOLVED' } }),
      prisma.ticket.count({ where: { status: 'CLOSED' } }),
      prisma.ticket.count({ where: { status: 'DUPLICATE' } }),
      prisma.ticket.count({ where: { priority: { in: ['HIGH', 'URGENT'] }, status: { notIn: ['CLOSED', 'DUPLICATE'] } } }),
      prisma.ticket.count({ where: { createdAt: { gte: today } } }),
      prisma.ticket.findMany({
        where: { resolvedAt: { not: null } },
        select: { createdAt: true, resolvedAt: true },
      }),
      prisma.ticket.findMany({
        where: {
          dueDate: { lt: new Date() },
          status: { notIn: ['CLOSED', 'DUPLICATE', 'RESOLVED'] },
        },
        include: {
          createdBy: { select: { fullName: true, email: true } },
          assignedTo: { select: { fullName: true } },
        },
        orderBy: { dueDate: 'asc' },
        take: 10,
      }),
      prisma.user.count(),
      prisma.user.count({ where: { role: 'SUPPORT' } }),
    ]);

    let avgResolutionHours = null;
    if (resolvedTickets.length > 0) {
      const totalMs = resolvedTickets.reduce(
        (sum, t) => sum + (new Date(t.resolvedAt) - new Date(t.createdAt)),
        0
      );
      avgResolutionHours = Math.round((totalMs / resolvedTickets.length / 3600000) * 10) / 10;
    }

    const recentActivity = await prisma.ticketActivity.findMany({
      orderBy: { createdAt: 'desc' },
      take: 10,
      include: {
        user: { select: { fullName: true, role: true } },
        ticket: { select: { ticketNumber: true, title: true } },
      },
    });

    res.json({
      metrics: {
        total,
        new: newCount,
        inProgress,
        waiting,
        resolved,
        closed,
        duplicate,
        highPriority,
        createdToday,
        avgResolutionHours,
        totalUsers,
        supportStaff,
      },
      delayedTickets,
      recentActivity,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to load dashboard' });
  }
});

export default router;
