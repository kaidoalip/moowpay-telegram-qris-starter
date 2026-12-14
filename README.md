# MOOWPAY Telegram QRIS Starter (Node.js)

Starter kit siap pakai untuk membangun **Bot Telegram pembayaran QRIS otomatis** dan **Webhook listener aman (HMAC-SHA256)** menggunakan REST API **[MOOWPAY GATEWAY](https://moowpay.web.id/)**.

Mendukung dua jalur pembayaran dalam satu API:
- **QRIS Instan (`qris`)** — langsung aktif setelah daftar tanpa connect merchant dan tanpa Activation Key.
- **Merchant Sendiri (`gopay` / `shopee`)** — dana masuk langsung ke akun merchant pribadi Anda (tersedia **Key Gratis 3 Hari** sekali klik di Dashboard).

## Fitur Utama

- Pembuatan QRIS dinamis 15 menit via `POST /api/create-qris`
- Render gambar QR cepat langsung dari `data.qr_string` memakai `qrcode`
- Pengecekan status otomatis (`POST /api/status`) & pembatalan tagihan pending (`POST /api/cancel-qris`)
- Listener Webhook real-time (`webhook.js`) dengan verifikasi `X-Signature` (**HMAC-SHA256** + `crypto.timingSafeEqual`) & proteksi *idempotency*

## Cara Menjalankan (3 Langkah)

1. **Clone & install dependensi** (butuh Node.js 18+):
   ```bash
   git clone https://github.com/kaidoalip/moowpay-telegram-qris-starter.git
   cd moowpay-telegram-qris-starter
   npm install
   ```

2. **Siapkan konfigurasi `.env`:**
   ```bash
   cp .env.example .env
   ```
   Isi `BOT_TOKEN` dari `@BotFather` dan `MOOWPAY_API_KEY` dari halaman Profile/Dashboard di [moowpay.web.id](https://moowpay.web.id/register).

3. **Jalankan bot atau webhook listener:**
   ```bash
   npm start        # Menjalankan Bot Telegram (bot.js)
   npm run webhook  # Menjalankan Webhook HMAC-SHA256 listener (webhook.js)
   ```

## Dokumentasi & Panduan Lengkap

- [Website & Dashboard MOOWPAY GATEWAY](https://moowpay.web.id/)
- [Dokumentasi REST API Lengkap](https://moowpay.web.id/docs)
- [Pusat Keamanan & Privasi (Trust Center)](https://moowpay.web.id/keamanan)
- [Tutorial: Cara Membuat Pembayaran QRIS Otomatis di Bot Telegram (Node.js & Telegraf)](https://moowpay.web.id/blog/cara-membuat-qris-otomatis-bot-telegram-nodejs)
- [Panduan: QRIS Instan vs Merchant Sendiri di MOOWPAY](https://moowpay.web.id/blog/qris-instan-vs-merchant-sendiri-moowpay)
- [Keamanan: Cara Kerja Webhook QRIS Otomatis & Verifikasi HMAC-SHA256](https://moowpay.web.id/blog/cara-kerja-webhook-qris-otomatis-hmac-sha256)

## Lisensi

Dirilis di bawah lisensi [MIT](./LICENSE).
