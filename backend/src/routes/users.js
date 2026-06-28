import { Router } from 'express';
import prisma from '../utils/db.js';
import { sanitizeUser } from '../utils/auth.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.get('/me', authenticate, async (req, res) => {
  res.json({ user: req.user });
});

router.put('/me', authenticate, async (req, res) => {
  try {
    const { fullName, department, phone } = req.body;

    if (!fullName?.trim()) {
      return res.status(400).json({ error: 'Full name is required' });
    }

    const user = await prisma.user.update({
      where: { id: req.user.id },
      data: {
        fullName: fullName.trim(),
        department: department?.trim() || null,
        phone: phone?.trim() || null,
      },
    });

    res.json({ user: sanitizeUser(user) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

export default router;
