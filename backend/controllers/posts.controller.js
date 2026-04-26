const { db } = require('../config/database');
const { validationResult } = require('express-validator');

// Отримання всіх постів
const getAllPosts = (req, res) => {
  const { page = 1, limit = 10, search = '', userId, source } = req.query;
  const offset = (page - 1) * limit;

  let query = `
    SELECT p.*, u.username, u.email 
    FROM posts p 
    LEFT JOIN users u ON p.user_id = u.id 
    WHERE 1=1
  `;
  let params = [];

  if (search) {
    query += ' AND (p.title LIKE ? OR p.content LIKE ?)';
    params.push(`%${search}%`, `%${search}%`);
  }

  if (userId) {
    query += ' AND p.user_id = ?';
    params.push(userId);
  }

  if (source) {
    query += ' AND p.source = ?';
    params.push(source);
  }

  query += ' ORDER BY p.created_at DESC LIMIT ? OFFSET ?';
  params.push(limit, offset);

  db.all(query, params, (err, posts) => {
    if (err) {
      return res.status(500).json({ error: 'Помилка отримання постів' });
    }

    // Отримання загальної кількості
    let countQuery = 'SELECT COUNT(*) as total FROM posts p WHERE 1=1';
    let countParams = [];

    if (search) {
      countQuery += ' AND (p.title LIKE ? OR p.content LIKE ?)';
      countParams.push(`%${search}%`, `%${search}%`);
    }

    if (userId) {
      countQuery += ' AND p.user_id = ?';
      countParams.push(userId);
    }

    if (source) {
      countQuery += ' AND p.source = ?';
      countParams.push(source);
    }

    db.get(countQuery, countParams, (err, countResult) => {
      if (err) {
        return res.status(500).json({ error: 'Помилка підрахунку постів' });
      }

      res.json({
        posts,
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

// Отримання поста за ID
const getPostById = (req, res) => {
  const { id } = req.params;

  db.get(
    `SELECT p.*, u.username, u.email 
     FROM posts p 
     LEFT JOIN users u ON p.user_id = u.id 
     WHERE p.id = ?`,
    [id],
    (err, post) => {
      if (err) {
        return res.status(500).json({ error: 'Помилка бази даних' });
      }

      if (!post) {
        return res.status(404).json({ error: 'Пост не знайдено' });
      }

      // Отримання коментарів до поста
      db.all(
        `SELECT c.*, u.username, u.email 
         FROM comments c 
         LEFT JOIN users u ON c.user_id = u.id 
         WHERE c.post_id = ? 
         ORDER BY c.created_at ASC`,
        [id],
        (err, comments) => {
          if (err) {
            return res.status(500).json({ error: 'Помилка отримання коментарів' });
          }

          res.json({
            ...post,
            comments
          });
        }
      );
    }
  );
};

// Створення нового поста
const createPost = (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { title, content, source, metadata } = req.body;
  const userId = req.user.userId;

  db.run(
    'INSERT INTO posts (user_id, title, content, source, metadata) VALUES (?, ?, ?, ?, ?)',
    [userId, title, content, source || null, metadata ? JSON.stringify(metadata) : null],
    function(err) {
      if (err) {
        return res.status(500).json({ error: 'Помилка створення поста' });
      }

      // Запис активності
      db.run(
        'INSERT INTO user_activity (user_id, action_type, entity_type, entity_id) VALUES (?, ?, ?, ?)',
        [userId, 'create', 'post', this.lastID]
      );

      res.status(201).json({
        message: 'Пост успішно створено',
        postId: this.lastID
      });
    }
  );
};

// Оновлення поста
const updatePost = (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { id } = req.params;
  const { title, content, source, metadata } = req.body;

  // Перевірка прав доступу
  db.get('SELECT user_id FROM posts WHERE id = ?', [id], (err, post) => {
    if (err) {
      return res.status(500).json({ error: 'Помилка бази даних' });
    }

    if (!post) {
      return res.status(404).json({ error: 'Пост не знайдено' });
    }

    if (post.user_id !== req.user.userId && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Недостатньо прав доступу' });
    }

    const updates = [];
    const params = [];

    if (title) {
      updates.push('title = ?');
      params.push(title);
    }
    if (content) {
      updates.push('content = ?');
      params.push(content);
    }
    if (source !== undefined) {
      updates.push('source = ?');
      params.push(source);
    }
    if (metadata !== undefined) {
      updates.push('metadata = ?');
      params.push(JSON.stringify(metadata));
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: 'Немає даних для оновлення' });
    }

    updates.push('updated_at = CURRENT_TIMESTAMP');
    params.push(id);

    db.run(
      `UPDATE posts SET ${updates.join(', ')} WHERE id = ?`,
      params,
      function(err) {
        if (err) {
          return res.status(500).json({ error: 'Помилка оновлення поста' });
        }

        // Запис активності
        db.run(
          'INSERT INTO user_activity (user_id, action_type, entity_type, entity_id) VALUES (?, ?, ?, ?)',
          [req.user.userId, 'update', 'post', id]
        );

        res.json({ message: 'Пост оновлено успішно' });
      }
    );
  });
};

// Видалення поста
const deletePost = (req, res) => {
  const { id } = req.params;

  // Перевірка прав доступу
  db.get('SELECT user_id FROM posts WHERE id = ?', [id], (err, post) => {
    if (err) {
      return res.status(500).json({ error: 'Помилка бази даних' });
    }

    if (!post) {
      return res.status(404).json({ error: 'Пост не знайдено' });
    }

    if (post.user_id !== req.user.userId && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Недостатньо прав доступу' });
    }

    db.run('DELETE FROM posts WHERE id = ?', [id], function(err) {
      if (err) {
        return res.status(500).json({ error: 'Помилка видалення поста' });
      }

      // Запис активності
      db.run(
        'INSERT INTO user_activity (user_id, action_type, entity_type, entity_id) VALUES (?, ?, ?, ?)',
        [req.user.userId, 'delete', 'post', id]
      );

      res.json({ message: 'Пост видалено успішно' });
    });
  });
};

module.exports = {
  getAllPosts,
  getPostById,
  createPost,
  updatePost,
  deletePost
};


