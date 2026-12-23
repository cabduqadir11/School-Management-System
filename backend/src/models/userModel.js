const pool = require('../config/db');

const User = {
    // Raadi user email-kiisa
    findByEmail: async (email) => {
        const query = 'SELECT * FROM users WHERE email = $1';
        const values = [email];
        const result = await pool.query(query, values);
        return result.rows[0];
    },

    // Abuur user cusub
    create: async (name, email, hashedPassword, role) => {
        const query = `
            INSERT INTO users (name, email, password, role) 
            VALUES ($1, $2, $3, $4) 
            RETURNING id, name, email, role;
        `;
        const values = [name, email, hashedPassword, role];
        const result = await pool.query(query, values);
        return result.rows[0];
    }
};

module.exports = User;