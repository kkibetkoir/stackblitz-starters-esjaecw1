const { getFlutterwave } = require('../config/flutterwave');
const { v4: uuidv4 } = require('uuid');

/**
 * Create direct charge
 * POST /api/orchestration/direct-charge
 */
async function directCharge(req, res) {
  try {
    const flutterwave = getFlutterwave();
    const data = req.body;

    if (!data.reference) {
      data.reference = `orch-${Date.now()}-${uuidv4().substring(0, 8)}`;
    }

    const traceId = req.headers['x-trace-id'] || `trace-${Date.now()}`;
    const idempotencyKey =
      req.headers['x-idempotency-key'] || data.idempotencyKey;

    const result = await flutterwave.api.orchestration.directCharges(
      data,
      traceId,
      idempotencyKey
    );

    res.json({
      success: true,
      message: 'Direct charge created successfully',
      data: result,
    });
  } catch (error) {
    handleError(res, error);
  }
}

/**
 * Create direct order
 * POST /api/orchestration/direct-order
 */
async function directOrder(req, res) {
  try {
    const flutterwave = getFlutterwave();
    const data = req.body;

    if (!data.reference) {
      data.reference = `order-${Date.now()}-${uuidv4().substring(0, 8)}`;
    }

    const traceId = req.headers['x-trace-id'] || `trace-${Date.now()}`;
    const idempotencyKey =
      req.headers['x-idempotency-key'] || data.idempotencyKey;

    const result = await flutterwave.api.orchestration.directOrders(
      data,
      traceId,
      idempotencyKey
    );

    res.json({
      success: true,
      message: 'Direct order created successfully',
      data: result,
    });
  } catch (error) {
    handleError(res, error);
  }
}

function handleError(res, error) {
  console.error('Orchestration API Error:', error);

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
  directCharge,
  directOrder,
};
