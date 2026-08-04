const { getFlutterwave } = require('../config/flutterwave');

/**
 * List mobile networks
 * GET /api/mobile-networks/list/:country
 * POST /api/mobile-networks/list
 */
async function listMobileNetworks(req, res) {
  try {
    const flutterwave = getFlutterwave();
    const country = req.params.country || req.body.country || req.query.country;

    if (!country) {
      return res.status(400).json({
        success: false,
        message: 'country is required (e.g., CG, GH, KE)',
      });
    }

    const traceId = req.headers['x-trace-id'] || `trace-${Date.now()}`;

    const result = await flutterwave.api.mobileNetworks.list(
      { country },
      traceId
    );

    res.json({
      success: true,
      message: 'Mobile networks retrieved successfully',
      data: result,
    });
  } catch (error) {
    handleError(res, error);
  }
}

function handleError(res, error) {
  console.error('Mobile Networks API Error:', error);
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
  listMobileNetworks,
};
