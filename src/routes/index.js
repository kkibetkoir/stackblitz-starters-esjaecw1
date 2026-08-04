const express = require('express');
const router = express.Router();

// Import all route modules
const banksRoutes = require('./banksRoutes');
const chargesRoutes = require('./chargesRoutes');
const chargebacksRoutes = require('./chargebacksRoutes');
const customersRoutes = require('./customersRoutes');
const feesRoutes = require('./feesRoutes');
const mobileNetworksRoutes = require('./mobileNetworksRoutes');
const orchestrationRoutes = require('./orchestrationRoutes');
const ordersRoutes = require('./ordersRoutes');
const paymentMethodsRoutes = require('./paymentMethodsRoutes');
const refundsRoutes = require('./refundsRoutes');
const settlementsRoutes = require('./settlementsRoutes');
const transferRatesRoutes = require('./transferRatesRoutes');
const transferRecipientsRoutes = require('./transferRecipientsRoutes');
const transfersRoutes = require('./transfersRoutes');
const transferSendersRoutes = require('./transferSendersRoutes');
const virtualAccountsRoutes = require('./virtualAccountsRoutes');
const walletsRoutes = require('./walletsRoutes');

// Mount all API routes
router.use('/banks', banksRoutes);
router.use('/charges', chargesRoutes);
router.use('/chargebacks', chargebacksRoutes);
router.use('/customers', customersRoutes);
router.use('/fees', feesRoutes);
router.use('/mobile-networks', mobileNetworksRoutes);
router.use('/orchestration', orchestrationRoutes);
router.use('/orders', ordersRoutes);
router.use('/payment-methods', paymentMethodsRoutes);
router.use('/refunds', refundsRoutes);
router.use('/settlements', settlementsRoutes);
router.use('/transfer-rates', transferRatesRoutes);
router.use('/transfer-recipients', transferRecipientsRoutes);
router.use('/transfers', transfersRoutes);
router.use('/transfer-senders', transferSendersRoutes);
router.use('/virtual-accounts', virtualAccountsRoutes);
router.use('/wallets', walletsRoutes);

// Health check for API
router.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
  });
});

module.exports = router;
