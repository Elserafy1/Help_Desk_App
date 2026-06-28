import { Router } from 'express';
import prisma, { userSelect } from '../utils/db.js';
import { authenticate, requireRole } from '../middleware/auth.js';

const router = Router();

router.get('/', authenticate, async (req, res) => {
  try {
    const { search, category } = req.query;
    const where = {};

    if (category) where.category = category;
    if (search) {
      where.OR = [
        { question: { contains: search } },
        { answer: { contains: search } },
      ];
    }

    const faqs = await prisma.fAQ.findMany({
      where,
      include: { createdBy: { select: userSelect } },
      orderBy: { updatedAt: 'desc' },
    });

    res.json({ faqs });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch FAQs' });
  }
});

router.post('/', authenticate, requireRole('SUPPORT', 'MANAGER'), async (req, res) => {
  try {
    const { question, answer, category } = req.body;

    if (!question?.trim() || !answer?.trim() || !category?.trim()) {
      return res.status(400).json({ error: 'Required fields missing' });
    }

    const faq = await prisma.fAQ.create({
      data: {
        question: question.trim(),
        answer: answer.trim(),
        category: category.trim(),
        createdById: req.user.id,
      },
      include: { createdBy: { select: userSelect } },
    });

    res.status(201).json({ faq });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create FAQ' });
  }
});

router.put('/:id', authenticate, requireRole('SUPPORT', 'MANAGER'), async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    const { question, answer, category } = req.body;

    if (!question?.trim() || !answer?.trim() || !category?.trim()) {
      return res.status(400).json({ error: 'Required fields missing' });
    }

    const faq = await prisma.fAQ.update({
      where: { id },
      data: {
        question: question.trim(),
        answer: answer.trim(),
        category: category.trim(),
      },
      include: { createdBy: { select: userSelect } },
    });

    res.json({ faq });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update FAQ' });
  }
});

router.delete('/:id', authenticate, requireRole('SUPPORT', 'MANAGER'), async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    await prisma.fAQ.delete({ where: { id } });
    res.json({ message: 'FAQ deleted successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to delete FAQ' });
  }
});

export default router;
