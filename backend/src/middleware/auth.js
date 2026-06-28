import jwt from 'jsonwebtoken';
import prisma from '../utils/db.js';
import { sanitizeUser } from '../utils/auth.js';

export async function authenticate(req, res, next) {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized access' });
  }

  try {
    const token = header.slice(7);
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await prisma.user.findUnique({ where: { id: payload.id } });
    if (!user) {
      return res.status(401).json({ error: 'Unauthorized access' });
    }
    req.user = sanitizeUser(user);
    next();
  } catch {
    return res.status(401).json({ error: 'Unauthorized access' });
  }
}

export function requireRole(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'You do not have permission for this action' });
    }
    next();
  };
}

export async function canAccessTicket(user, ticket) {
  if (user.role === 'MANAGER' || user.role === 'SUPPORT') return true;
  return ticket.createdById === user.id;
}

export function canTransitionStatus(role, from, to) {
  if (role === 'MANAGER') return true;

  if (role === 'EMPLOYEE') {
    return from === 'RESOLVED' && to === 'CLOSED';
  }

  if (role === 'SUPPORT') {
    const allowed = {
      NEW: ['IN_PROGRESS'],
      IN_PROGRESS: ['WAITING_FOR_USER', 'RESOLVED'],
      WAITING_FOR_USER: ['IN_PROGRESS'],
      RESOLVED: [],
      CLOSED: [],
      DUPLICATE: [],
    };
    if (to === 'DUPLICATE') return true;
    return allowed[from]?.includes(to) ?? false;
  }

  return false;
}
