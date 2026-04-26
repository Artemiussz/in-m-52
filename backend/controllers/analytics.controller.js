const { db } = require('../config/database');

// Загальна статистика системи
const getGeneralStats = (req, res) => {
  const stats = {};

  // Кількість користувачів
  db.get('SELECT COUNT(*) as count FROM users', [], (err, usersResult) => {
    if (err) {
      return res.status(500).json({ error: 'Помилка отримання статистики' });
    }
    stats.usersCount = usersResult.count;

    // Кількість постів
    db.get('SELECT COUNT(*) as count FROM posts', [], (err, postsResult) => {
      if (err) {
        return res.status(500).json({ error: 'Помилка отримання статистики' });
      }
      stats.postsCount = postsResult.count;

      // Кількість коментарів
      db.get('SELECT COUNT(*) as count FROM comments', [], (err, commentsResult) => {
        if (err) {
          return res.status(500).json({ error: 'Помилка отримання статистики' });
        }
        stats.commentsCount = commentsResult.count;

        // Активність за останні 7 днів
        db.all(
          `SELECT DATE(created_at) as date, COUNT(*) as count 
           FROM user_activity 
           WHERE created_at >= datetime('now', '-7 days')
           GROUP BY DATE(created_at)
           ORDER BY date ASC`,
          [],
          (err, activityData) => {
            if (err) {
              return res.status(500).json({ error: 'Помилка отримання статистики' });
            }
            stats.activityLast7Days = activityData;

            // Топ активні користувачі
            db.all(
              `SELECT u.id, u.username, COUNT(ua.id) as activity_count
               FROM users u
               LEFT JOIN user_activity ua ON u.id = ua.user_id
               WHERE ua.created_at >= datetime('now', '-30 days')
               GROUP BY u.id, u.username
               ORDER BY activity_count DESC
               LIMIT 10`,
              [],
              (err, topUsers) => {
                if (err) {
                  return res.status(500).json({ error: 'Помилка отримання статистики' });
                }
                stats.topActiveUsers = topUsers;

                res.json(stats);
              }
            );
          }
        );
      });
    });
  });
};

// Статистика активності за період
const getActivityStats = (req, res) => {
  const { period = '7' } = req.query; // днів

  db.all(
    `SELECT 
      DATE(created_at) as date,
      action_type,
      COUNT(*) as count
     FROM user_activity
     WHERE created_at >= datetime('now', '-${period} days')
     GROUP BY DATE(created_at), action_type
     ORDER BY date ASC, action_type ASC`,
    [],
    (err, results) => {
      if (err) {
        return res.status(500).json({ error: 'Помилка отримання статистики активності' });
      }

      res.json({
        period: `${period} days`,
        data: results
      });
    }
  );
};

// Статистика контенту за джерелами
const getContentBySource = (req, res) => {
  // Статистика постів за джерелами
  db.all(
    `SELECT source, COUNT(*) as count 
     FROM posts 
     WHERE source IS NOT NULL 
     GROUP BY source 
     ORDER BY count DESC`,
    [],
    (err, postsBySource) => {
      if (err) {
        return res.status(500).json({ error: 'Помилка отримання статистики' });
      }

      // Статистика коментарів за джерелами
      db.all(
        `SELECT source, COUNT(*) as count 
         FROM comments 
         WHERE source IS NOT NULL 
         GROUP BY source 
         ORDER BY count DESC`,
        [],
        (err, commentsBySource) => {
          if (err) {
            return res.status(500).json({ error: 'Помилка отримання статистики' });
          }

          res.json({
            postsBySource,
            commentsBySource
          });
        }
      );
    }
  );
};

// Динаміка створення контенту
const getContentDynamics = (req, res) => {
  const { period = '30' } = req.query; // днів

  // Динаміка постів
  db.all(
    `SELECT DATE(created_at) as date, COUNT(*) as count
     FROM posts
     WHERE created_at >= datetime('now', '-${period} days')
     GROUP BY DATE(created_at)
     ORDER BY date ASC`,
    [],
    (err, postsDynamics) => {
      if (err) {
        return res.status(500).json({ error: 'Помилка отримання статистики' });
      }

      // Динаміка коментарів
      db.all(
        `SELECT DATE(created_at) as date, COUNT(*) as count
         FROM comments
         WHERE created_at >= datetime('now', '-${period} days')
         GROUP BY DATE(created_at)
         ORDER BY date ASC`,
        [],
        (err, commentsDynamics) => {
          if (err) {
            return res.status(500).json({ error: 'Помилка отримання статистики' });
          }

          res.json({
            period: `${period} days`,
            posts: postsDynamics,
            comments: commentsDynamics
          });
        }
      );
    }
  );
};

module.exports = {
  getGeneralStats,
  getActivityStats,
  getContentBySource,
  getContentDynamics
};


