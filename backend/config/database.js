const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');
const bcrypt = require('bcryptjs');

const DB_DIR = path.join(__dirname, '../database');
const DB_PATH = path.join(DB_DIR, 'forum_analytics.db');

// Створення директорії database, якщо вона не існує
if (!fs.existsSync(DB_DIR)) {
  fs.mkdirSync(DB_DIR, { recursive: true });
}

// Дані адміністратора
const ADMIN_USERNAME = 'admin';
const ADMIN_EMAIL = 'admin@example.com';
const ADMIN_PASSWORD = 'admin123';

// Створення підключення до бази даних
const db = new sqlite3.Database(DB_PATH, (err) => {
  if (err) {
    console.error('Помилка підключення до бази даних:', err.message);
  } else {
    console.log('Підключено до бази даних SQLite');
  }
});

// Ініціалізація таблиць
const initDatabase = () => {
  return new Promise((resolve, reject) => {
    db.serialize(() => {
      // Таблиця користувачів
      db.run(`CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        role TEXT DEFAULT 'user',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )`, (err) => {
        if (err) {
          console.error('Помилка створення таблиці users:', err);
          reject(err);
        }
      });

      // Таблиця постів
      db.run(`CREATE TABLE IF NOT EXISTS posts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        title TEXT NOT NULL,
        content TEXT NOT NULL,
        source TEXT,
        metadata TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      )`, (err) => {
        if (err) {
          console.error('Помилка створення таблиці posts:', err);
          reject(err);
        }
      });

      // Таблиця коментарів
      db.run(`CREATE TABLE IF NOT EXISTS comments (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        post_id INTEGER NOT NULL,
        user_id INTEGER NOT NULL,
        content TEXT NOT NULL,
        source TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      )`, (err) => {
        if (err) {
          console.error('Помилка створення таблиці comments:', err);
          reject(err);
        }
      });

      // Таблиця активності користувачів
      db.run(`CREATE TABLE IF NOT EXISTS user_activity (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        action_type TEXT NOT NULL,
        entity_type TEXT NOT NULL,
        entity_id INTEGER,
        details TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      )`, (err) => {
        if (err) {
          console.error('Помилка створення таблиці user_activity:', err);
          reject(err);
        }
      });

      // Таблиця статистики перевірок на ШІ
      db.run(`CREATE TABLE IF NOT EXISTS ai_detections (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        content_type TEXT NOT NULL,
        ai_probability REAL NOT NULL,
        human_probability REAL NOT NULL,
        confidence TEXT NOT NULL,
        indicators TEXT,
        file_path TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      )`, (err) => {
        if (err) {
          console.error('Помилка створення таблиці ai_detections:', err);
          reject(err);
        } else {
          console.log('База даних ініціалізована успішно');
          // Створення адміністратора після створення всіх таблиць
          createAdminUser()
            .then(() => resolve())
            .catch((err) => {
              console.error('Помилка створення адміністратора:', err);
              reject(err);
            });
        }
      });
    });
  });
};

// Створення адміністратора (якщо не існує)
const createAdminUser = () => {
  return new Promise((resolve, reject) => {
    // Перевірка чи існує адмін
    db.get('SELECT * FROM users WHERE role = ? OR email = ?', ['admin', ADMIN_EMAIL], (err, existingAdmin) => {
      if (err) {
        return reject(err);
      }

      if (existingAdmin) {
        // Адмін вже існує, виводимо дані
        console.log('\n=== ДАНІ ДЛЯ ВХОДУ АДМІНІСТРАТОРА ===');
        console.log(`Логін (email): ${ADMIN_EMAIL}`);
        console.log(`Пароль: ${ADMIN_PASSWORD}`);
        console.log('=======================================\n');
        return resolve();
      }

      // Створення нового адміна
      bcrypt.hash(ADMIN_PASSWORD, 10, (err, hashedPassword) => {
        if (err) {
          return reject(err);
        }

        db.run(
          'INSERT INTO users (username, email, password, role) VALUES (?, ?, ?, ?)',
          [ADMIN_USERNAME, ADMIN_EMAIL, hashedPassword, 'admin'],
          function(err) {
            if (err) {
              return reject(err);
            }

            // Виведення даних адміна
            console.log('\n=== ДАНІ ДЛЯ ВХОДУ АДМІНІСТРАТОРА ===');
            console.log(`Логін (email): ${ADMIN_EMAIL}`);
            console.log(`Пароль: ${ADMIN_PASSWORD}`);
            console.log('=======================================\n');
            resolve();
          }
        );
      });
    });
  });
};

module.exports = { db, initDatabase };


