const { getFlutterwave } = require('../config/flutterwave');

/**
 * List banks in a country
 * GET /api/banks/list/:country
 * POST /api/banks/list
 */
async function listBanks(req, res) {
  try {
    const flutterwave = getFlutterwave();
    const country = req.params.country || req.body.country || req.query.country;

    if (!country) {
      return res.status(400).json({
        success: false,
        message: 'Country code is required (e.g., NG, GH, KE)',
      });
    }

    const banks = await flutterwave.api.banks.list(country);
    res.json({
      success: true,
      message: 'Banks retrieved successfully',
      data: banks,
    });
  } catch (error) {
    handleError(res, error);
  }
}

/**
 * Get bank branches
 * GET /api/banks/branches/:bankId
 * POST /api/banks/branches
 */
async function getBranches(req, res) {
  try {
    const flutterwave = getFlutterwave();
    const bankId = req.params.bankId || req.body.bankId;

    if (!bankId) {
      return res.status(400).json({
        success: false,
        message: 'Bank ID is required',
      });
    }

    const branches = await flutterwave.api.banks.branches(bankId);
    res.json({
      success: true,
      message: 'Bank branches retrieved successfully',
      data: branches,
    });
  } catch (error) {
    handleError(res, error);
  }
}

/**
 * Resolve bank account
 * POST /api/banks/resolve
 */
async function resolveAccount(req, res) {
  try {
    const flutterwave = getFlutterwave();
    const { account, currency } = req.body;

    if (!account || !currency) {
      return res.status(400).json({
        success: false,
        message: 'Account details and currency are required',
      });
    }

    const result = await flutterwave.api.banks.resolve({
      account,
      currency,
    });

    res.json({
      success: true,
      message: 'Account resolved successfully',
      data: result,
    });
  } catch (error) {
    handleError(res, error);
  }
}

function handleError(res, error) {
  console.error('Banks API Error:', error);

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
  listBanks,
  getBranches,
  resolveAccount,
};
