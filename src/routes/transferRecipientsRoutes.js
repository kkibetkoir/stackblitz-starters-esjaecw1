const express = require('express');
const router = express.Router();
const transferRecipientsController = require('../controllers/transferRecipientsController');

// Create transfer recipient
router.post('/create', transferRecipientsController.createTransferRecipient);

// List transfer recipients
router.get('/list', transferRecipientsController.listTransferRecipients);
router.post('/list', transferRecipientsController.listTransferRecipients);

module.exports = router;
