const { getFlutterwave } = require('../config/flutterwave');

/**
 * Get wallet balance for a specific currency
 * GET /api/wallets/balance/:currency
 * POST /api/wallets/balance
 */
async function getBalance(req, res) {
  try {
    const flutterwave = getFlutterwave();
    const currency =
      req.params.currency || req.body.currency || req.query.currency;

    if (!currency) {
      return res.status(400).json({
        success: false,
        message: 'Currency is required (e.g., NGN, USD, KES)',
      });
    }

    const balance = await flutterwave.api.wallets.balance(currency);

    res.json({
      success: true,
      message: 'Wallet balance retrieved successfully',
      data: balance,
    });
  } catch (error) {
    handleError(res, error);
  }
}

/**
 * Get all wallet balances
 * GET /api/wallets/balances
 */
async function getAllBalances(req, res) {
  try {
    const flutterwave = getFlutterwave();
    const balances = await flutterwave.api.wallets.balances();

    res.json({
      success: true,
      message: 'All wallet balances retrieved successfully',
      data: balances,
    });
  } catch (error) {
    handleError(res, error);
  }
}

/**
 * Resolve wallet account
 * POST /api/wallets/resolve
 */
async function resolveAccount(req, res) {
  try {
    const flutterwave = getFlutterwave();
    const { account_number, bank_code } = req.body;

    if (!account_number || !bank_code) {
      return res.status(400).json({
        success: false,
        message: 'account_number and bank_code are required',
      });
    }

    const result = await flutterwave.api.wallets.accountResolve({
      account_number,
      bank_code,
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
  console.error('Wallets API Error:', error);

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
  getBalance,
  getAllBalances,
  resolveAccount,
};
