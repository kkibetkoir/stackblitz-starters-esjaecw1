const { getFlutterwave } = require('../config/flutterwave');
const { v4: uuidv4 } = require('uuid');

/**
 * Create a payment method
 * POST /api/payment-methods/create
 */
async function createPaymentMethod(req, res) {
  try {
    const flutterwave = getFlutterwave();
    const data = req.body;

    if (!data.customer_id) {
      return res.status(400).json({
        success: false,
        message: 'customer_id is required',
      });
    }

    if (!data.type) {
      return res.status(400).json({
        success: false,
        message: 'type is required (card, bank_transfer, mobile_money)',
      });
    }

    const traceId = req.headers['x-trace-id'] || `trace-${Date.now()}`;
    const idempotencyKey =
      req.headers['x-idempotency-key'] || data.idempotencyKey;

    const result = await flutterwave.api.paymentMethods.create(
      data,
      traceId,
      idempotencyKey
    );

    res.json({
      success: true,
      message: 'Payment method created successfully',
      data: result,
    });
  } catch (error) {
    handleError(res, error);
  }
}

/**
 * List payment methods
 * GET /api/payment-methods/list
 * POST /api/payment-methods/list
 */
async function listPaymentMethods(req, res) {
  try {
    const flutterwave = getFlutterwave();
    const params = req.body || req.query;

    if (!params.customer_id) {
      return res.status(400).json({
        success: false,
        message: 'customer_id is required',
      });
    }

    const result = await flutterwave.api.paymentMethods.list(params);

    res.json({
      success: true,
      message: 'Payment methods retrieved successfully',
      data: result,
    });
  } catch (error) {
    handleError(res, error);
  }
}

/**
 * Delete a payment method
 * DELETE /api/payment-methods/:id
 * POST /api/payment-methods/delete
 */
async function deletePaymentMethod(req, res) {
  try {
    const flutterwave = getFlutterwave();
    const id = req.params.id || req.body.id;

    if (!id) {
      return res.status(400).json({
        success: false,
        message: 'Payment method ID is required',
      });
    }

    const result = await flutterwave.api.paymentMethods.delete(id);

    res.json({
      success: true,
      message: 'Payment method deleted successfully',
      data: result,
    });
  } catch (error) {
    handleError(res, error);
  }
}

function handleError(res, error) {
  console.error('Payment Methods API Error:', error);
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
  createPaymentMethod,
  listPaymentMethods,
  deletePaymentMethod,
};
