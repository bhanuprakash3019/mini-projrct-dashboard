const mongoose = require('mongoose');
const { getDbType, getSqliteDb } = require('../config/db');

// --- MongoDB / Mongoose Schema Definition ---
const UserSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  created_at: { type: Date, default: Date.now }
});

const MongoUser = mongoose.model('User', UserSchema);

// --- SQLite Adapter for User Model ---
const SqliteUser = {
  findOne: async (query) => {
    const db = getSqliteDb();
    const keys = Object.keys(query);
    if (keys.length === 0) return null;
    
    // Support email or username query
    const field = keys[0];
    const value = query[field];
    
    return new Promise((resolve, reject) => {
      db.get(`SELECT * FROM users WHERE ${field} = ?`, [value], (err, row) => {
        if (err) return reject(err);
        if (!row) return resolve(null);
        // Map SQLite fields to look like Mongoose document
        resolve({
          _id: row.id,
          id: row.id,
          username: row.username,
          email: row.email,
          password: row.password,
          created_at: new Date(row.created_at)
        });
      });
    });
  },

  findById: async (id) => {
    const db = getSqliteDb();
    return new Promise((resolve, reject) => {
      db.get(`SELECT * FROM users WHERE id = ?`, [id], (err, row) => {
        if (err) return reject(err);
        if (!row) return resolve(null);
        resolve({
          _id: row.id,
          id: row.id,
          username: row.username,
          email: row.email,
          password: row.password,
          created_at: new Date(row.created_at)
        });
      });
    });
  },

  create: async (userData) => {
    const db = getSqliteDb();
    const { username, email, password } = userData;
    return new Promise((resolve, reject) => {
      db.run(
        `INSERT INTO users (username, email, password) VALUES (?, ?, ?)`,
        [username, email, password],
        function (err) {
          if (err) return reject(err);
          resolve({
            _id: this.lastID,
            id: this.lastID,
            username,
            email,
            created_at: new Date()
          });
        }
      );
    });
  }
};

// --- Export Unified Interface ---
module.exports = {
  findOne: async (query) => {
    if (getDbType() === 'mongodb') {
      return await MongoUser.findOne(query);
    }
    return await SqliteUser.findOne(query);
  },

  findById: async (id) => {
    if (getDbType() === 'mongodb') {
      return await MongoUser.findById(id);
    }
    return await SqliteUser.findById(id);
  },

  create: async (userData) => {
    if (getDbType() === 'mongodb') {
      return await MongoUser.create(userData);
    }
    return await SqliteUser.create(userData);
  }
};
