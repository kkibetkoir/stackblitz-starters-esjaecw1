const express = require('express');
const router = express.Router();
const settlementsController = require('../controllers/settlementsController');

// List settlements
router.get('/list', settlementsController.listSettlements);
router.post('/list', settlementsController.listSettlements);

// Retrieve settlement
router.get('/:id', settlementsController.retrieveSettlement);
router.post('/retrieve', settlementsController.retrieveSettlement);

module.exports = router;
