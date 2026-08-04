const { getFlutterwave } = require('../config/flutterwave');

/**
 * Calculate transaction fee
 * POST /api/fees/calculate
 * GET /api/fees/calculate
 */
async function calculateFee(req, res) {
  try {
    const flutterwave = getFlutterwave();
    const data = req.body || req.query;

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

    if (!data.payment_method) {
      return res.status(400).json({
        success: false,
        message:
          'payment_method is required (card, bank_transfer, mobile_money, ussd)',
      });
    }

    if (!data.country) {
      return res.status(400).json({
        success: false,
        message: 'country is required (e.g., NG, GH, KE)',
      });
    }

    const traceId = req.headers['x-trace-id'] || `trace-${Date.now()}`;

    const result = await flutterwave.api.fees.retrieve(data, traceId);

    res.json({
      success: true,
      message: 'Fee calculated successfully',
      data: result,
    });
  } catch (error) {
    handleError(res, error);
  }
}

function handleError(res, error) {
  console.error('Fees API Error:', error);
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
  calculateFee,
};
