const { Client, LocalAuth } = require('whatsapp-web.js');
const fs = require('fs');

// Baca config.json
let config;
try {
    config = JSON.parse(fs.readFileSync('config.json', 'utf8'));
} catch (err) {
    console.error('Error membaca config.json:', err.message);
    process.exit(1);
}

// Validasi config
if (!config.contacts || !Array.isArray(config.contacts) || !config.message || typeof config.repeat !== 'number') {
    console.error('config.json tidak valid. Pastikan memiliki contacts (array), message (string), dan repeat (number).');
    process.exit(1);
}

// Simpan sesi Login
const client = new Client({
    authStrategy: new LocalAuth()  // Menyimpan sesi di folder .wwebjs_auth
});

// Event ketika QR code siap dipindai
client.on('qr', (qr) => {
    console.log('Silakan pindai QR code berikut dengan WhatsApp di ponsel Anda:');
    const qrcode = require('qrcode-terminal');
    qrcode.generate(qr, { small: true });
});

// Log ketika siap (autentikasi berhasil)
client.on('ready', () => {
    console.log('Bot WhatsApp siap! Mengirim pesan ke kontak yang ditentukan...');
    
    // Loop untuk setiap kontak
    config.contacts.forEach(contact => {
        const chatId = `${contact.number}@c.us`; 
        
        // Kirim pesan sebanyak config.repeat
        for (let i = 1; i <= config.repeat; i++) {
            client.sendMessage(chatId, `${config.message}`)
                .then(() => console.log(`Pesan ${i} berhasil dikirim ke ${contact.name}`))
                .catch(err => console.error(`Gagal mengirim pesan ${i} ke ${contact.name}: ${err.message}`));
        }
    });
});

// Cek error
client.on('auth_failure', msg => {
    console.error('Autentikasi gagal:', msg);
});

client.on('disconnected', reason => {
    console.log('Terputus:', reason);
});

// Mulai
client.initialize();