const express = require('express');
const router = express.Router();
const mobileNetworksController = require('../controllers/mobileNetworksController');

// List mobile networks
router.get('/list/:country', mobileNetworksController.listMobileNetworks);
router.post('/list', mobileNetworksController.listMobileNetworks);

module.exports = router;
