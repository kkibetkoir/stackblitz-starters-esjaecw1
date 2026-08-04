const express = require('express');
const router = express.Router();
const feesController = require('../controllers/feesController');

// Calculate fee
router.post('/calculate', feesController.calculateFee);
router.get('/calculate', feesController.calculateFee);

module.exports = router;
