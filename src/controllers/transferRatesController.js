const { getFlutterwave } = require('../config/flutterwave');

/**
 * Get transfer rates
 * POST /api/transfer-rates/get
 * GET /api/transfer-rates/get
 */
async function getTransferRates(req, res) {
  try {
    const flutterwave = getFlutterwave();
    const data = req.body || req.query;

    if (!data.source_currency) {
      return res.status(400).json({
        success: false,
        message: 'source_currency is required',
      });
    }

    if (!data.destination_currency) {
      return res.status(400).json({
        success: false,
        message: 'destination_currency is required',
      });
    }

    if (!data.amount) {
      return res.status(400).json({
        success: false,
        message: 'amount is required',
      });
    }

    const result = await flutterwave.api.transferRates.get(data);

    res.json({
      success: true,
      message: 'Transfer rates retrieved successfully',
      data: result,
    });
  } catch (error) {
    handleError(res, error);
  }
}

function handleError(res, error) {
  console.error('Transfer Rates API Error:', error);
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
  getTransferRates,
};
