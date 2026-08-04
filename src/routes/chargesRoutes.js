const express = require('express');
const router = express.Router();
const chargesController = require('../controllers/chargesController');

// Create charge
router.post('/create', chargesController.createCharge);

// List charges
router.get('/list', chargesController.listCharges);
router.post('/list', chargesController.listCharges);

// Retrieve charge
router.get('/:id', chargesController.retrieveCharge);
router.post('/retrieve', chargesController.retrieveCharge);

module.exports = router;
