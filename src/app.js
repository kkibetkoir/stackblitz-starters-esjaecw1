const express = require('express');
const expressLayouts = require('express-ejs-layouts');
const cors = require('cors');
const http = require('http');
const path = require('path');
require('dotenv').config();

// Import main router
const apiRouter = require('./routes');

// Import Payment WebSocket
const PaymentWebSocket = require('./websocket/paymentWebSocket');

// Import Payment Flow Routes
const initPaymentRouter = require('./routes/paymentFlow/initPaymentRouter');
const checkStatusRouter = require('./routes/paymentFlow/checkStatusRouter');
const webhookRouter = require('./routes/paymentFlow/webhookRouter');

const app = express();
const PORT = process.env.PORT || 3010;
const server = http.createServer(app);

// Initialize Payment WebSocket
const paymentWebSocket = new PaymentWebSocket();
paymentWebSocket.attach(server);

// ✅ Set WebSocket reference in payment flow routes
initPaymentRouter.setPaymentWebSocket(paymentWebSocket);
checkStatusRouter.setPaymentWebSocket(paymentWebSocket);
webhookRouter.setPaymentWebSocket(paymentWebSocket);

// Middleware
app.use(
  cors({
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static files
app.use(express.static(path.join(__dirname, 'public')));

// Set view engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(expressLayouts);
app.set('layout', 'layouts/main');

// Middleware to make base URL available in all routes
app.use((req, res, next) => {
  const protocol = req.protocol;
  const host = req.get('host');
  const baseUrl = `${protocol}://${host}`;

  res.locals.apiBaseUrl = baseUrl;
  req.apiBaseUrl = baseUrl;

  next();
});

// ============== ROUTES ==============

// Documentation pages
app.get('/', (req, res) => {
  res.render('pages/index', {
    title: 'Flutterwave API Documentation',
    apiBaseUrl: req.apiBaseUrl,
    currentPage: 'home',
  });
});

app.get('/endpoints/payments', (req, res) => {
  res.render('pages/endpoints/payments', {
    title: 'Payment API Documentation',
    apiBaseUrl: req.apiBaseUrl,
    currentPage: 'payments',
  });
});

app.get('/endpoints/transactions', (req, res) => {
  res.render('pages/endpoints/transactions', {
    title: 'Transaction API Documentation',
    apiBaseUrl: req.apiBaseUrl,
    currentPage: 'transactions',
  });
});

app.get('/endpoints/virtual-cards', (req, res) => {
  res.render('pages/endpoints/virtual-cards', {
    title: 'Virtual Card API Documentation',
    apiBaseUrl: req.apiBaseUrl,
    currentPage: 'virtual-cards',
  });
});

// ✅ API Routes (mounted under /api)
app.use('/api', apiRouter);

// ✅ Payment Flow Routes (mounted directly)
app.use('/api/flow/initiate', initPaymentRouter.router);
app.use('/api/flow/status', checkStatusRouter.router);
app.use('/api/flow/webhook', webhookRouter.router);

// API Proxy for sandbox testing
app.post('/api/proxy', async (req, res) => {
  try {
    const { url, method, headers, body } = req.body;
    const axios = require('axios');
    const response = await axios({
      method: method || 'POST',
      url: url,
      headers: headers || {},
      data: body || {},
      timeout: 30000,
    });
    res.json(response.data);
  } catch (error) {
    res.status(error.response?.status || 500).json({
      error: error.message,
      response: error.response?.data,
    });
  }
});

// Health check
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    timestamp: new Date(),
    activeSessions: paymentWebSocket.getActiveSessions(),
  });
});

// Start status checker
paymentWebSocket.startStatusChecker(30000);

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err.stack);
  res.status(500).json({
    success: false,
    message: 'Something went wrong!',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined,
  });
});

// Start server
server.listen(PORT, '0.0.0.0', () => {
  console.log(`\n🚀 Flutterwave API Server running on port ${PORT}`);
  console.log(`📡 Documentation: http://localhost:${PORT}`);
  console.log(`🔌 WebSocket server: ws://localhost:${PORT}`);
  console.log(`💳 Payment endpoints:`);
  console.log(`   POST /api/flow/initiate/mpesa`);
  console.log(`   POST /api/flow/initiate/card`);
  console.log(`   POST /api/flow/initiate/bank-transfer`);
  console.log(`   POST /api/flow/initiate/ussd`);
  console.log(`✅ Status check: POST /api/flow/status`);
  console.log(`🔄 Webhook: POST /api/flow/webhook/flutterwave`);
  console.log(`❤️ Health check: http://localhost:${PORT}/health\n`);
});

// Handle graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM signal received: closing HTTP server');
  server.close(() => {
    console.log('HTTP server closed');
  });
});

module.exports = { app, server, paymentWebSocket };
