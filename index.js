const { Client, LocalAuth } = require('whatsapp-web.js');
const fs = require('fs');
const qrcode = require('qrcode-terminal');
const readline = require('readline');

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

// Validasi templates jika ada
if (config.templates) {
    if (!Array.isArray(config.templates) || config.templates.length === 0) {
        console.error('config.json tidak valid. templates harus berupa array dengan minimal satu template.');
        process.exit(1);
    }
    config.templates.forEach((template, index) => {
        if (!template.name || !Array.isArray(template.items) || template.items.length === 0) {
            console.error(`Template ke-${index + 1} tidak valid. Pastikan memiliki name dan items (array nama kontak).`);
            process.exit(1);
        }
    });
}

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

function askQuestion(question) {
    return new Promise(resolve => {
        rl.question(question, answer => resolve(answer));
    });
}

async function chooseTemplate() {
    if (!config.templates || config.templates.length === 0) {
        rl.close();
        return;
    }

    console.log('\n=== Pilih Template Pengiriman ===');
    config.templates.forEach((template, index) => {
        console.log(`${index + 1}. ${template.name} (${template.items.join(', ')})`);
    });
    console.log('0. Semua kontak\n');

    while (true) {
        const answer = await askQuestion('Pilih nomor template: ');
        const selected = Number(answer.trim());

        if (Number.isInteger(selected) && selected >= 0 && selected <= config.templates.length) {
            if (selected === 0) {
                console.log('Menggunakan semua kontak.');
                break;
            }

            const template = config.templates[selected - 1];
            const selectedContacts = template.items.map(item => {
                const contact = config.contacts.find(c => c.name === item);
                if (!contact) {
                    console.error(`Kontak '${item}' tidak ditemukan dalam config.contacts. Pastikan nama sesuai.`);
                    process.exit(1);
                }
                return contact;
            });

            config.contacts = selectedContacts;
            console.log(`Menggunakan template: ${template.name}`);
            break;
        }

        console.log('Pilihan tidak valid. Masukkan angka template yang tersedia.');
    }

    rl.close();
}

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
                client.sendMessage(chatId, config.message + i)
                    .then(() => console.log(`✓ Pesan ${i} berhasil dikirim ke ${contact.name}`))
                    .catch(err => console.error(`✗ Gagal mengirim pesan ${i} ke ${contact.name}: ${err.message}`));
            }, contactDelay + (200));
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
    if (text === '!getgroupid' ) {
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

(async () => {
    try {
        await chooseTemplate();
        console.log('Menghubungkan ke WhatsApp...');
        await client.initialize();
        console.log('✓ Client berhasil diinisialisasi. Tunggu QR code...');
    } catch (err) {
        console.error('✗ Error saat inisialisasi:', err.message || err);
        process.exit(1);
    }
})();