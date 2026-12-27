const crypto = require("crypto");

const CASHFREE_API_VERSION = "2023-08-01";

const getCashfreeBaseUrl = () => {
  return process.env.CASHFREE_ENV === "production"
    ? "https://api.cashfree.com/pg"
    : "https://sandbox.cashfree.com/pg";
};

const isCashfreeConfigured = () => {
  return Boolean(
    process.env.CASHFREE_APP_ID && process.env.CASHFREE_SECRET_KEY
  );
};

/**
 * Creates a Cashfree PG order server-side.
 * Falls back to a clearly marked local-dev sandbox session only in non-production
 * when Cashfree credentials are not yet configured.
 */
const createCashfreeOrder = async ({
  orderId,
  amount,
  customerId,
  customerName,
  customerEmail,
  customerPhone,
  returnUrl,
}) => {
  if (!isCashfreeConfigured()) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("Cashfree credentials are not configured in production.");
    }
    return {
      mode: "dev-sandbox-mock",
      cfOrderId: `dev_cf_${orderId}`,
      paymentSessionId: `dev_session_${orderId}`,
      orderStatus: "ACTIVE",
    };
  }

  const response = await fetch(`${getCashfreeBaseUrl()}/orders`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-version": CASHFREE_API_VERSION,
      "x-client-id": process.env.CASHFREE_APP_ID,
      "x-client-secret": process.env.CASHFREE_SECRET_KEY,
    },
    body: JSON.stringify({
      order_id: orderId,
      order_amount: amount,
      order_currency: "INR",
      customer_details: {
        customer_id: String(customerId),
        customer_name: customerName,
        customer_email: customerEmail,
        customer_phone: customerPhone || "9999999999",
      },
      order_meta: {
        return_url: returnUrl,
      },
    }),
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data?.message || "Failed to create Cashfree order.");
  }

  return {
    mode: process.env.CASHFREE_ENV === "production" ? "production" : "sandbox",
    cfOrderId: data.cf_order_id,
    paymentSessionId: data.payment_session_id,
    orderStatus: data.order_status,
  };
};

/**
 * Fetches order status directly from Cashfree (server-side verification).
 */
const fetchCashfreeOrder = async (orderId) => {
  if (!isCashfreeConfigured()) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("Cashfree credentials are not configured.");
    }
    return {
      mode: "dev-sandbox-mock",
      order_id: orderId,
      order_status: "PAID",
      cf_order_id: `dev_cf_${orderId}`,
    };
  }

  const response = await fetch(`${getCashfreeBaseUrl()}/orders/${orderId}`, {
    method: "GET",
    headers: {
      "x-api-version": CASHFREE_API_VERSION,
      "x-client-id": process.env.CASHFREE_APP_ID,
      "x-client-secret": process.env.CASHFREE_SECRET_KEY,
    },
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data?.message || "Failed to verify Cashfree order.");
  }

  return data;
};

/**
 * Verifies Cashfree webhook HMAC-SHA256 signature against the raw request body.
 */
const verifyCashfreeWebhookSignature = ({
  rawBody,
  timestamp,
  signature,
}) => {
  const secret =
    process.env.CASHFREE_WEBHOOK_SECRET || process.env.CASHFREE_SECRET_KEY;

  if (!secret || !timestamp || !signature || !rawBody) {
    return false;
  }

  const signedPayload = `${timestamp}${rawBody.toString("utf8")}`;
  const expectedSignature = crypto
    .createHmac("sha256", secret)
    .update(signedPayload)
    .digest("base64");

  const sigBuf = Buffer.from(signature);
  const expBuf = Buffer.from(expectedSignature);

  if (sigBuf.length !== expBuf.length) {
    return false;
  }

  return crypto.timingSafeEqual(sigBuf, expBuf);
};

module.exports = {
  isCashfreeConfigured,
  createCashfreeOrder,
  fetchCashfreeOrder,
  verifyCashfreeWebhookSignature,
};
