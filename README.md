# WhatsApp Auto-Send Bot

Bot sederhana berbasis Node.js untuk mengirim pesan otomatis ke kontak WhatsApp yang telah ditentukan. Menggunakan library `whatsapp-web.js` untuk integrasi dengan WhatsApp Web.

## Fitur
- **Autentikasi sekali**: Pindai QR code pada pertama kali, sesi disimpan untuk penggunaan selanjutnya.
- **Konfigurasi fleksibel**: Gunakan `config.json` untuk mengatur kontak, pesan, dan jumlah pengulangan.
- **Pengiriman otomatis**: Kirim pesan berulang ke setiap kontak setelah autentikasi berhasil.
- **Penyimpanan sesi lokal**: Sesi login disimpan di folder `.wwebjs_auth` untuk kemudahan.

## Persyaratan
- **Node.js**: Versi 14 atau lebih baru (unduh dari [nodejs.org](https://nodejs.org/)).
- **WhatsApp**: Akun WhatsApp aktif di ponsel (untuk pemindaian QR).
- **Koneksi internet**: Stabil untuk autentikasi dan pengiriman pesan.
- **Sistem operasi**: Windows, macOS, atau Linux.

## Instalasi
1. **Clone atau unduh proyek**: Buat folder baru dan salin file `auto-send.js` dan `config.json` ke dalamnya.
2. **Install Node.js**: Pastikan Node.js terinstall. Periksa dengan `node -v`.
3. **Install dependensi**:
   - Buka terminal di folder proyek.
   - Jalankan perintah berikut:
     ```
     npm init -y
     npm install whatsapp-web.js puppeteer qrcode-terminal
     ```
   - `whatsapp-web.js`: Untuk integrasi WhatsApp.
   - `puppeteer`: Untuk browser headless (diperlukan oleh whatsapp-web.js).
   - `qrcode-terminal`: Untuk menampilkan QR code di terminal.

## Konfigurasi
Edit file `config.json` sesuai kebutuhan. Contoh struktur:

```json
{
  "contacts": [
    {
      "name": "Nama Kontak 1",
      "number": "6281234567890"
    },
    {
      "name": "Nama Kontak 2",
      "number": "6289876543210"
    }
  ],
  "message": "Halo, ini pesan otomatis dari bot!",
  "repeat": 3
}
```

- **contacts**: Array objek dengan `name` (nama kontak) dan `number` (nomor WhatsApp tanpa `+`, format internasional).
- **message**: Teks pesan yang akan dikirim.
- **repeat**: Jumlah kali pesan dikirim ke setiap kontak (misal, 3 berarti 3 pesan per kontak).

## Penggunaan
1. **Jalankan program**:
   - Di terminal, jalankan `node auto-send.js`.
2. **Autentikasi**:
   - Pada pertama kali, QR code akan muncul di terminal.
   - Buka WhatsApp di ponsel Anda.
   - Pilih **Linked Devices** > **Link a Device**.
   - Pindai QR code yang ditampilkan.
   - Tunggu hingga pesan "Bot WhatsApp siap!" muncul.
3. **Pengiriman pesan**:
   - Bot akan otomatis mengirim pesan ke kontak yang ditentukan sebanyak `repeat` kali.
   - Lihat log di terminal untuk status pengiriman.
4. **Penggunaan selanjutnya**:
   - Jalankan lagi tanpa perlu pemindaian QR, karena sesi disimpan.

## Penyimpanan Sesi
- Sesi login disimpan di folder **`.wwebjs_auth`** di direktori proyek.
- Jika ingin menghapus sesi (misal, logout atau ganti akun):
  1. Hentikan program (Ctrl+C).
  2. Hapus folder `.wwebjs_auth` (gunakan `rm -rf .wwebjs_auth` di Linux/Mac atau `rd /s .wwebjs_auth` di Windows).
  3. Jalankan ulang program untuk autentikasi baru.

## Troubleshooting
- **QR code tidak muncul**: Pastikan firewall tidak blokir koneksi. Coba restart program.
- **Gagal kirim pesan**: Periksa format nomor (harus tanpa `+` dan valid). Pastikan kontak ada di WhatsApp Anda.
- **Error autentikasi**: Hapus folder `.wwebjs_auth` dan coba lagi. Pastikan WhatsApp di ponsel tidak terhubung ke perangkat lain.
- **Bot terdeteksi spam**: WhatsApp mungkin membatasi akun jika pengiriman berlebihan. Gunakan untuk keperluan sah saja.
- **Dependensi error**: Jalankan `npm install` ulang atau update Node.js.

## Catatan
- **Risiko**: Penggunaan bot ini harus sesuai dengan syarat layanan WhatsApp. Hindari spam untuk menghindari pemblokiran akun.
- **Pengembangan**: Untuk fitur tambahan (seperti menerima pesan atau scheduling), lihat dokumentasi [whatsapp-web.js](https://github.com/pedroslopez/whatsapp-web.js).
- **Lisensi**: Proyek ini untuk tujuan edukasi. Gunakan dengan tanggung jawab sendiri.

Jika ada pertanyaan, hubungi pengembang atau buka issue di repositori.