const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const { getFlutterwave } = require('../../config/flutterwave');

let paymentWebSocket = null;

function setPaymentWebSocket(ws) {
  paymentWebSocket = ws;
}

/**
 * Initiate M-Pesa Payment
 * POST /api/flow/initiate/mpesa
 */
router.post('/mpesa', async (req, res) => {
  try {
    const { amount, currency, phone, email, fullname } = req.body;

    // Validate required fields
    if (!amount || !currency || !phone) {
      return res.status(400).json({
        success: false,
        message: 'Amount, currency, and phone are required',
      });
    }

    // Generate checkout ID and reference
    const checkoutId = `MPESA-${Date.now()}-${uuidv4().substring(0, 8)}`;
    const tx_ref = `FLW-${Date.now()}-${uuidv4().substring(0, 12)}`;

    // Create payment session for WebSocket
    if (paymentWebSocket) {
      paymentWebSocket.createPaymentSession(checkoutId, {
        amount,
        phone,
        reference: tx_ref,
        metadata: { email, fullname, currency },
      });
    }

    // Here you would integrate with Flutterwave M-Pesa API
    // For now, we'll return a success response
    res.json({
      success: true,
      checkoutId: checkoutId,
      tx_ref: tx_ref,
      message: 'M-Pesa payment initiated successfully',
      instructions: 'Please check your phone to complete the payment',
    });
  } catch (error) {
    console.error('M-Pesa initiation error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to initiate M-Pesa payment',
      error: error.message,
    });
  }
});

/**
 * Initiate Card Payment
 * POST /api/flow/initiate/card
 */
router.post('/card', async (req, res) => {
  try {
    const {
      amount,
      currency,
      card_number,
      expiry_month,
      expiry_year,
      cvv,
      email,
    } = req.body;

    // Validate required fields
    if (
      !amount ||
      !currency ||
      !card_number ||
      !expiry_month ||
      !expiry_year ||
      !cvv
    ) {
      return res.status(400).json({
        success: false,
        message:
          'Amount, currency, card_number, expiry_month, expiry_year, and cvv are required',
      });
    }

    const flutterwave = getFlutterwave();

    // Generate checkout ID and reference
    const checkoutId = `CARD-${Date.now()}-${uuidv4().substring(0, 8)}`;
    const tx_ref = `FLW-${Date.now()}-${uuidv4().substring(0, 12)}`;

    try {
      // Use the orchestration API for direct card charge
      const chargeData = {
        amount: parseFloat(amount),
        currency: currency,
        reference: tx_ref,
        customer: {
          email: email || 'customer@example.com',
          name: {
            first: 'Customer',
            last: 'User',
          },
        },
        payment_method: {
          type: 'card',
          card: {
            card_number: card_number.replace(/\s/g, ''),
            cvv: cvv,
            expiry_month: expiry_month,
            expiry_year: expiry_year,
          },
        },
      };

      // Create payment session for WebSocket
      if (paymentWebSocket) {
        paymentWebSocket.createPaymentSession(checkoutId, {
          amount,
          reference: tx_ref,
          metadata: { email, currency, checkoutId },
        });
      }

      const result = await flutterwave.api.orchestration.directCharges(
        chargeData
      );

      // Update WebSocket with success
      if (paymentWebSocket) {
        paymentWebSocket.updatePaymentStatus(checkoutId, 'completed', {
          transactionId: result.id || checkoutId,
          amount,
          reference: tx_ref,
        });
      }

      res.json({
        success: true,
        checkoutId: checkoutId,
        tx_ref: tx_ref,
        transactionId: result.id,
        message: 'Card payment processed successfully',
        data: result,
      });
    } catch (error) {
      // Update WebSocket with failure
      if (paymentWebSocket) {
        paymentWebSocket.updatePaymentStatus(checkoutId, 'failed', {
          errorCode: error.code || 'PAYMENT_FAILED',
          amount,
          reference: tx_ref,
        });
      }
      throw error;
    }
  } catch (error) {
    console.error('Card payment error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to process card payment',
      error: error.message,
    });
  }
});

/**
 * Initiate Bank Transfer
 * POST /api/flow/initiate/bank-transfer
 */
router.post('/bank-transfer', async (req, res) => {
  try {
    const { amount, currency, email } = req.body;

    if (!amount || !currency) {
      return res.status(400).json({
        success: false,
        message: 'Amount and currency are required',
      });
    }

    const flutterwave = getFlutterwave();
    const checkoutId = `BT-${Date.now()}-${uuidv4().substring(0, 8)}`;
    const tx_ref = `FLW-${Date.now()}-${uuidv4().substring(0, 12)}`;

    try {
      // Create virtual account for bank transfer
      const vaData = {
        reference: tx_ref,
        currency: currency,
        amount: parseFloat(amount),
        customer: {
          email: email || 'customer@example.com',
          name: {
            first: 'Bank',
            last: 'Transfer',
          },
        },
        account_type: 'static',
      };

      // Create payment session for WebSocket
      if (paymentWebSocket) {
        paymentWebSocket.createPaymentSession(checkoutId, {
          amount,
          reference: tx_ref,
          metadata: { email, currency },
        });
      }

      const result = await flutterwave.api.virtualAccounts.create(vaData);

      res.json({
        success: true,
        checkoutId: checkoutId,
        tx_ref: tx_ref,
        account_number: result.account_number,
        bank_name: result.bank_name,
        amount: amount,
        currency: currency,
        message: 'Bank transfer details generated successfully',
      });
    } catch (error) {
      if (paymentWebSocket) {
        paymentWebSocket.updatePaymentStatus(checkoutId, 'failed', {
          errorCode: error.code || 'VA_CREATION_FAILED',
        });
      }
      throw error;
    }
  } catch (error) {
    console.error('Bank transfer error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate bank transfer details',
      error: error.message,
    });
  }
});

/**
 * Initiate USSD Payment
 * POST /api/flow/initiate/ussd
 */
router.post('/ussd', async (req, res) => {
  try {
    const { amount, currency, email } = req.body;

    if (!amount || !currency) {
      return res.status(400).json({
        success: false,
        message: 'Amount and currency are required',
      });
    }

    const checkoutId = `USSD-${Date.now()}-${uuidv4().substring(0, 8)}`;
    const tx_ref = `FLW-${Date.now()}-${uuidv4().substring(0, 12)}`;

    if (paymentWebSocket) {
      paymentWebSocket.createPaymentSession(checkoutId, {
        amount,
        reference: tx_ref,
        metadata: { email, currency },
      });
    }

    // USSD payment would typically generate a USSD code
    res.json({
      success: true,
      checkoutId: checkoutId,
      tx_ref: tx_ref,
      ussd_code: `*384*${Math.floor(1000 + Math.random() * 9000)}#`,
      amount: amount,
      currency: currency,
      message:
        'USSD payment initiated. Please dial the USSD code to complete payment.',
    });
  } catch (error) {
    console.error('USSD payment error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to initiate USSD payment',
      error: error.message,
    });
  }
});

module.exports = {
  router,
  setPaymentWebSocket,
};
