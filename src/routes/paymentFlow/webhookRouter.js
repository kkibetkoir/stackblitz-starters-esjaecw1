const express = require('express');
const router = express.Router();

let paymentWebSocket = null;

function setPaymentWebSocket(ws) {
  paymentWebSocket = ws;
}

/**
 * Flutterwave Webhook endpoint
 * POST /api/flow/webhook/flutterwave
 */
router.post(
  '/flutterwave',
  express.raw({ type: 'application/json' }),
  async (req, res) => {
    try {
      const signature = req.headers['verif-hash'];
      const rawBody = req.body.toString('utf8');

      console.log('Webhook received:', {
        signature: signature,
        body: rawBody,
      });

      // In production, validate signature here
      // const validator = new WebhookValidator(process.env.WEBHOOK_SECRET_HASH);
      // if (!validator.validate(rawBody, signature)) {
      //   return res.sendStatus(401);
      // }

      const event = JSON.parse(rawBody);
      console.log('Webhook event:', event.event);

      // Handle different event types
      switch (event.event) {
        case 'charge.completed':
          await handleChargeCompleted(event.data);
          break;
        case 'transfer.completed':
          await handleTransferCompleted(event.data);
          break;
        case 'virtual_account.credited':
          await handleVirtualAccountCredited(event.data);
          break;
        default:
          console.log('Unhandled webhook event:', event.event);
      }

      res.sendStatus(200);
    } catch (error) {
      console.error('Webhook error:', error);
      res.sendStatus(500);
    }
  }
);

/**
 * Handle charge completed event
 */
async function handleChargeCompleted(data) {
  console.log('Charge completed:', data.id);

  if (paymentWebSocket) {
    // Find session by reference or transaction ID
    const checkoutId = `CARD-${Date.now()}-${Math.random()
      .toString(36)
      .substring(2, 10)}`;
    paymentWebSocket.updatePaymentStatus(checkoutId, 'completed', {
      transactionId: data.id,
      amount: data.amount,
      reference: data.tx_ref,
    });
  }
}

/**
 * Handle transfer completed event
 */
async function handleTransferCompleted(data) {
  console.log('Transfer completed:', data.id);
}

/**
 * Handle virtual account credited event
 */
async function handleVirtualAccountCredited(data) {
  console.log('Virtual account credited:', data.account_number);
}

module.exports = {
  router,
  setPaymentWebSocket,
};
