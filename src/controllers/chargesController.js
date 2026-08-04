const { getFlutterwave } = require('../config/flutterwave');
const { v4: uuidv4 } = require('uuid');

/**
 * Create a charge
 * POST /api/charges/create
 */
async function createCharge(req, res) {
  try {
    const flutterwave = getFlutterwave();
    const data = req.body;

    if (!data.reference) {
      data.reference = `charge-${Date.now()}-${uuidv4().substring(0, 8)}`;
    }

    const traceId = req.headers['x-trace-id'] || `trace-${Date.now()}`;
    const idempotencyKey =
      req.headers['x-idempotency-key'] || data.idempotencyKey;

    const result = await flutterwave.api.charges.create(
      data,
      traceId,
      idempotencyKey
    );

    res.json({
      success: true,
      message: 'Charge created successfully',
      data: result,
    });
  } catch (error) {
    handleError(res, error);
  }
}

/**
 * List charges
 * GET /api/charges/list
 * POST /api/charges/list
 */
async function listCharges(req, res) {
  try {
    const flutterwave = getFlutterwave();
    const params = req.body || req.query;

    const result = await flutterwave.api.charges.list(params);

    res.json({
      success: true,
      message: 'Charges retrieved successfully',
      data: result,
    });
  } catch (error) {
    handleError(res, error);
  }
}

/**
 * Retrieve a charge
 * GET /api/charges/:id
 * POST /api/charges/retrieve
 */
async function retrieveCharge(req, res) {
  try {
    const flutterwave = getFlutterwave();
    const id = req.params.id || req.body.id;

    if (!id) {
      return res.status(400).json({
        success: false,
        message: 'Charge ID is required',
      });
    }

    const result = await flutterwave.api.charges.retrieve(id);

    res.json({
      success: true,
      message: 'Charge retrieved successfully',
      data: result,
    });
  } catch (error) {
    handleError(res, error);
  }
}

function handleError(res, error) {
  console.error('Charges API Error:', error);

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
  createCharge,
  listCharges,
  retrieveCharge,
};
