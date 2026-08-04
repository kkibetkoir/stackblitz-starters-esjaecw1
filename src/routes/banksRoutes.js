const express = require('express');
const router = express.Router();
const banksController = require('../controllers/banksController');

// List banks
router.get('/list/:country', banksController.listBanks);
router.post('/list', banksController.listBanks);

// Get branches
router.get('/branches/:bankId', banksController.getBranches);
router.post('/branches', banksController.getBranches);

// Resolve account
router.post('/resolve', banksController.resolveAccount);

module.exports = router;
