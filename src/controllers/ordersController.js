const { getFlutterwave } = require('../config/flutterwave');
const { v4: uuidv4 } = require('uuid');

/**
 * Create an order
 * POST /api/orders/create
 */
async function createOrder(req, res) {
  try {
    const flutterwave = getFlutterwave();
    const data = req.body;

    if (!data.reference) {
      data.reference = `order-${Date.now()}-${uuidv4().substring(0, 8)}`;
    }

    if (!data.amount) {
      return res.status(400).json({
        success: false,
        message: 'amount is required',
      });
    }

    if (!data.currency) {
      return res.status(400).json({
        success: false,
        message: 'currency is required',
      });
    }

    if (!data.customer_id) {
      return res.status(400).json({
        success: false,
        message: 'customer_id is required',
      });
    }

    const traceId = req.headers['x-trace-id'] || `trace-${Date.now()}`;
    const idempotencyKey =
      req.headers['x-idempotency-key'] || data.idempotencyKey;

    const result = await flutterwave.api.orders.create(
      data,
      traceId,
      idempotencyKey
    );

    res.json({
      success: true,
      message: 'Order created successfully',
      data: result,
    });
  } catch (error) {
    handleError(res, error);
  }
}

/**
 * Update an order
 * PUT /api/orders/:id
 * POST /api/orders/update
 */
async function updateOrder(req, res) {
  try {
    const flutterwave = getFlutterwave();
    const id = req.params.id || req.body.id;
    const data = req.body;

    if (!id) {
      return res.status(400).json({
        success: false,
        message: 'Order ID is required',
      });
    }

    delete data.id;

    const result = await flutterwave.api.orders.update(id, data);

    res.json({
      success: true,
      message: 'Order updated successfully',
      data: result,
    });
  } catch (error) {
    handleError(res, error);
  }
}

/**
 * List orders
 * GET /api/orders/list
 * POST /api/orders/list
 */
async function listOrders(req, res) {
  try {
    const flutterwave = getFlutterwave();
    const params = req.body || req.query;

    const result = await flutterwave.api.orders.list(params);

    res.json({
      success: true,
      message: 'Orders retrieved successfully',
      data: result,
    });
  } catch (error) {
    handleError(res, error);
  }
}

function handleError(res, error) {
  console.error('Orders API Error:', error);
  const statusCode = error.status || error.response?.status || 500;
  const message =
    error.message || 'An error occurred while processing your request';
  res.status(statusCode).json({
    success: false,
    message: message,
    error: process.env.NODE_ENV === 'development' ? error.stack : undefined,
  });
}

module.exports = {
  createOrder,
  updateOrder,
  listOrders,
};
