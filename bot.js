'use strict';

require('dotenv').config();
const { Telegraf } = require('telegraf');
const QRCode = require('qrcode');
const { createQris, checkStatus, cancelQris } = require('./lib/moowpay');

if (!process.env.BOT_TOKEN) {
  console.error('BOT_TOKEN belum diisi di file .env');
  process.exit(1);
}

const bot = new Telegraf(process.env.BOT_TOKEN);
const activeOrders = new Map();

bot.start((ctx) => {
  ctx.reply(
    [
      'Halo! Ini demo Bot Telegram QRIS Otomatis menggunakan MOOWPAY GATEWAY.',
      '',
      'Perintah tersedia:',
      '/beli - Buat tagihan QRIS uji coba Rp15.000',
      '/batal - Batalkan tagihan pending terakhir',
    ].join('\n')
  );
});

bot.command('beli', async (ctx) => {
  try {
    const order = await createQris(15000);
    const qrBuffer = await QRCode.toBuffer(order.qr_string, { width: 512, margin: 2 });

    const msg = await ctx.replyWithPhoto(
      { source: qrBuffer },
      {
        caption: [
          'Tagihan QRIS Otomatis',
          `ID: ${order.transaction_id}`,
          `Total Bayar: Rp${Number(order.total).toLocaleString('id-ID')}`,
          `Berlaku hingga: ${order.expired_at}`,
          '',
          'Scan QR dengan e-wallet atau mobile banking apa saja. Pesanan diproses otomatis.',
        ].join('\n'),
      }
    );

    activeOrders.set(ctx.from.id, order.transaction_id);

    // Polling ringan tiap 5 detik (untuk trafik tinggi gunakan webhook.js)
    const timer = setInterval(async () => {
      try {
        const res = await checkStatus(order.transaction_id);
        const status = res.status || (res.data && res.data.status);
        if (status === 'sukses') {
          clearInterval(timer);
          activeOrders.delete(ctx.from.id);
          await ctx.reply(`Pembayaran ${order.transaction_id} berhasil! Produk Anda sedang dikirim.`);
        } else if (status === 'expired' || status === 'cancelled') {
          clearInterval(timer);
          activeOrders.delete(ctx.from.id);
          await ctx.telegram
            .editMessageCaption(
              ctx.chat.id,
              msg.message_id,
              undefined,
              `Tagihan ${order.transaction_id} sudah ${status}. Ketik /beli untuk membuat tagihan baru.`
            )
            .catch(() => {});
        }
      } catch (_) {}
    }, 5000);
  } catch (err) {
    ctx.reply(`Gagal membuat QRIS: ${err.message}`);
  }
});

bot.command('batal', async (ctx) => {
  const trxId = activeOrders.get(ctx.from.id);
  if (!trxId) return ctx.reply('Tidak ada tagihan pending yang aktif.');
  try {
    await cancelQris(trxId);
    activeOrders.delete(ctx.from.id);
    ctx.reply(`Tagihan ${trxId} berhasil dibatalkan.`);
  } catch (err) {
    ctx.reply(`Gagal membatalkan tagihan: ${err.message}`);
  }
});

bot.launch().then(() => console.log('Bot QRIS MOOWPAY siap menerima pesanan!'));
process.once('SIGINT', () => bot.stop('SIGINT'));
process.once('SIGTERM', () => bot.stop('SIGTERM'));
