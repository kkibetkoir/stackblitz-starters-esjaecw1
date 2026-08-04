const express = require('express');
const router = express.Router();
const paymentMethodsController = require('../controllers/paymentMethodsController');

// Create payment method
router.post('/create', paymentMethodsController.createPaymentMethod);

// List payment methods
router.get('/list', paymentMethodsController.listPaymentMethods);
router.post('/list', paymentMethodsController.listPaymentMethods);

// Delete payment method
router.delete('/:id', paymentMethodsController.deletePaymentMethod);
router.post('/delete', paymentMethodsController.deletePaymentMethod);

module.exports = router;
