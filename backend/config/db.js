const mongoose = require('mongoose');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

let dbType = 'sqlite'; // Default to sqlite fallback
let sqliteDb = null;

async function connectDB() {
  const mongoUri = process.env.MONGO_URI;
  
  if (mongoUri) {
    try {
      console.log('Attempting to connect to MongoDB...');
      await mongoose.connect(mongoUri, {
        serverSelectionTimeoutMS: 3000 // Try for 3 seconds
      });
      dbType = 'mongodb';
      console.log('MongoDB Connected Successfully.');
      return { dbType, client: mongoose.connection };
    } catch (err) {
      console.warn('MongoDB connection failed. Falling back to SQLite...');
      console.warn(err.message);
    }
  } else {
    console.log('No MONGO_URI specified. Using SQLite database...');
  }

  // SQLite Fallback Setup
  try {
    const dbPath = path.join(__dirname, '..', 'database.sqlite');
    sqliteDb = new sqlite3.Database(dbPath, (err) => {
      if (err) {
        console.error('Error opening SQLite database:', err.message);
        throw err;
      }
      console.log(`SQLite database loaded at: ${dbPath}`);
    });

    dbType = 'sqlite';

    // Initialize tables if they don't exist
    await new Promise((resolve, reject) => {
      sqliteDb.serialize(() => {
        // Users Table
        sqliteDb.run(`
          CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE NOT NULL,
            email TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
          )
        `, (err) => { if (err) reject(err); });

        // Tasks Table
        sqliteDb.run(`
          CREATE TABLE IF NOT EXISTS tasks (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            description TEXT NOT NULL,
            status TEXT DEFAULT 'Pending',
            user_id INTEGER,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
          )
        `, (err) => {
          if (err) reject(err);
          else resolve();
        });
      });
    });

    console.log('SQLite tables initialized successfully.');
    return { dbType, client: sqliteDb };
  } catch (error) {
    console.error('Failed to initialize SQLite fallback database:', error);
    process.exit(1);
  }
}

function getDbType() {
  return dbType;
}

function getSqliteDb() {
  return sqliteDb;
}

module.exports = {
  connectDB,
  getDbType,
  getSqliteDb
};
