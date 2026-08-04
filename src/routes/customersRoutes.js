const express = require('express');
const router = express.Router();
const customersController = require('../controllers/customersController');

// Create customer
router.post('/create', customersController.createCustomer);

// List customers
router.get('/list', customersController.listCustomers);
router.post('/list', customersController.listCustomers);

module.exports = router;
