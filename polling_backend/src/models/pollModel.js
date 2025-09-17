const prisma = require('../db');

class PollModel {
    static async create({ question, creatorId, options }) {
        return await prisma.poll.create({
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
    }

    static async findAll() {
        return await prisma.poll.findMany({
            where: { isPublished: true },
            include: {
                options: {
                    include: {
                        _count: { select: { votes: true } }
                    }
                },
                creator: { select: { id: true, name: true } },
                _count: { select: { votes: true } }
            },
            orderBy: { createdAt: 'desc' }
        });
    }

    static async findById(id) {
        return await prisma.poll.findUnique({
            where: { id },
            include: {
                options: {
                    include: {
                        _count: { select: { votes: true } }
                    }
                },
                creator: { select: { id: true, name: true } },
                votes: { select: { userId: true } },
                _count: { select: { votes: true } }
            }
        });
    }

    static async findByCreator(creatorId) {
        return await prisma.poll.findMany({
            where: { creatorId },
            include: {
                options: {
                    include: {
                        _count: { select: { votes: true } }
                    }
                },
                _count: { select: { votes: true } }
            },
            orderBy: { createdAt: 'desc' }
        });
    }

    static async updatePoll(id, data) {
        return await prisma.poll.update({
            where: { id },
            data,
            include: {
                options: true,
                creator: { select: { id: true, name: true } }
            }
        });
    }

    static async deletePoll(id) {
        return await prisma.poll.delete({
            where: { id }
        });
    }

    static async togglePublished(id) {
        const poll = await prisma.poll.findUnique({ where: { id } });
        return await prisma.poll.update({
            where: { id },
            data: { isPublished: !poll.isPublished }
        });
    }
}

module.exports = PollModel;
