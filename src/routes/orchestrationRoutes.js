const express = require('express');
const router = express.Router();
const orchestrationController = require('../controllers/orchestrationController');

// Direct charge
router.post('/direct-charge', orchestrationController.directCharge);

// Direct order
router.post('/direct-order', orchestrationController.directOrder);

module.exports = router;
