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
if (!config.message || typeof config.repeat !== 'number' ||
    (config.contacts && !Array.isArray(config.contacts)) ||
    (config.groups && !Array.isArray(config.groups))) {
    console.error('config.json tidak valid. Perlu: message (string), repeat (number). Optional: contacts/groups (arrays of {name, number/id}).');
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
client.on('ready', async () => {
    console.log('Bot WhatsApp siap!');
    
    // List your groups for easy ID copying
    try {
        const chats = await client.getChats();
        const groups = chats.filter(c => c.id._serialized.endsWith('@g.us'));
        console.log('Your groups:');
        groups.slice(0, 10).forEach(g => console.log(`  "${g.name || 'Unnamed'}" : "${g.id._serialized}"`));
        if (groups.length > 10) console.log(`... and ${groups.length - 10} more groups`);
    } catch (e) {
        console.log('Could not list groups (normal first run):', e.message);
    }
    
    console.log('Mengirim pesan ke kontak dan groups yang ditentukan...');

    // Handle contacts (optional)
    const contacts = config.contacts || [];
    contacts.forEach(contact => {
        const chatId = `${contact.number}@c.us`; 
        for (let i = 1; i <= config.repeat; i++) {
            client.sendMessage(chatId, `${config.message} (Pesan ke-${i})`)
                .then(() => console.log(`Pesan ${i} berhasil dikirim ke ${contact.name}`))
                .catch(err => console.error(`Gagal mengirim pesan ${i} ke ${contact.name}: ${err.message}`));
        }
    });

    // Handle groups (optional)
    const groups = config.groups || [];
    groups.forEach(group => {
        const chatId = group.id;
        for (let i = 1; i <= config.repeat; i++) {
            client.sendMessage(chatId, `${config.message} (Pesan ke-${i})`)
                .then(() => console.log(`Pesan ${i} berhasil dikirim ke group "${group.name}"`))
                .catch(err => console.error(`Gagal mengirim pesan ${i} ke group "${group.name}": ${err.message}`));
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