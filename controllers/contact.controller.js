const ContactService = require('../services/contact.service');
const { uploadBuffer, deleteObject } = require('../services/s3');

class ContactController {
    async create(req, res, next) {
        try {
            const { name, last_name, email, birth_date } = req.body;
            if (!req.file) {
                return res.status(400).json({ message: 'photo file is required' });
            }

            const ext = (req.file.originalname.split('.').pop() || 'jpg').toLowerCase();
            const key = `contacts/${Date.now()}_${Math.random().toString(36).slice(2)}.${ext}`;

            const { url } = await uploadBuffer({
                buffer: req.file.buffer,
                key,
                contentType: req.file.mimetype,
            });

            const contact = await ContactService.createContact({
                name,
                last_name,
                email,
                birth_date,
                photo: url,
            });

            res.redirect('/').status(201);
        } catch (err) {
            next(err);
        }
    }

    async getById(req, res, next) {
        try {
            const contact = await ContactService.getContactById(req.params.id);
            if (!contact) {
                return res.status(404).render('error', { message: 'Not found', error: { status: 404 } });
            }
            return res.redirect(`/edit/${contact.id}`);
        } catch (err) {
            next(err);
        }
    }
    
    async list(req, res, next) {
        try {
            return res.redirect('/');
        } catch (err) {
            next(err);
        }
    }

    async update(req, res, next) {
        try {
            const { name, last_name, email, birth_date } = req.body;
            const data = { name, last_name, email, birth_date };

            if (req.file) {
                // Obtener contacto actual para eliminar foto previa si existiera
                const current = await ContactService.getContactById(req.params.id);
                const ext = (req.file.originalname.split('.').pop() || 'jpg').toLowerCase();
                const key = `contacts/${Date.now()}_${Math.random().toString(36).slice(2)}.${ext}`;
                const { url } = await uploadBuffer({
                    buffer: req.file.buffer,
                    key,
                    contentType: req.file.mimetype,
                });
                data.photo = url;

                // Eliminar objeto anterior en S3 si existía una foto previa
                if (current && current.photo) {
                    try {
                        const u = new URL(current.photo);
                        const oldKey = u.pathname.startsWith('/') ? u.pathname.slice(1) : u.pathname;
                        if (oldKey) await deleteObject(oldKey);
                    } catch (e) {
                        // Ignorar errores de parseo/elim. para no bloquear actualización
                    }
                }
            }

            await ContactService.updateContact(req.params.id, data);
            res.redirect('/');
        } catch (err) {
            next(err);
        }
    }

    async delete(req, res, next) {
        try {
            const current = await ContactService.getContactById(req.params.id);
            if (current && current.photo) {
                try {
                    const u = new URL(current.photo);
                    const oldKey = u.pathname.startsWith('/') ? u.pathname.slice(1) : u.pathname;
                    if (oldKey) await deleteObject(oldKey);
                } catch (e) {
                    // ignore errors deleting old object
                }
            }
            await ContactService.deleteContact(req.params.id);
            return res.redirect('/');
        } catch (err) {
            next(err);
        }
    }
}

module.exports = new ContactController();
