const { db } = require('../config/database');

// Отримання всіх користувачів
const getAllUsers = (req, res) => {
  const { page = 1, limit = 10, search = '' } = req.query;
  const offset = (page - 1) * limit;

  let query = 'SELECT id, username, email, role, created_at FROM users WHERE 1=1';
  let params = [];

  if (search) {
    query += ' AND (username LIKE ? OR email LIKE ?)';
    params.push(`%${search}%`, `%${search}%`);
  }

  query += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
  params.push(limit, offset);

  db.all(query, params, (err, users) => {
    if (err) {
      return res.status(500).json({ error: 'Помилка отримання користувачів' });
    }

    // Отримання загальної кількості
    let countQuery = 'SELECT COUNT(*) as total FROM users WHERE 1=1';
    let countParams = [];

    if (search) {
      countQuery += ' AND (username LIKE ? OR email LIKE ?)';
      countParams.push(`%${search}%`, `%${search}%`);
    }

    db.get(countQuery, countParams, (err, countResult) => {
      if (err) {
        return res.status(500).json({ error: 'Помилка підрахунку користувачів' });
      }

      res.json({
        users,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: countResult.total,
          pages: Math.ceil(countResult.total / limit)
        }
      });
    });
  });
};

// Отримання користувача за ID
const getUserById = (req, res) => {
  const { id } = req.params;

  db.get(
    'SELECT id, username, email, role, created_at FROM users WHERE id = ?',
    [id],
    (err, user) => {
      if (err) {
        return res.status(500).json({ error: 'Помилка бази даних' });
      }

      if (!user) {
        return res.status(404).json({ error: 'Користувача не знайдено' });
      }

      res.json(user);
    }
  );
};

// Отримання статистики користувача
const getUserStats = (req, res) => {
  const { id } = req.params;

  // Перевірка чи існує користувач
  db.get('SELECT id FROM users WHERE id = ?', [id], (err, user) => {
    if (err || !user) {
      return res.status(404).json({ error: 'Користувача не знайдено' });
    }

    // Кількість постів
    db.get('SELECT COUNT(*) as count FROM posts WHERE user_id = ?', [id], (err, postsResult) => {
      if (err) {
        return res.status(500).json({ error: 'Помилка отримання статистики' });
      }

      // Кількість коментарів
      db.get('SELECT COUNT(*) as count FROM comments WHERE user_id = ?', [id], (err, commentsResult) => {
        if (err) {
          return res.status(500).json({ error: 'Помилка отримання статистики' });
        }

        // Остання активність
        db.get(
          'SELECT created_at FROM user_activity WHERE user_id = ? ORDER BY created_at DESC LIMIT 1',
          [id],
          (err, lastActivity) => {
            if (err) {
              return res.status(500).json({ error: 'Помилка отримання статистики' });
            }

            res.json({
              userId: parseInt(id),
              postsCount: postsResult.count,
              commentsCount: commentsResult.count,
              lastActivity: lastActivity ? lastActivity.created_at : null
            });
          }
        );
      });
    });
  });
};

// Оновлення користувача
const updateUser = (req, res) => {
  const { id } = req.params;
  const { username, email, role } = req.body;

  // Перевірка прав доступу (тільки адмін або сам користувач)
  if (req.user.role !== 'admin' && req.user.userId !== parseInt(id)) {
    return res.status(403).json({ error: 'Недостатньо прав доступу' });
  }

  const updates = [];
  const params = [];

  if (username) {
    updates.push('username = ?');
    params.push(username);
  }
  if (email) {
    updates.push('email = ?');
    params.push(email);
  }
  if (role && req.user.role === 'admin') {
    updates.push('role = ?');
    params.push(role);
  }

  if (updates.length === 0) {
    return res.status(400).json({ error: 'Немає даних для оновлення' });
  }

  updates.push('updated_at = CURRENT_TIMESTAMP');
  params.push(id);

  db.run(
    `UPDATE users SET ${updates.join(', ')} WHERE id = ?`,
    params,
    function(err) {
      if (err) {
        return res.status(500).json({ error: 'Помилка оновлення користувача' });
      }

      // Запис активності
      db.run(
        'INSERT INTO user_activity (user_id, action_type, entity_type, entity_id) VALUES (?, ?, ?, ?)',
        [req.user.userId, 'update', 'user', id]
      );

      res.json({ message: 'Користувача оновлено успішно' });
    }
  );
};

// Видалення користувача
const deleteUser = (req, res) => {
  const { id } = req.params;

  // Тільки адмін може видаляти користувачів
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Недостатньо прав доступу' });
  }

  db.run('DELETE FROM users WHERE id = ?', [id], function(err) {
    if (err) {
      return res.status(500).json({ error: 'Помилка видалення користувача' });
    }

    if (this.changes === 0) {
      return res.status(404).json({ error: 'Користувача не знайдено' });
    }

    // Запис активності
    db.run(
      'INSERT INTO user_activity (user_id, action_type, entity_type, entity_id) VALUES (?, ?, ?, ?)',
      [req.user.userId, 'delete', 'user', id]
    );

    res.json({ message: 'Користувача видалено успішно' });
  });
};

module.exports = {
  getAllUsers,
  getUserById,
  getUserStats,
  updateUser,
  deleteUser
};


