const express = require('express');
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
require('dotenv').config();

const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));

const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

// WhatsApp Client
let whatsappClient;
let whatsappReady = false;

const initWhatsApp = () => {
    whatsappClient = new Client({
        authStrategy: new LocalAuth()
    });

    whatsappClient.on('qr', (qr) => {
        console.log('\n=== QR CODE READY ===');
        qrcode.generate(qr, { small: true });
        console.log('Please scan QR code above with WhatsApp on your phone\n');
    });

    whatsappClient.on('ready', () => {
        console.log('WhatsApp Bot is Ready!');
        whatsappReady = true;
    });

    whatsappClient.on('auth_failure', msg => {
        console.error('Auth failed:', msg);
        whatsappReady = false;
    });

    whatsappClient.on('disconnected', reason => {
        console.log('WhatsApp disconnected:', reason);
        whatsappReady = false;
    });

    whatsappClient.initialize();
};

// JWT Middleware
const verifyToken = (req, res, next) => {
    const token = req.headers['authorization'];
    if (!token) {
        return res.status(401).json({ message: 'Token required' });
    }

    try {
        const decoded = jwt.verify(token.split(' ')[1], process.env.JWT_SECRET);
        req.userId = decoded.id;
        next();
    } catch (err) {
        return res.status(401).json({ message: 'Invalid token' });
    }
};

// ========== API ENDPOINTS ==========

// 1. Login
app.post('/api/login', async (req, res) => {
    try {
        const { username, password } = req.body;
        
        if (!username || !password) {
            return res.status(400).json({ message: 'Username and password required' });
        }

        const connection = await pool.getConnection();
        const [users] = await connection.query('SELECT * FROM users WHERE username = ?', [username]);
        
        if (users.length === 0) {
            connection.release();
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        const user = users[0];
        const validPassword = await bcrypt.compare(password, user.password);

        if (!validPassword) {
            connection.release();
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        const token = jwt.sign({ id: user.id, username: user.username }, process.env.JWT_SECRET, { expiresIn: '24h' });
        
        connection.release();
        res.json({ token, user: { id: user.id, username: user.username } });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// 2. Get WhatsApp Status
app.get('/api/whatsapp-status', (req, res) => {
    res.json({ ready: whatsappReady });
});

// 3. Get All Contacts
app.get('/api/contacts', verifyToken, async (req, res) => {
    try {
        const connection = await pool.getConnection();
        const [contacts] = await connection.query('SELECT * FROM contacts WHERE user_id = ? ORDER BY name ASC', [req.userId]);
        connection.release();
        res.json(contacts);
    } catch (error) {
        console.error('Get contacts error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// 4. Add Contact
app.post('/api/contacts', verifyToken, async (req, res) => {
    try {
        const { name, number } = req.body;
        
        if (!name || !number) {
            return res.status(400).json({ message: 'Name and number required' });
        }

        const connection = await pool.getConnection();
        const [result] = await connection.query(
            'INSERT INTO contacts (user_id, name, number) VALUES (?, ?, ?)',
            [req.userId, name, number]
        );
        connection.release();

        res.json({ id: result.insertId, name, number });
    } catch (error) {
        console.error('Add contact error:', error);
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(400).json({ message: 'Contact number already exists' });
        }
        res.status(500).json({ message: 'Server error' });
    }
});

// 5. Delete Contact
app.delete('/api/contacts/:id', verifyToken, async (req, res) => {
    try {
        const connection = await pool.getConnection();
        await connection.query('DELETE FROM contacts WHERE id = ? AND user_id = ?', [req.params.id, req.userId]);
        connection.release();
        res.json({ message: 'Contact deleted' });
    } catch (error) {
        console.error('Delete contact error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// 6. Send Message
app.post('/api/send-message', verifyToken, async (req, res) => {
    try {
        if (!whatsappReady) {
            return res.status(503).json({ message: 'WhatsApp not ready' });
        }

        const { contactIds, message, repeatCount } = req.body;

        if (!contactIds || contactIds.length === 0 || !message || !repeatCount) {
            return res.status(400).json({ message: 'Missing required fields' });
        }

        const connection = await pool.getConnection();
        
        // Get selected contacts
        const placeholders = contactIds.map(() => '?').join(',');
        const [contacts] = await connection.query(
            `SELECT * FROM contacts WHERE id IN (${placeholders}) AND user_id = ?`,
            [...contactIds, req.userId]
        );

        if (contacts.length !== contactIds.length) {
            connection.release();
            return res.status(400).json({ message: 'Some contacts not found' });
        }

        // Send messages
        const results = [];
        for (const contact of contacts) {
            for (let i = 1; i <= repeatCount; i++) {
                const chatId = `${contact.number}@c.us`;
                const fullMessage = `${message} (${i}/${repeatCount})`;

                try {
                    await whatsappClient.sendMessage(chatId, fullMessage);
                    
                    // Save to history
                    await connection.query(
                        'INSERT INTO message_history (user_id, contact_id, message, repeat_count, status) VALUES (?, ?, ?, ?, ?)',
                        [req.userId, contact.id, message, i, 'sent']
                    );

                    results.push({ contact: contact.name, number: contact.number, message: i, status: 'sent' });
                    console.log(`Message ${i} sent to ${contact.name}`);
                } catch (err) {
                    console.error(`Failed to send to ${contact.name}:`, err);
                    results.push({ contact: contact.name, number: contact.number, message: i, status: 'failed', error: err.message });
                }
            }
        }

        connection.release();
        res.json({ message: 'Messages sent', results });
    } catch (error) {
        console.error('Send message error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// 7. Get Message History
app.get('/api/message-history', verifyToken, async (req, res) => {
    try {
        const connection = await pool.getConnection();
        const [history] = await connection.query(
            `SELECT mh.*, c.name, c.number 
             FROM message_history mh 
             JOIN contacts c ON mh.contact_id = c.id 
             WHERE mh.user_id = ? 
             ORDER BY mh.created_at DESC 
             LIMIT 50`,
            [req.userId]
        );
        connection.release();
        res.json(history);
    } catch (error) {
        console.error('Get history error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Serve login page
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'login.html'));
});

// Start Server
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    initWhatsApp();
});
