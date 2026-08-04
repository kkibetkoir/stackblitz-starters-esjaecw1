const express = require('express');
const router = express.Router();
const transfersController = require('../controllers/transfersController');

// Direct transfer
router.post('/direct', transfersController.createDirectTransfer);

// Bulk transfer
router.post('/bulk', transfersController.createBulkTransfer);

// List transfers
router.get('/list', transfersController.listTransfers);
router.post('/list', transfersController.listTransfers);

// Retrieve transfer
router.get('/:id', transfersController.retrieveTransfer);
router.post('/retrieve', transfersController.retrieveTransfer);

// Transfer rates
router.post('/rates', transfersController.getTransferRates);

module.exports = router;
