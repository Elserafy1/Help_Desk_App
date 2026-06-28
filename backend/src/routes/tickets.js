import { Router } from 'express';
import prisma, { logActivity, ticketInclude, userSelect } from '../utils/db.js';
import { generateTicketNumber, titleSimilarity } from '../utils/auth.js';
import {
  authenticate,
  requireRole,
  canAccessTicket,
  canTransitionStatus,
} from '../middleware/auth.js';
import { TICKET_CATEGORIES, PRIORITIES, STATUSES } from '../constants.js';

const router = Router();

const CLOSED_STATUSES = ['CLOSED', 'DUPLICATE'];

function buildTicketFilters(query) {
  const where = {};
  if (query.status && STATUSES.includes(query.status)) where.status = query.status;
  if (query.priority && PRIORITIES.includes(query.priority)) where.priority = query.priority;
  if (query.category && TICKET_CATEGORIES.includes(query.category)) where.category = query.category;
  if (query.dateFrom || query.dateTo) {
    where.createdAt = {};
    if (query.dateFrom) where.createdAt.gte = new Date(query.dateFrom);
    if (query.dateTo) {
      const end = new Date(query.dateTo);
      end.setHours(23, 59, 59, 999);
      where.createdAt.lte = end;
    }
  }
  if (query.search) {
    const s = query.search.trim();
    where.OR = [
      { ticketNumber: { contains: s } },
      { title: { contains: s } },
      { createdBy: { fullName: { contains: s } } },
      { createdBy: { email: { contains: s } } },
    ];
  }
  return where;
}

router.post('/', authenticate, async (req, res) => {
  try {
    const { title, description, category, priority, dueDate, forceCreate } = req.body;

    if (!title?.trim() || !description?.trim()) {
      return res.status(400).json({ error: 'Title and description are required' });
    }

    if (!TICKET_CATEGORIES.includes(category)) {
      return res.status(400).json({ error: 'Invalid category' });
    }

    if (priority && !PRIORITIES.includes(priority)) {
      return res.status(400).json({ error: 'Invalid priority' });
    }

    if (!forceCreate) {
      const openTickets = await prisma.ticket.findMany({
        where: {
          createdById: req.user.id,
          category,
          status: { notIn: CLOSED_STATUSES },
        },
        include: ticketInclude,
      });

      const possibleDuplicates = openTickets.filter(
        (t) => titleSimilarity(t.title, title.trim()) >= 0.5
      );

      if (possibleDuplicates.length > 0) {
        return res.status(409).json({
          warning: 'You may already have a similar open ticket.',
          possibleDuplicates,
        });
      }
    }

    const ticket = await prisma.ticket.create({
      data: {
        ticketNumber: 'TEMP',
        title: title.trim(),
        description: description.trim(),
        category,
        priority: priority || 'MEDIUM',
        createdById: req.user.id,
        dueDate: dueDate ? new Date(dueDate) : null,
      },
    });

    const ticketNumber = generateTicketNumber(ticket.id);
    const updated = await prisma.ticket.update({
      where: { id: ticket.id },
      data: { ticketNumber },
      include: ticketInclude,
    });

    await logActivity(updated.id, req.user.id, 'Ticket created', `Ticket ${ticketNumber} created`);

    res.status(201).json({ ticket: updated, message: 'Ticket created successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create ticket' });
  }
});

router.get('/my', authenticate, async (req, res) => {
  try {
    const tickets = await prisma.ticket.findMany({
      where: { createdById: req.user.id },
      include: ticketInclude,
      orderBy: { createdAt: 'desc' },
    });
    res.json({ tickets });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch tickets' });
  }
});

router.get('/', authenticate, requireRole('SUPPORT', 'MANAGER'), async (req, res) => {
  try {
    const where = buildTicketFilters(req.query);
    const tickets = await prisma.ticket.findMany({
      where,
      include: ticketInclude,
      orderBy: { createdAt: 'desc' },
    });
    res.json({ tickets });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch tickets' });
  }
});

router.get('/:id', authenticate, async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    const ticket = await prisma.ticket.findUnique({
      where: { id },
      include: {
        ...ticketInclude,
        comments: {
          include: { user: { select: userSelect } },
          orderBy: { createdAt: 'asc' },
        },
        activities: {
          include: { user: { select: userSelect } },
          orderBy: { createdAt: 'asc' },
        },
      },
    });

    if (!ticket) {
      return res.status(404).json({ error: 'Ticket not found' });
    }

    if (!(await canAccessTicket(req.user, ticket))) {
      return res.status(403).json({ error: 'Unauthorized access' });
    }

    const filteredComments = ticket.comments.filter(
      (c) => !c.isInternal || req.user.role !== 'EMPLOYEE'
    );

    res.json({ ticket: { ...ticket, comments: filteredComments } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch ticket' });
  }
});

router.put('/:id/status', authenticate, async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    const { status } = req.body;

    if (!STATUSES.includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    const ticket = await prisma.ticket.findUnique({ where: { id } });
    if (!ticket) return res.status(404).json({ error: 'Ticket not found' });
    if (!(await canAccessTicket(req.user, ticket))) {
      return res.status(403).json({ error: 'Unauthorized access' });
    }

    if (!canTransitionStatus(req.user.role, ticket.status, status)) {
      return res.status(400).json({ error: 'Invalid status transition for your role' });
    }

    const data = { status };
    if (status === 'RESOLVED') data.resolvedAt = new Date();
    if (status === 'CLOSED') data.closedAt = new Date();

    const updated = await prisma.ticket.update({
      where: { id },
      data,
      include: ticketInclude,
    });

    await logActivity(
      id,
      req.user.id,
      'Status changed',
      `${ticket.status} → ${status}`
    );

    if (status === 'RESOLVED') {
      await logActivity(id, req.user.id, 'Resolved', null);
    }
    if (status === 'CLOSED') {
      await logActivity(id, req.user.id, 'Closed', null);
    }

    res.json({ ticket: updated });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Ticket update failed' });
  }
});

router.put('/:id/assign', authenticate, requireRole('SUPPORT', 'MANAGER'), async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    let { assignedToId } = req.body;

    if (req.user.role === 'SUPPORT' && !assignedToId) {
      assignedToId = req.user.id;
    }

    if (!assignedToId) {
      return res.status(400).json({ error: 'Assignee is required' });
    }

    const assignee = await prisma.user.findUnique({ where: { id: assignedToId } });
    if (!assignee || !['SUPPORT', 'MANAGER'].includes(assignee.role)) {
      return res.status(400).json({ error: 'Invalid assignee' });
    }

    const ticket = await prisma.ticket.findUnique({ where: { id } });
    if (!ticket) return res.status(404).json({ error: 'Ticket not found' });

    const updated = await prisma.ticket.update({
      where: { id },
      data: {
        assignedToId,
        status: ticket.status === 'NEW' ? 'IN_PROGRESS' : ticket.status,
      },
      include: ticketInclude,
    });

    await logActivity(
      id,
      req.user.id,
      'Assigned to staff',
      `Assigned to ${assignee.fullName}`
    );

    if (ticket.status === 'NEW') {
      await logActivity(id, req.user.id, 'Status changed', 'NEW → IN_PROGRESS');
    }

    res.json({ ticket: updated });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Ticket update failed' });
  }
});

router.put('/:id/priority', authenticate, requireRole('SUPPORT', 'MANAGER'), async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    const { priority } = req.body;

    if (!PRIORITIES.includes(priority)) {
      return res.status(400).json({ error: 'Invalid priority' });
    }

    const ticket = await prisma.ticket.findUnique({ where: { id } });
    if (!ticket) return res.status(404).json({ error: 'Ticket not found' });

    const updated = await prisma.ticket.update({
      where: { id },
      data: { priority },
      include: ticketInclude,
    });

    await logActivity(
      id,
      req.user.id,
      'Priority changed',
      `${ticket.priority} → ${priority}`
    );

    res.json({ ticket: updated });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Ticket update failed' });
  }
});

router.post('/:id/comments', authenticate, async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    const { comment, isInternal } = req.body;

    if (!comment?.trim()) {
      return res.status(400).json({ error: 'Comment is required' });
    }

    const ticket = await prisma.ticket.findUnique({ where: { id } });
    if (!ticket) return res.status(404).json({ error: 'Ticket not found' });
    if (!(await canAccessTicket(req.user, ticket))) {
      return res.status(403).json({ error: 'Unauthorized access' });
    }

    if (isInternal && req.user.role === 'EMPLOYEE') {
      return res.status(403).json({ error: 'You do not have permission for this action' });
    }

    const newComment = await prisma.ticketComment.create({
      data: {
        ticketId: id,
        userId: req.user.id,
        comment: comment.trim(),
        isInternal: !!isInternal && req.user.role !== 'EMPLOYEE',
      },
      include: { user: { select: userSelect } },
    });

    await logActivity(
      id,
      req.user.id,
      'Comment added',
      isInternal ? 'Internal comment' : 'Public comment'
    );

    res.status(201).json({ comment: newComment });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to add comment' });
  }
});

router.post('/:id/mark-duplicate', authenticate, requireRole('SUPPORT', 'MANAGER'), async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    const { duplicateOfTicketId } = req.body;

    if (!duplicateOfTicketId) {
      return res.status(400).json({ error: 'Original ticket ID is required' });
    }

    const original = await prisma.ticket.findUnique({ where: { id: duplicateOfTicketId } });
    if (!original) {
      return res.status(404).json({ error: 'Original ticket not found' });
    }

    const updated = await prisma.ticket.update({
      where: { id },
      data: {
        status: 'DUPLICATE',
        duplicateOfTicketId,
      },
      include: ticketInclude,
    });

    await logActivity(
      id,
      req.user.id,
      'Marked as duplicate',
      `Linked to ${original.ticketNumber}`
    );

    res.json({ ticket: updated });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Ticket update failed' });
  }
});

router.get('/:id/history', authenticate, async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    const ticket = await prisma.ticket.findUnique({ where: { id } });
    if (!ticket) return res.status(404).json({ error: 'Ticket not found' });
    if (!(await canAccessTicket(req.user, ticket))) {
      return res.status(403).json({ error: 'Unauthorized access' });
    }

    const activities = await prisma.ticketActivity.findMany({
      where: { ticketId: id },
      include: { user: { select: userSelect } },
      orderBy: { createdAt: 'asc' },
    });

    res.json({ activities });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch history' });
  }
});

export default router;
