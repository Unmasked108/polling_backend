const express = require('express');
const prisma = require('../db');
const { auth } = require('../middleware/auth');
const { broadcastPollUpdate } = require('../websocket');
const router = express.Router();

// Replace your existing vote submission route with this improved version

router.post('/', auth, async (req, res) => {
  try {
    const { pollId, optionId } = req.body;
    const userId = req.userId;

    console.log('Vote submission:', { pollId, optionId, userId }); // Debug log

    // Check if poll exists and is published
    const poll = await prisma.poll.findUnique({ 
      where: { id: pollId },
      include: {
        options: true
      }
    });
    
    if (!poll || !poll.isPublished) {
      return res.status(400).json({ error: 'Poll not found or not published' });
    }

    // Check if the option belongs to this poll
    const validOption = poll.options.find(opt => opt.id === optionId);
    if (!validOption) {
      return res.status(400).json({ error: 'Invalid option for this poll' });
    }

    // Check if user already voted
    const existingVote = await prisma.vote.findUnique({
      where: { userId_pollId: { userId, pollId } }
    });
    if (existingVote) {
      return res.status(400).json({ error: 'Already voted on this poll' });
    }

    // Create vote
    const vote = await prisma.vote.create({
      data: { userId, pollId, optionId },
      include: {
        user: { select: { id: true, name: true } },
        option: { select: { id: true, text: true } },
        poll: { select: { id: true, question: true } }
      }
    });

    // Get updated poll results with vote counts
    const updatedPoll = await prisma.poll.findUnique({
      where: { id: pollId },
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

    // Broadcast update via WebSocket if available
    if (typeof broadcastPollUpdate === 'function') {
      broadcastPollUpdate(pollId, updatedPoll);
    }

    console.log('Vote created successfully:', { vote: vote.id, pollId }); // Debug log

    res.json({ 
      success: true,
      vote, 
      poll: updatedPoll,
      message: 'Vote submitted successfully'
    });
  } catch (error) {
    console.error('Vote submission error:', error); // Debug log
    res.status(500).json({ error: error.message });
  }
});
// Add this route to your voteRoutes.js file

// Check if user has voted on a specific poll
router.get('/check/:pollId', auth, async (req, res) => {
  try {
    const { pollId } = req.params;
    const userId = req.userId;

    const existingVote = await prisma.vote.findUnique({
      where: { userId_pollId: { userId, pollId } },
      include: {
        option: { select: { id: true, text: true } }
      }
    });

    if (existingVote) {
      res.json({ hasVoted: true, vote: existingVote });
    } else {
      res.json({ hasVoted: false });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get user's voting history
router.get('/my-votes', auth, async (req, res) => {
  try {
    const userId = req.userId;

    const votes = await prisma.vote.findMany({
      where: { userId },
      include: {
        poll: { select: { id: true, question: true } },
        option: { select: { id: true, text: true } }
      },
      orderBy: { createdAt: 'desc' }
    });

    res.json(votes);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
