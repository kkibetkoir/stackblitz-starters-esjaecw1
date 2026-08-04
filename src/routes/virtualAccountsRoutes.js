const express = require('express');
const router = express.Router();
const virtualAccountsController = require('../controllers/virtualAccountsController');

// Create virtual account
router.post('/create', virtualAccountsController.createVirtualAccount);

// List virtual accounts
router.get('/list', virtualAccountsController.listVirtualAccounts);
router.post('/list', virtualAccountsController.listVirtualAccounts);

// Retrieve virtual account
router.get('/:id', virtualAccountsController.retrieveVirtualAccount);
router.post('/retrieve', virtualAccountsController.retrieveVirtualAccount);

// Update virtual account
router.put('/:id', virtualAccountsController.updateVirtualAccount);
router.post('/update', virtualAccountsController.updateVirtualAccount);

module.exports = router;
