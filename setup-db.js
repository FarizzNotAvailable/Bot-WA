const mysql = require('mysql2/promise');
require('dotenv').config();

async function setupDatabase() {
    try {
        console.log('Connecting to MySQL...');
        
        // Connect tanpa specify database dulu
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD || ''
        });

        console.log('Creating database...');
        await connection.query('CREATE DATABASE IF NOT EXISTS wabot_db');

        console.log('Selecting database...');
        await connection.query('USE wabot_db');

        console.log('Creating users table...');
        await connection.query(`
            CREATE TABLE IF NOT EXISTS users (
                id INT AUTO_INCREMENT PRIMARY KEY,
                username VARCHAR(50) UNIQUE NOT NULL,
                password VARCHAR(255) NOT NULL,
                email VARCHAR(100),
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

        console.log('Creating contacts table...');
        await connection.query(`
            CREATE TABLE IF NOT EXISTS contacts (
                id INT AUTO_INCREMENT PRIMARY KEY,
                user_id INT NOT NULL,
                name VARCHAR(100) NOT NULL,
                number VARCHAR(20) NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
                UNIQUE KEY unique_contact (user_id, number)
            )
        `);

        console.log('Creating message_history table...');
        await connection.query(`
            CREATE TABLE IF NOT EXISTS message_history (
                id INT AUTO_INCREMENT PRIMARY KEY,
                user_id INT NOT NULL,
                contact_id INT NOT NULL,
                message TEXT NOT NULL,
                repeat_count INT DEFAULT 1,
                status VARCHAR(50) DEFAULT 'pending',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
                FOREIGN KEY (contact_id) REFERENCES contacts(id) ON DELETE CASCADE
            )
        `);

        console.log('Inserting demo user...');
        // Password: admin123 (hashed with bcryptjs)
        const hashedPassword = '$2a$10$0n1DXk6YYNWKKfL5dV.jkej0VlNPbpV/AqKn5KZ.s0Vw2X8k0KFMW';
        
        await connection.query(
            'INSERT INTO users (username, password, email) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE password=VALUES(password)',
            ['admin', hashedPassword, 'admin@example.com']
        );

        console.log('\n✅ Database setup completed successfully!');
        console.log('\nDemo Account:');
        console.log('  Username: admin');
        console.log('  Password: admin123');

        await connection.end();
    } catch (error) {
        console.error('❌ Database setup failed:', error.message);
        process.exit(1);
    }
}

setupDatabase();
