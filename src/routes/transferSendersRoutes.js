const express = require('express');
const router = express.Router();
const transferSendersController = require('../controllers/transferSendersController');

// Create transfer sender
router.post('/create', transferSendersController.createTransferSender);

// List transfer senders
router.get('/list', transferSendersController.listTransferSenders);
router.post('/list', transferSendersController.listTransferSenders);

module.exports = router;
