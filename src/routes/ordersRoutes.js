const express = require('express');
const router = express.Router();
const ordersController = require('../controllers/ordersController');

// Create order
router.post('/create', ordersController.createOrder);

// Update order
router.put('/:id', ordersController.updateOrder);
router.post('/update', ordersController.updateOrder);

// List orders
router.get('/list', ordersController.listOrders);
router.post('/list', ordersController.listOrders);

module.exports = router;
