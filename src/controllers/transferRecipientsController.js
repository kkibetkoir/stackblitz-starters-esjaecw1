const { getFlutterwave } = require('../config/flutterwave');
const { v4: uuidv4 } = require('uuid');

/**
 * Create a transfer recipient
 * POST /api/transfer-recipients/create
 */
async function createTransferRecipient(req, res) {
  try {
    const flutterwave = getFlutterwave();
    const data = req.body;

    if (!data.account_number) {
      return res.status(400).json({
        success: false,
        message: 'account_number is required',
      });
    }

    if (!data.bank_code) {
      return res.status(400).json({
        success: false,
        message: 'bank_code is required',
      });
    }

    if (!data.currency) {
      return res.status(400).json({
        success: false,
        message: 'currency is required',
      });
    }

    if (!data.name) {
      return res.status(400).json({
        success: false,
        message: 'name is required',
      });
    }

    const traceId = req.headers['x-trace-id'] || `trace-${Date.now()}`;
    const idempotencyKey =
      req.headers['x-idempotency-key'] || data.idempotencyKey;

    const result = await flutterwave.api.transferRecipients.create(
      data,
      traceId,
      idempotencyKey
    );

    res.json({
      success: true,
      message: 'Transfer recipient created successfully',
      data: result,
    });
  } catch (error) {
    handleError(res, error);
  }
}

/**
 * List transfer recipients
 * GET /api/transfer-recipients/list
 * POST /api/transfer-recipients/list
 */
async function listTransferRecipients(req, res) {
  try {
    const flutterwave = getFlutterwave();
    const params = req.body || req.query;

    const result = await flutterwave.api.transferRecipients.list(params);

    res.json({
      success: true,
      message: 'Transfer recipients retrieved successfully',
      data: result,
    });
  } catch (error) {
    handleError(res, error);
  }
}

function handleError(res, error) {
  console.error('Transfer Recipients API Error:', error);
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
  createTransferRecipient,
  listTransferRecipients,
};
