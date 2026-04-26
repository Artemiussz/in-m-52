const { db } = require('../config/database');
const { validationResult } = require('express-validator');

// Отримання всіх коментарів
const getAllComments = (req, res) => {
  const { page = 1, limit = 10, postId, userId } = req.query;
  const offset = (page - 1) * limit;

  let query = `
    SELECT c.*, u.username, u.email, p.title as post_title
    FROM comments c 
    LEFT JOIN users u ON c.user_id = u.id 
    LEFT JOIN posts p ON c.post_id = p.id
    WHERE 1=1
  `;
  let params = [];

  if (postId) {
    query += ' AND c.post_id = ?';
    params.push(postId);
  }

  if (userId) {
    query += ' AND c.user_id = ?';
    params.push(userId);
  }

  query += ' ORDER BY c.created_at DESC LIMIT ? OFFSET ?';
  params.push(limit, offset);

  db.all(query, params, (err, comments) => {
    if (err) {
      return res.status(500).json({ error: 'Помилка отримання коментарів' });
    }

    // Отримання загальної кількості
    let countQuery = 'SELECT COUNT(*) as total FROM comments c WHERE 1=1';
    let countParams = [];

    if (postId) {
      countQuery += ' AND c.post_id = ?';
      countParams.push(postId);
    }

    if (userId) {
      countQuery += ' AND c.user_id = ?';
      countParams.push(userId);
    }

    db.get(countQuery, countParams, (err, countResult) => {
      if (err) {
        return res.status(500).json({ error: 'Помилка підрахунку коментарів' });
      }

      res.json({
        comments,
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

// Отримання коментаря за ID
const getCommentById = (req, res) => {
  const { id } = req.params;

  db.get(
    `SELECT c.*, u.username, u.email, p.title as post_title
     FROM comments c 
     LEFT JOIN users u ON c.user_id = u.id 
     LEFT JOIN posts p ON c.post_id = p.id
     WHERE c.id = ?`,
    [id],
    (err, comment) => {
      if (err) {
        return res.status(500).json({ error: 'Помилка бази даних' });
      }

      if (!comment) {
        return res.status(404).json({ error: 'Коментар не знайдено' });
      }

      res.json(comment);
    }
  );
};

// Створення нового коментаря
const createComment = (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { postId, content, source } = req.body;
  const userId = req.user.userId;

  // Перевірка чи існує пост
  db.get('SELECT id FROM posts WHERE id = ?', [postId], (err, post) => {
    if (err) {
      return res.status(500).json({ error: 'Помилка бази даних' });
    }

    if (!post) {
      return res.status(404).json({ error: 'Пост не знайдено' });
    }

    db.run(
      'INSERT INTO comments (post_id, user_id, content, source) VALUES (?, ?, ?, ?)',
      [postId, userId, content, source || null],
      function(err) {
        if (err) {
          return res.status(500).json({ error: 'Помилка створення коментаря' });
        }

        // Запис активності
        db.run(
          'INSERT INTO user_activity (user_id, action_type, entity_type, entity_id) VALUES (?, ?, ?, ?)',
          [userId, 'create', 'comment', this.lastID]
        );

        res.status(201).json({
          message: 'Коментар успішно створено',
          commentId: this.lastID
        });
      }
    );
  });
};

// Оновлення коментаря
const updateComment = (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { id } = req.params;
  const { content, source } = req.body;

  // Перевірка прав доступу
  db.get('SELECT user_id FROM comments WHERE id = ?', [id], (err, comment) => {
    if (err) {
      return res.status(500).json({ error: 'Помилка бази даних' });
    }

    if (!comment) {
      return res.status(404).json({ error: 'Коментар не знайдено' });
    }

    if (comment.user_id !== req.user.userId && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Недостатньо прав доступу' });
    }

    const updates = [];
    const params = [];

    if (content) {
      updates.push('content = ?');
      params.push(content);
    }
    if (source !== undefined) {
      updates.push('source = ?');
      params.push(source);
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: 'Немає даних для оновлення' });
    }

    updates.push('updated_at = CURRENT_TIMESTAMP');
    params.push(id);

    db.run(
      `UPDATE comments SET ${updates.join(', ')} WHERE id = ?`,
      params,
      function(err) {
        if (err) {
          return res.status(500).json({ error: 'Помилка оновлення коментаря' });
        }

        // Запис активності
        db.run(
          'INSERT INTO user_activity (user_id, action_type, entity_type, entity_id) VALUES (?, ?, ?, ?)',
          [req.user.userId, 'update', 'comment', id]
        );

        res.json({ message: 'Коментар оновлено успішно' });
      }
    );
  });
};

// Видалення коментаря
const deleteComment = (req, res) => {
  const { id } = req.params;

  // Перевірка прав доступу
  db.get('SELECT user_id FROM comments WHERE id = ?', [id], (err, comment) => {
    if (err) {
      return res.status(500).json({ error: 'Помилка бази даних' });
    }

    if (!comment) {
      return res.status(404).json({ error: 'Коментар не знайдено' });
    }

    if (comment.user_id !== req.user.userId && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Недостатньо прав доступу' });
    }

    db.run('DELETE FROM comments WHERE id = ?', [id], function(err) {
      if (err) {
        return res.status(500).json({ error: 'Помилка видалення коментаря' });
      }

      // Запис активності
      db.run(
        'INSERT INTO user_activity (user_id, action_type, entity_type, entity_id) VALUES (?, ?, ?, ?)',
        [req.user.userId, 'delete', 'comment', id]
      );

      res.json({ message: 'Коментар видалено успішно' });
    });
  });
};

module.exports = {
  getAllComments,
  getCommentById,
  createComment,
  updateComment,
  deleteComment
};


