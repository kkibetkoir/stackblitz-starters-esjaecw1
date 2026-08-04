const { getFlutterwave } = require('../config/flutterwave');

/**
 * Create a refund
 * POST /api/refunds/create
 */
async function createRefund(req, res) {
  try {
    const flutterwave = getFlutterwave();
    const data = req.body;

    if (!data.charge_id) {
      return res.status(400).json({
        success: false,
        message: 'charge_id is required',
      });
    }

    const traceId = req.headers['x-trace-id'] || `trace-${Date.now()}`;
    const idempotencyKey =
      req.headers['x-idempotency-key'] || data.idempotencyKey;

    const result = await flutterwave.api.refunds.create(
      data,
      traceId,
      idempotencyKey
    );

    res.json({
      success: true,
      message: 'Refund created successfully',
      data: result,
    });
  } catch (error) {
    handleError(res, error);
  }
}

/**
 * List refunds
 * GET /api/refunds/list
 * POST /api/refunds/list
 */
async function listRefunds(req, res) {
  try {
    const flutterwave = getFlutterwave();
    const params = req.body || req.query;

    const result = await flutterwave.api.refunds.list(params);

    res.json({
      success: true,
      message: 'Refunds retrieved successfully',
      data: result,
    });
  } catch (error) {
    handleError(res, error);
  }
}

/**
 * Retrieve a refund
 * GET /api/refunds/:id
 * POST /api/refunds/retrieve
 */
async function retrieveRefund(req, res) {
  try {
    const flutterwave = getFlutterwave();
    const id = req.params.id || req.body.id;

    if (!id) {
      return res.status(400).json({
        success: false,
        message: 'Refund ID is required',
      });
    }

    const result = await flutterwave.api.refunds.retrieve(id);

    res.json({
      success: true,
      message: 'Refund retrieved successfully',
      data: result,
    });
  } catch (error) {
    handleError(res, error);
  }
}

function handleError(res, error) {
  console.error('Refunds API Error:', error);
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
  createRefund,
  listRefunds,
  retrieveRefund,
};
