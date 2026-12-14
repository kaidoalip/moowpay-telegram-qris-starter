'use strict';

const crypto = require('crypto');

const BASE_URL = (process.env.MOOWPAY_BASE_URL || 'https://moowpay.web.id').replace(/\/$/, '');

function getApiKey() {
  const key = process.env.MOOWPAY_API_KEY;
  if (!key) throw new Error('MOOWPAY_API_KEY belum diatur di file .env');
  return key;
}

async function postApi(endpoint, body = {}) {
  const res = await fetch(`${BASE_URL}${endpoint}`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${getApiKey()}`,
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(body),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || json.success === false) {
    throw new Error(json.message || `MOOWPAY HTTP ${res.status}`);
  }
  return json;
}

async function createQris(amount, platform = process.env.MOOWPAY_PLATFORM || 'qris') {
  const res = await postApi('/api/create-qris', { amount: Number(amount), platform });
  return res.data;
}

async function checkStatus(transactionId) {
  return postApi('/api/status', { transaction_id: String(transactionId) });
}

async function cancelQris(transactionId) {
  return postApi('/api/cancel-qris', { transaction_id: String(transactionId) });
}

async function getBalance() {
  const res = await postApi('/api/balance', {});
  return res.data;
}

function verifyWebhookSignature(dataObj, incomingSignature, options = {}) {
  if (!dataObj || typeof incomingSignature !== 'string') return false;
  const sig = incomingSignature.trim();
  if (!/^[0-9a-f]{64}$/i.test(sig)) return false;

  if (options && options.timestamp !== undefined) {
    const ts = Number(options.timestamp);
    const maxAgeSec = Number(options.maxAgeSec || 300);
    if (!Number.isFinite(ts) || ts <= 0) return false;
    if (Math.abs(Math.floor(Date.now() / 1000) - ts) > maxAgeSec) return false;
  }

  const secret = String(
    (options && options.secret) || process.env.MOOWPAY_WEBHOOK_SECRET || getApiKey() || ''
  ).trim();
  if (!secret) return false;

  const expected = crypto
    .createHmac('sha256', secret)
    .update(JSON.stringify(dataObj))
    .digest('hex');

  const a = Buffer.from(expected, 'hex');
  const b = Buffer.from(sig, 'hex');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

module.exports = {
  createQris,
  checkStatus,
  cancelQris,
  getBalance,
  verifyWebhookSignature,
};
