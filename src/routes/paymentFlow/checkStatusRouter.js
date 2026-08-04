const express = require('express');
const router = express.Router();

let paymentWebSocket = null;

function setPaymentWebSocket(ws) {
  paymentWebSocket = ws;
}

/**
 * Check payment status
 * POST /api/flow/status
 */
router.post('/', async (req, res) => {
  try {
    const { checkoutId } = req.body;

    if (!checkoutId) {
      return res.status(400).json({
        success: false,
        message: 'checkoutId is required',
      });
    }

    if (!paymentWebSocket) {
      return res.status(500).json({
        success: false,
        message: 'WebSocket not initialized',
      });
    }

    const status = paymentWebSocket.getPaymentStatus(checkoutId);

    if (!status) {
      return res.status(404).json({
        success: false,
        message: 'Payment session not found',
        checkoutId: checkoutId,
      });
    }

    res.json({
      success: true,
      checkoutId: checkoutId,
      status: status,
    });
  } catch (error) {
    console.error('Status check error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to check payment status',
      error: error.message,
    });
  }
});

/**
 * Get payment status by checkout ID (GET method)
 * GET /api/flow/status/:checkoutId
 */
router.get('/:checkoutId', async (req, res) => {
  try {
    const { checkoutId } = req.params;

    if (!checkoutId) {
      return res.status(400).json({
        success: false,
        message: 'checkoutId is required',
      });
    }

    if (!paymentWebSocket) {
      return res.status(500).json({
        success: false,
        message: 'WebSocket not initialized',
      });
    }

    const status = paymentWebSocket.getPaymentStatus(checkoutId);

    if (!status) {
      return res.status(404).json({
        success: false,
        message: 'Payment session not found',
        checkoutId: checkoutId,
      });
    }

    res.json({
      success: true,
      checkoutId: checkoutId,
      status: status,
    });
  } catch (error) {
    console.error('Status check error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to check payment status',
      error: error.message,
    });
  }
});

module.exports = {
  router,
  setPaymentWebSocket,
};
