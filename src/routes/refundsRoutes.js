const express = require('express');
const router = express.Router();
const refundsController = require('../controllers/refundsController');

// Create refund
router.post('/create', refundsController.createRefund);

// List refunds
router.get('/list', refundsController.listRefunds);
router.post('/list', refundsController.listRefunds);

// Retrieve refund
router.get('/:id', refundsController.retrieveRefund);
router.post('/retrieve', refundsController.retrieveRefund);

module.exports = router;
