const { getFlutterwave } = require('../config/flutterwave');
const { v4: uuidv4 } = require('uuid');

/**
 * Create a direct transfer
 * POST /api/transfers/direct
 */
async function createDirectTransfer(req, res) {
  try {
    const flutterwave = getFlutterwave();
    const data = req.body;

    // Generate reference if not provided
    if (!data.reference) {
      data.reference = `transfer-${Date.now()}-${uuidv4().substring(0, 8)}`;
    }

    const transfer = await flutterwave.api.transfers.directTransfer(data);

    res.json({
      success: true,
      message: 'Transfer created successfully',
      data: transfer,
    });
  } catch (error) {
    handleError(res, error);
  }
}

/**
 * List transfers
 * GET /api/transfers/list
 * POST /api/transfers/list
 */
async function listTransfers(req, res) {
  try {
    const flutterwave = getFlutterwave();
    const params = req.body || req.query;
    const traceId = req.headers['x-trace-id'] || `trace-${Date.now()}`;

    const result = await flutterwave.api.transfers.list(params, traceId);

    res.json({
      success: true,
      message: 'Transfers retrieved successfully',
      data: result,
    });
  } catch (error) {
    handleError(res, error);
  }
}

/**
 * Retrieve a transfer
 * GET /api/transfers/:id
 * POST /api/transfers/retrieve
 */
async function retrieveTransfer(req, res) {
  try {
    const flutterwave = getFlutterwave();
    const id = req.params.id || req.body.id;
    const traceId = req.headers['x-trace-id'] || `trace-${Date.now()}`;

    if (!id) {
      return res.status(400).json({
        success: false,
        message: 'Transfer ID is required',
      });
    }

    const transfer = await flutterwave.api.transfers.retrieve(id, traceId);

    res.json({
      success: true,
      message: 'Transfer retrieved successfully',
      data: transfer,
    });
  } catch (error) {
    handleError(res, error);
  }
}

/**
 * Initiate bulk transfer
 * POST /api/transfers/bulk
 */
async function createBulkTransfer(req, res) {
  try {
    const flutterwave = getFlutterwave();
    const { transfers, reference } = req.body;

    if (!transfers || !Array.isArray(transfers) || transfers.length === 0) {
      return res.status(400).json({
        success: false,
        message:
          'Transfers array is required and must contain at least one transfer',
      });
    }

    const bulkData = {
      reference: reference || `bulk-${Date.now()}-${uuidv4().substring(0, 8)}`,
      transfers: transfers,
    };

    const result = await flutterwave.api.transfers.bulk(bulkData);

    res.json({
      success: true,
      message: 'Bulk transfer initiated successfully',
      data: result,
    });
  } catch (error) {
    handleError(res, error);
  }
}

/**
 * Get transfer rates
 * POST /api/transfers/rates
 */
async function getTransferRates(req, res) {
  try {
    const flutterwave = getFlutterwave();
    const { sourceCurrency, destinationCurrency, amount } = req.body;

    if (!sourceCurrency || !destinationCurrency || !amount) {
      return res.status(400).json({
        success: false,
        message: 'sourceCurrency, destinationCurrency, and amount are required',
      });
    }

    const rates = await flutterwave.api.transferRates.get({
      sourceCurrency,
      destinationCurrency,
      amount,
    });

    res.json({
      success: true,
      message: 'Transfer rates retrieved successfully',
      data: rates,
    });
  } catch (error) {
    handleError(res, error);
  }
}

function handleError(res, error) {
  console.error('Transfers API Error:', error);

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
  createDirectTransfer,
  listTransfers,
  retrieveTransfer,
  createBulkTransfer,
  getTransferRates,
};
