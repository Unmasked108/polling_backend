const express = require('express');
const prisma = require('../db');
const { auth, adminAuth } = require('../middleware/auth');
const router = express.Router();

// Create poll (Admin only)
router.post('/', adminAuth, async (req, res) => {
  try {
    const { question, options } = req.body;
    const creatorId = req.userId;

    const poll = await prisma.poll.create({
      data: {
        question,
        creatorId,
        isPublished: true,
        options: {
          create: options.map(text => ({ text }))
        }
      },
      include: {
        options: true,
        creator: { select: { id: true, name: true } }
      }
    });

    res.json(poll);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all published polls
router.get('/', async (req, res) => {
  try {
    const polls = await prisma.poll.findMany({
      where: { isPublished: true },
      include: {
        options: {
          include: {
            _count: { select: { votes: true } }
          }
        },
        creator: { select: { id: true, name: true } },
        _count: { select: { votes: true } }
      }
    });

    res.json(polls);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get single poll
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const poll = await prisma.poll.findUnique({
      where: { id },
      include: {
        options: {
          include: {
            _count: { select: { votes: true } }
          }
        },
        creator: { select: { id: true, name: true } },
        _count: { select: { votes: true } }
      }
    });

    if (!poll) {
      return res.status(404).json({ error: 'Poll not found' });
    }

    res.json(poll);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;