const express = require('express');
const multer = require('multer');
const ContactController = require('../controllers/contact.controller');

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

router.get('/', ContactController.list);
router.post('/create', upload.single('photo'), ContactController.create);
router.get('/:id/get', ContactController.getById);
router.post('/:id/update', upload.single('photo'), ContactController.update);
router.post('/:id/delete', ContactController.delete);


module.exports = router;
