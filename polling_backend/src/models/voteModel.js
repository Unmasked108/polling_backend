const prisma = require('../db');

class VoteModel {
    static async create({ userId, pollId, optionId }) {
        return await prisma.vote.create({
            data: { userId, pollId, optionId },
            include: {
                user: { select: { id: true, name: true } },
                poll: { select: { id: true, question: true } },
                option: { select: { id: true, text: true } }
            }
        });
    }

    static async findUserVote(userId, pollId) {
        return await prisma.vote.findUnique({
            where: { userId_pollId: { userId, pollId } },
            include: {
                option: true
            }
        });
    }

    static async findByUser(userId) {
        return await prisma.vote.findMany({
            where: { userId },
            include: {
                poll: { select: { id: true, question: true } },
                option: { select: { id: true, text: true } }
            },
            orderBy: { createdAt: 'desc' }
        });
    }

    static async findByPoll(pollId) {
        return await prisma.vote.findMany({
            where: { pollId },
            include: {
                user: { select: { id: true, name: true } },
                option: { select: { id: true, text: true } }
            },
            orderBy: { createdAt: 'desc' }
        });
    }

    static async getPollResults(pollId) {
        return await prisma.pollOption.findMany({
            where: { pollId },
            include: {
                _count: { select: { votes: true } }
            }
        });
    }

    static async deleteVote(id) {
        return await prisma.vote.delete({
            where: { id }
        });
    }

    static async updateVote(userId, pollId, newOptionId) {
        return await prisma.vote.update({
            where: { userId_pollId: { userId, pollId } },
            data: { optionId: newOptionId }
        });
    }
}

module.exports = VoteModel;