const { getFlutterwave } = require('../config/flutterwave');

/**
 * List settlements
 * GET /api/settlements/list
 * POST /api/settlements/list
 */
async function listSettlements(req, res) {
  try {
    const flutterwave = getFlutterwave();
    const params = req.body || req.query;
    const traceId = req.headers['x-trace-id'] || `trace-${Date.now()}`;

    const result = await flutterwave.api.settlements.list(params, traceId);

    res.json({
      success: true,
      message: 'Settlements retrieved successfully',
      data: result,
    });
  } catch (error) {
    handleError(res, error);
  }
}

/**
 * Retrieve a settlement
 * GET /api/settlements/:id
 * POST /api/settlements/retrieve
 */
async function retrieveSettlement(req, res) {
  try {
    const flutterwave = getFlutterwave();
    const id = req.params.id || req.body.id;
    const traceId = req.headers['x-trace-id'] || `trace-${Date.now()}`;

    if (!id) {
      return res.status(400).json({
        success: false,
        message: 'Settlement ID is required',
      });
    }

    const result = await flutterwave.api.settlements.retrieve(id, traceId);

    res.json({
      success: true,
      message: 'Settlement retrieved successfully',
      data: result,
    });
  } catch (error) {
    handleError(res, error);
  }
}

function handleError(res, error) {
  console.error('Settlements API Error:', error);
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
  listSettlements,
  retrieveSettlement,
};
