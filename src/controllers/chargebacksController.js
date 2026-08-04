const { getFlutterwave } = require('../config/flutterwave');
const { v4: uuidv4 } = require('uuid');

/**
 * Create a chargeback
 * POST /api/chargebacks/create
 */
async function createChargeback(req, res) {
  try {
    const flutterwave = getFlutterwave();
    const data = req.body;

    if (!data.charge_id) {
      return res.status(400).json({
        success: false,
        message: 'charge_id is required',
      });
    }

    if (!data.arn) {
      data.arn = `arn-${Date.now()}-${uuidv4().substring(0, 8)}`;
    }

    const traceId = req.headers['x-trace-id'] || `trace-${Date.now()}`;
    const idempotencyKey =
      req.headers['x-idempotency-key'] || data.idempotencyKey;

    const result = await flutterwave.api.chargebacks.create(
      data,
      traceId,
      idempotencyKey
    );

    res.json({
      success: true,
      message: 'Chargeback created successfully',
      data: result,
    });
  } catch (error) {
    handleError(res, error);
  }
}

/**
 * List chargebacks
 * GET /api/chargebacks/list
 * POST /api/chargebacks/list
 */
async function listChargebacks(req, res) {
  try {
    const flutterwave = getFlutterwave();
    const params = req.body || req.query;

    const result = await flutterwave.api.chargebacks.list(params);

    res.json({
      success: true,
      message: 'Chargebacks retrieved successfully',
      data: result,
    });
  } catch (error) {
    handleError(res, error);
  }
}

function handleError(res, error) {
  console.error('Chargebacks API Error:', error);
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
  createChargeback,
  listChargebacks,
};
