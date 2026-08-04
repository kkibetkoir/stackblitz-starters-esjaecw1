const { getFlutterwave } = require('../config/flutterwave');
const { v4: uuidv4 } = require('uuid');

/**
 * Create a virtual account
 * POST /api/virtual-accounts/create
 */
async function createVirtualAccount(req, res) {
  try {
    const flutterwave = getFlutterwave();
    const data = req.body;

    if (!data.reference) {
      data.reference = `va-${Date.now()}-${uuidv4().substring(0, 8)}`;
    }

    if (!data.customer_id && !data.customer) {
      return res.status(400).json({
        success: false,
        message: 'customer_id or customer object is required',
      });
    }

    const result = await flutterwave.api.virtualAccounts.create(data);

    res.json({
      success: true,
      message: 'Virtual account created successfully',
      data: result,
    });
  } catch (error) {
    handleError(res, error);
  }
}

/**
 * List virtual accounts
 * GET /api/virtual-accounts/list
 * POST /api/virtual-accounts/list
 */
async function listVirtualAccounts(req, res) {
  try {
    const flutterwave = getFlutterwave();
    const params = req.body || req.query;

    const result = await flutterwave.api.virtualAccounts.list(params);

    res.json({
      success: true,
      message: 'Virtual accounts retrieved successfully',
      data: result,
    });
  } catch (error) {
    handleError(res, error);
  }
}

/**
 * Retrieve a virtual account
 * GET /api/virtual-accounts/:id
 * POST /api/virtual-accounts/retrieve
 */
async function retrieveVirtualAccount(req, res) {
  try {
    const flutterwave = getFlutterwave();
    const id = req.params.id || req.body.id;

    if (!id) {
      return res.status(400).json({
        success: false,
        message: 'Virtual account ID is required',
      });
    }

    const result = await flutterwave.api.virtualAccounts.retrieve(id);

    res.json({
      success: true,
      message: 'Virtual account retrieved successfully',
      data: result,
    });
  } catch (error) {
    handleError(res, error);
  }
}

/**
 * Update a virtual account
 * PUT /api/virtual-accounts/:id
 * POST /api/virtual-accounts/update
 */
async function updateVirtualAccount(req, res) {
  try {
    const flutterwave = getFlutterwave();
    const id = req.params.id || req.body.id;
    const data = req.body;

    if (!id) {
      return res.status(400).json({
        success: false,
        message: 'Virtual account ID is required',
      });
    }

    delete data.id; // Remove id from data to avoid conflicts

    const result = await flutterwave.api.virtualAccounts.update(id, data);

    res.json({
      success: true,
      message: 'Virtual account updated successfully',
      data: result,
    });
  } catch (error) {
    handleError(res, error);
  }
}

function handleError(res, error) {
  console.error('Virtual Accounts API Error:', error);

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
  createVirtualAccount,
  listVirtualAccounts,
  retrieveVirtualAccount,
  updateVirtualAccount,
};
