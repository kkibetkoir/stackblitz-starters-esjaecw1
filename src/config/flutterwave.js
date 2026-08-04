const { Flutterwave } = require('flutterwave-node-v4');
require('dotenv').config();

let flutterwaveInstance = null;

/**
 * Initialize Flutterwave SDK with credentials from environment variables
 */
function initializeFlutterwave() {
  const clientId = process.env.FLW_CLIENT_ID;
  const clientSecret = process.env.FLW_CLIENT_SECRET;
  const encryptionKey = process.env.FLW_ENCRYPTION_KEY;
  const environment = process.env.FLW_ENVIRONMENT || 'sandbox';

  if (!clientId || !clientSecret) {
    throw new Error(
      'Missing Flutterwave credentials. Please check your .env file.'
    );
  }

  return new Flutterwave({
    clientId,
    clientSecret,
    encryptionKey: encryptionKey || undefined,
    environment: environment === 'live' ? 'live' : 'sandbox',
  });
}

/**
 * Get or create Flutterwave instance (singleton)
 */
function getFlutterwave() {
  if (!flutterwaveInstance) {
    flutterwaveInstance = initializeFlutterwave();
  }
  return flutterwaveInstance;
}

/**
 * Refresh Flutterwave instance (useful for credential rotation)
 */
function refreshFlutterwave() {
  flutterwaveInstance = initializeFlutterwave();
  return flutterwaveInstance;
}

module.exports = {
  getFlutterwave,
  refreshFlutterwave,
  initializeFlutterwave,
};
