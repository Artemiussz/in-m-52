const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { initDatabase } = require('./config/database');
const errorHandler = require('./middleware/errorHandler');

// Завантаження змінних середовища
dotenv.config();

// Встановлення значень за замовчуванням для JWT, якщо не вказано в .env
if (!process.env.JWT_SECRET) {
  process.env.JWT_SECRET = 'default-secret-key-change-in-production';
  console.warn('УВАГА: Використовується JWT_SECRET за замовчуванням. Створіть .env файл для production!');
}
if (!process.env.JWT_EXPIRE) {
  process.env.JWT_EXPIRE = '7d';
}

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Логування запитів
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Маршрути
app.use('/api/auth', require('./routes/auth.routes'));
app.use('/api/users', require('./routes/users.routes'));
app.use('/api/posts', require('./routes/posts.routes'));
app.use('/api/comments', require('./routes/comments.routes'));
app.use('/api/analytics', require('./routes/analytics.routes'));
app.use('/api/ai-detection', require('./routes/ai-detection.routes'));

// Статичні файли для завантажених файлів
const path = require('path');
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Тестовий маршрут
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Сервер працює' });
});

// Обробка помилок
app.use(errorHandler);

// Ініціалізація бази даних та запуск сервера
initDatabase()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Сервер запущено на порту ${PORT}`);
      console.log(`API доступне за адресою: http://localhost:${PORT}/api`);
    });
  })
  .catch((err) => {
    console.error('Помилка ініціалізації бази даних:', err);
    process.exit(1);
  });

module.exports = app;


