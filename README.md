# Система збору та аналізу контенту з форумів

Інформаційна система для збору, зберігання, обробки та аналітичного аналізу користувацького контенту з веб-форумів і соціальних платформ.

## Технологічний стек

### Backend
- Node.js
- Express.js
- SQLite
- JWT (JSON Web Token)
- bcryptjs

### Frontend
- React.js
- React Router
- Axios
- CSS

## Структура проекту

```
qaw/
├── backend/
│   ├── config/
│   │   └── database.js
│   ├── controllers/
│   │   ├── auth.controller.js
│   │   ├── users.controller.js
│   │   ├── posts.controller.js
│   │   ├── comments.controller.js
│   │   └── analytics.controller.js
│   ├── middleware/
│   │   ├── auth.js
│   │   └── errorHandler.js
│   ├── routes/
│   │   ├── auth.routes.js
│   │   ├── users.routes.js
│   │   ├── posts.routes.js
│   │   ├── comments.routes.js
│   │   └── analytics.routes.js
│   ├── database/
│   │   └── forum_analytics.db (створюється автоматично)
│   ├── server.js
│   └── package.json
│
└── frontend/
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── components/
    │   │   ├── Navbar.js
    │   │   └── PrivateRoute.js
    │   ├── context/
    │   │   └── AuthContext.js
    │   ├── pages/
    │   │   ├── Login.js
    │   │   ├── Register.js
    │   │   ├── Dashboard.js
    │   │   ├── Posts.js
    │   │   ├── PostDetail.js
    │   │   ├── Users.js
    │   │   └── Analytics.js
    │   ├── services/
    │   │   └── api.js
    │   ├── App.js
    │   ├── index.js
    │   └── index.css
    └── package.json
```

## Встановлення та запуск

### Backend

1. Перейдіть до директорії backend:
```bash
cd backend
```

2. Встановіть залежності:
```bash
npm install
```

3. Створіть файл `.env` на основі `.env.example`:
```bash
PORT=5000
JWT_SECRET=your-secret-key-change-in-production
JWT_EXPIRE=7d
NODE_ENV=development
```

4. Запустіть сервер:
```bash
npm start
```

Або для розробки з автоматичним перезапуском:
```bash
npm run dev
```

Сервер буде доступний за адресою: `http://localhost:5000`

### Frontend

1. Перейдіть до директорії frontend:
```bash
cd frontend
```

2. Встановіть залежності:
```bash
npm install
```

3. Запустіть клієнтський застосунок:
```bash
npm start
```

Додаток буде доступний за адресою: `http://localhost:3000`

## API Endpoints

### Автентифікація
- `POST /api/auth/register` - Реєстрація користувача
- `POST /api/auth/login` - Авторизація
- `GET /api/auth/me` - Отримання поточного користувача

### Користувачі
- `GET /api/users` - Отримання списку користувачів
- `GET /api/users/:id` - Отримання користувача за ID
- `GET /api/users/:id/stats` - Статистика користувача
- `PUT /api/users/:id` - Оновлення користувача
- `DELETE /api/users/:id` - Видалення користувача (тільки адмін)

### Пости
- `GET /api/posts` - Отримання списку постів
- `GET /api/posts/:id` - Отримання поста за ID
- `POST /api/posts` - Створення поста (авторизовані)
- `PUT /api/posts/:id` - Оновлення поста (авторизовані)
- `DELETE /api/posts/:id` - Видалення поста (авторизовані)

### Коментарі
- `GET /api/comments` - Отримання списку коментарів
- `GET /api/comments/:id` - Отримання коментаря за ID
- `POST /api/comments` - Створення коментаря (авторизовані)
- `PUT /api/comments/:id` - Оновлення коментаря (авторизовані)
- `DELETE /api/comments/:id` - Видалення коментаря (авторизовані)

### Аналітика
- `GET /api/analytics/general` - Загальна статистика
- `GET /api/analytics/activity?period=30` - Статистика активності
- `GET /api/analytics/sources` - Статистика за джерелами
- `GET /api/analytics/dynamics?period=30` - Динаміка створення контенту

## Функціонал

### Управління користувачами
- Реєстрація та автентифікація
- Розмежування прав доступу (user/admin)
- Перегляд та управління користувачами

### Управління контентом
- Створення, редагування та видалення постів
- Додавання коментарів до постів
- Збереження метаданих (джерело, дата, автор)
- Пошук та фільтрація контенту

### Моніторинг активності
- Підрахунок кількості постів та коментарів
- Аналіз активності за періодами
- Статистика по користувачах
- Топ активних користувачів

### Аналітика
- Загальна статистика системи
- Аналіз активності за періодами
- Статистика контенту за джерелами
- Динаміка створення контенту

## База даних

Система використовує SQLite з наступними таблицями:
- `users` - користувачі системи
- `posts` - пости/повідомлення
- `comments` - коментарі до постів
- `user_activity` - історія активності користувачів

База даних створюється автоматично при першому запуску сервера.

## Безпека

- Паролі хешуються за допомогою bcryptjs
- JWT токени для автентифікації
- Middleware для перевірки прав доступу
- Валідація вхідних даних

## Подальший розвиток

Система готова до розширення:
- Модулі автоматичного аналізу тональності (sentiment analysis)
- Виявлення аномальної або бот-активності
- Візуалізація динаміки настроїв у вигляді графіків
- Інтеграція зовнішніх API соціальних платформ
- Міграція на повноцінну СУБД (PostgreSQL, MongoDB)

## Ліцензія

ISC


