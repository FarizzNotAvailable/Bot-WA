const { Client, LocalAuth } = require('whatsapp-web.js');
const fs = require('fs');
const qrcode = require('qrcode-terminal');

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

// Validasi setiap contact
config.contacts.forEach((contact, index) => {
    if (!contact.name || !contact.number || !contact.type || !['personal', 'group'].includes(contact.type)) {
        console.error(`Contact ke-${index + 1} tidak valid. Pastikan memiliki name, number, dan type ('personal' atau 'group').`);
        process.exit(1);
    }
});

console.log('🚀 Memulai bot WhatsApp dengan whatsapp-web.js...\n');

// Inisialisasi Client dengan opsi yang dioptimalkan
const client = new Client({
    authStrategy: new LocalAuth(),
    puppeteer: {
        headless: true,
        args: [
            '--no-sandbox',
            '--disable-setuid-sandbox',
            '--disable-dev-shm-usage',
            '--disable-gpu',
            '--disable-web-resources',
            '--no-first-run',
            '--no-zygote'
        ],
        timeout: 60000
    }
});

// Event ketika QR code siap dipindai
client.on('qr', (qr) => {
    console.log('\n=== SCAN QR CODE ===');
    console.log('Silakan pindai QR code berikut dengan WhatsApp di ponsel Anda:');
    qrcode.generate(qr, { small: true });
    console.log('====================\n');
});

// Event saat loading
client.on('loading_screen', (percent, message) => {
    console.log(`⏳ Loading: ${percent}% - ${message}`);
});

// Event saat autentikasi berhasil
client.on('authenticated', (session) => {
    console.log('✓ Autentikasi berhasil!\n');
});

// Event saat client siap
client.on('ready', () => {
    console.log('✓ Bot WhatsApp siap! Mengirim pesan ke kontak yang ditentukan...\n');
    
    // Loop untuk setiap kontak
    config.contacts.forEach((contact, index) => {
        const suffix = contact.type === 'group' ? '@g.us' : '@c.us';
        const chatId = `${contact.number}${suffix}`;
        
        // Delay antar kontak untuk menghindari rate limit
        const contactDelay = index * 3000;
        
        for (let i = 1; i <= config.repeat; i++) {
            setTimeout(() => {
                client.sendMessage(chatId, config.message)
                    .then(() => console.log(`✓ Pesan ${i} berhasil dikirim ke ${contact.name}`))
                    .catch(err => console.error(`✗ Gagal mengirim pesan ${i} ke ${contact.name}: ${err.message}`));
            }, contactDelay + (i * 1000));
        }
    });
});

// Event untuk mendengarkan pesan masuk
client.on('message', async (msg) => {
    const text = msg.body.toLowerCase();
    console.log(`Pesan diterima: ${text}`);
    if (text === '!p' ) {
        await msg.reply(`HallO`);
        console.log(`BERHASIL`);
    }
    // Fitur untuk mendapatkan ID grup
    if (text === '!getgroupid' && msg.isGroupMsg) {
        const chatId = msg.from;
        const groupId = chatId.replace('@g.us', '');
        await msg.reply(`Id grup : ${groupId}`);
        console.log(`✓ Sent group ID: ${groupId}`);
    }
});

// Event saat terjadi error autentikasi
client.on('auth_failure', (msg) => {
    console.error('✗ Autentikasi gagal:', msg);
});

// Event saat client disconnect
client.on('disconnected', (reason) => {
    console.log('✗ Bot terputus dari WhatsApp:', reason);
});

// Handle error umum
process.on('unhandledRejection', (err) => {
    console.error('✗ Unhandled Rejection:', err.message);
});

// Inisialisasi client
console.log('Menghubungkan ke WhatsApp...');
client.initialize()
    .then(() => {
        console.log('✓ Client berhasil diinisialisasi. Tunggu QR code...');
    })
    .catch((err) => {
        console.error('✗ Error saat inisialisasi:', err.message);
        process.exit(1);
    });