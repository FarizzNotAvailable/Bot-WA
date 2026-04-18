# WABot - WhatsApp Message Manager

Aplikasi web untuk mengelola dan mengirim pesan WhatsApp secara otomatis dengan kontrol penuh dari dashboard.

## Setup Instructions

### 1. Install Dependencies
```bash
npm install
```

### 2. Setup MySQL Database
Buat database dengan menjalankan script SQL:
```bash
mysql -u root -p < database.sql
```

**Login Default untuk demo:**
- Username: `admin`
- Password: `admin123`

### 3. Konfigurasi .env
File `.env` sudah dibuat dengan default config:
```
PORT=3000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=wabot_db
JWT_SECRET=your_super_secret_key_change_this_in_production
```

**Ubah `DB_PASSWORD` sesuai password MySQL Anda jika ada.**

### 4. Jalankan Server
```bash
npm start
```

Server akan berjalan di `http://localhost:3000`

### 5. Login & Setup WhatsApp
1. Buka `http://localhost:3000` di browser
2. Login dengan `admin` / `admin123`
3. Scanner QR Code yang muncul dengan WhatsApp di ponsel Anda
4. Tunggu status menjadi "WhatsApp Connected"

## Fitur Utama

✅ **Login System** - Autentikasi user dengan JWT
✅ **Manage Contacts** - Tambah/hapus kontak dari database
✅ **Send Messages** - Pilih kontak dan kirim pesan berkali-kali
✅ **Message History** - Lihat riwayat pesan yang dikirim
✅ **Real-time Status** - Lihat status koneksi WhatsApp
✅ **Responsive UI** - Dashboard yang user-friendly

## Database Schema

### Users Table
- id (Primary Key)
- username (Unique)
- password (hashed with bcrypt)
- email
- created_at

### Contacts Table
- id (Primary Key)
- user_id (Foreign Key)
- name
- number (WhatsApp number format: 62xxxxxxxxxx)
- created_at

### Message History Table
- id (Primary Key)
- user_id (Foreign Key)
- contact_id (Foreign Key)
- message
- repeat_count
- status (sent/failed/pending)
- created_at

## Tech Stack
- **Backend**: Node.js + Express
- **Database**: MySQL
- **Authentication**: JWT + bcryptjs
- **WhatsApp Integration**: whatsapp-web.js
- **Frontend**: Vanilla HTML/CSS/JavaScript

## API Endpoints

### Authentication
- `POST /api/login` - Login user

### Contacts
- `GET /api/contacts` - Get all contacts
- `POST /api/contacts` - Add new contact
- `DELETE /api/contacts/:id` - Delete contact

### Messages
- `POST /api/send-message` - Send message to contacts
- `GET /api/message-history` - Get message history

### Status
- `GET /api/whatsapp-status` - Check WhatsApp connection status

## Roadmap & Fitur Kedepan

- [ ] Broadcast ke multiple group
- [ ] Send scheduled messages
- [ ] Template messages
- [ ] Import contacts dari CSV
- [ ] Analytics & statistics
- [ ] User management (admin)
- [ ] Media sending (images, documents)

## Troubleshooting

### "WhatsApp Offline"
- Pastikan WhatsApp di ponsel tetap online
- Scan QR code lagi dengan membuka dev tools console dan clear `.wwebjs_auth` folder

### "Database connection error"
- Pastikan MySQL running di localhost:3306
- Ubah DB_USER, DB_PASSWORD di `.env`

### "Token invalid"
- Logout dan login kembali
- Clear browser cache/cookies

## Notes
⚠️ Jangan share token yang ada di localStorage
⚠️ Ubah JWT_SECRET di production
⚠️ Gunakan HTTPS di production
