const Contact = require('../models/contact.model');
const { Op } = require('sequelize');

class ContactService {
    async getAllContacts() {
        return await Contact.findAll();
    }

    async searchContacts(q) {
        if (!q) return await Contact.findAll();
        const like = `%${q}%`;
        return await Contact.findAll({
            where: {
                [Op.or]: [
                    { name: { [Op.like]: like } },
                    { last_name: { [Op.like]: like } },
                ],
            },
        });
    }

    async createContact(data) {
        return await Contact.create(data);
    }

    async getContactById(id) {
        return await Contact.findByPk(id);
    }

    async updateContact(id, data) {
        const contact = await Contact.findByPk(id);
        if (!contact) throw new Error('Contact not found');
        return await contact.update(data);
    }

    async deleteContact(id) {
        const contact = await Contact.findByPk(id);
        if (!contact) throw new Error('Contact not found');
        return await contact.destroy();
    }
}

module.exports = new ContactService();