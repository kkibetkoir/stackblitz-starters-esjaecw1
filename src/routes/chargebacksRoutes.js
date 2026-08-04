const express = require('express');
const router = express.Router();
const chargebacksController = require('../controllers/chargebacksController');

// Create chargeback
router.post('/create', chargebacksController.createChargeback);

// List chargebacks
router.get('/list', chargebacksController.listChargebacks);
router.post('/list', chargebacksController.listChargebacks);

module.exports = router;
