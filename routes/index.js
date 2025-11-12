var express = require('express');
var router = express.Router();
var ContactService = require('../services/contact.service');

router.get('/', async function(req, res, next) {
  try {
    const q = (req.query.q || '').trim();
    const contacts = q ? await ContactService.searchContacts(q) : await ContactService.getAllContacts();
    res.render('index', { contacts, q });
  } catch (err) {
    next(err);
  }
});

router.get('/create', function(req, res) {
  res.render('create');
});

router.get('/edit/:id', async function(req, res, next) {
  try {
    const contact = await ContactService.getContactById(req.params.id);
    if (!contact) return res.status(404).send('Not found');
    res.render('edit', { contact });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
