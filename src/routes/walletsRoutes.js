const express = require('express');
const router = express.Router();
const walletsController = require('../controllers/walletsController');

// Get balance for specific currency
router.get('/balance/:currency', walletsController.getBalance);
router.post('/balance', walletsController.getBalance);

// Get all balances
router.get('/balances', walletsController.getAllBalances);
router.post('/balances', walletsController.getAllBalances);

// Resolve account
router.post('/resolve', walletsController.resolveAccount);

module.exports = router;
