const express = require('express');
const router = express.Router();
const transferRatesController = require('../controllers/transferRatesController');

// Get transfer rates
router.post('/get', transferRatesController.getTransferRates);
router.get('/get', transferRatesController.getTransferRates);

module.exports = router;
