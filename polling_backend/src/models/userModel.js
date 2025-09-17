const prisma = require('../db');
const bcrypt = require('bcryptjs');

class UserModel {
    static async create({ name, email, password, role = 'USER' }) {
        const passwordHash = await bcrypt.hash(password, 10);
        return await prisma.user.create({
            data: { name, email, passwordHash, role }
        });
    }

    static async findByEmail(email) {
        return await prisma.user.findUnique({
            where: { email }
        });
    }

    static async findById(id) {
        return await prisma.user.findUnique({
            where: { id }
        });
    }

    static async verifyPassword(plainPassword, hashedPassword) {
        return await bcrypt.compare(plainPassword, hashedPassword);
    }

    static async updateUser(id, data) {
        return await prisma.user.update({
            where: { id },
            data
        });
    }

    static async deleteUser(id) {
        return await prisma.user.delete({
            where: { id }
        });
    }
}

module.exports = UserModel;