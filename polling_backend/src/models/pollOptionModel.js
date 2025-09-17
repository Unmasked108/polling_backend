const prisma = require('../db');

class PollOptionModel {
    static async create({ text, pollId }) {
        return await prisma.pollOption.create({
            data: { text, pollId }
        });
    }

    static async findByPoll(pollId) {
        return await prisma.pollOption.findMany({
            where: { pollId },
            include: {
                _count: { select: { votes: true } }
            }
        });
    }

    static async findById(id) {
        return await prisma.pollOption.findUnique({
            where: { id },
            include: {
                poll: true,
                _count: { select: { votes: true } }
            }
        });
    }

    static async updateOption(id, data) {
        return await prisma.pollOption.update({
            where: { id },
            data
        });
    }

    static async deleteOption(id) {
        return await prisma.pollOption.delete({
            where: { id }
        });
    }

    static async addOptionToPoll(pollId, text) {
        return await prisma.pollOption.create({
            data: { text, pollId }
        });
    }
}

module.exports = PollOptionModel;