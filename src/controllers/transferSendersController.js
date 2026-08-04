const { getFlutterwave } = require('../config/flutterwave');
const { v4: uuidv4 } = require('uuid');

/**
 * Create a transfer sender
 * POST /api/transfer-senders/create
 */
async function createTransferSender(req, res) {
  try {
    const flutterwave = getFlutterwave();
    const data = req.body;

    if (!data.name || !data.name.first || !data.name.last) {
      return res.status(400).json({
        success: false,
        message: 'name.first and name.last are required',
      });
    }

    const traceId = req.headers['x-trace-id'] || `trace-${Date.now()}`;
    const idempotencyKey =
      req.headers['x-idempotency-key'] || data.idempotencyKey;

    const result = await flutterwave.api.transferSenders.create(
      data,
      traceId,
      idempotencyKey
    );

    res.json({
      success: true,
      message: 'Transfer sender created successfully',
      data: result,
    });
  } catch (error) {
    handleError(res, error);
  }
}

/**
 * List transfer senders
 * GET /api/transfer-senders/list
 * POST /api/transfer-senders/list
 */
async function listTransferSenders(req, res) {
  try {
    const flutterwave = getFlutterwave();
    const params = req.body || req.query;

    const result = await flutterwave.api.transferSenders.list(params);

    res.json({
      success: true,
      message: 'Transfer senders retrieved successfully',
      data: result,
    });
  } catch (error) {
    handleError(res, error);
  }
}

function handleError(res, error) {
  console.error('Transfer Senders API Error:', error);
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
  createTransferSender,
  listTransferSenders,
};
