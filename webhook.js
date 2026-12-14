'use strict';

require('dotenv').config();
const express = require('express');
const { verifyWebhookSignature } = require('./lib/moowpay');

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '100kb' }));

const PORT = Number(process.env.WEBHOOK_PORT || 3001);
const processedTransactions = new Set(); // Ganti dengan tabel/unique key database di produksi

app.post('/webhook/moowpay', (req, res) => {
  const sig = req.get('X-Signature') || '';
  const ts = req.get('X-Timestamp') || '';
  const data = req.body && req.body.data;

  // 1. Wajib verifikasi X-Timestamp (anti-replay maks 5 menit) & HMAC-SHA256 sebelum memproses order
  if (!verifyWebhookSignature(data, sig, { timestamp: ts, maxAgeSec: 300 })) {
    return res.status(401).json({ success: false, message: 'Invalid X-Signature or X-Timestamp' });
  }

  // 2. Proteksi idempotency agar transaksi tidak diproses ganda
  if (processedTransactions.has(data.transaction_id)) {
    return res.status(200).json({ success: true, duplicate: true });
  }

  if (data.status === 'sukses') {
    processedTransactions.add(data.transaction_id);
    // TODO: Update status order di database & kirim produk digital ke pembeli
    console.log(`[LUNAS] ${data.transaction_id} (${data.platform}) Rp${data.total}`);
  } else if (data.status === 'expired') {
    console.log(`[EXPIRED] ${data.transaction_id}`);
  }

  return res.status(200).json({ success: true });
});

app.listen(PORT, () => {
  console.log(`MOOWPAY Webhook listener aktif di http://localhost:${PORT}/webhook/moowpay`);
});
