import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import './Dashboard.css';

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [recentPosts, setRecentPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [statsResponse, postsResponse] = await Promise.all([
        api.get('/analytics/general'),
        api.get('/posts?limit=5').catch(() => ({ data: { posts: [] } }))
      ]);
      setStats(statsResponse.data);
      setRecentPosts(postsResponse.data?.posts || []);
    } catch (err) {
      setError('Помилка завантаження даних');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('uk-UA', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="dashboard">
        <div className="loading">Завантаження...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="dashboard">
        <div className="alert alert-error">{error}</div>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <div>
          <h1>Ласкаво просимо, {user?.username || 'Користувач'}!</h1>
          <p className="dashboard-subtitle">Головна панель системи збору та аналізу контенту</p>
        </div>
      </div>

      {/* Швидкі дії */}
      <div className="quick-actions">
        <Link to="/posts" className="action-card">
          <div className="action-icon">📝</div>
          <h3>Пости</h3>
          <p>Переглянути та керувати постами</p>
        </Link>
        <Link to="/posts?create=true" className="action-card">
          <div className="action-icon">➕</div>
          <h3>Створити пост</h3>
          <p>Додати новий пост до системи</p>
        </Link>
        <Link to="/users" className="action-card">
          <div className="action-icon">👥</div>
          <h3>Користувачі</h3>
          <p>Управління користувачами</p>
        </Link>
        <Link to="/analytics" className="action-card">
          <div className="action-icon">📊</div>
          <h3>Аналітика</h3>
          <p>Детальна статистика та звіти</p>
        </Link>
      </div>

      {/* Статистика */}
      {stats && (
        <div className="stats-section">
          <h2>Загальна статистика</h2>
          <div className="stats-grid">
            <div className="stat-card stat-card-primary">
              <div className="stat-icon">👥</div>
              <div className="stat-content">
                <h3>Користувачі</h3>
                <p className="stat-number">{stats.usersCount || 0}</p>
                <span className="stat-label">зареєстровано</span>
              </div>
            </div>
            <div className="stat-card stat-card-success">
              <div className="stat-icon">📝</div>
              <div className="stat-content">
                <h3>Пости</h3>
                <p className="stat-number">{stats.postsCount || 0}</p>
                <span className="stat-label">всього постів</span>
              </div>
            </div>
            <div className="stat-card stat-card-info">
              <div className="stat-icon">💬</div>
              <div className="stat-content">
                <h3>Коментарі</h3>
                <p className="stat-number">{stats.commentsCount || 0}</p>
                <span className="stat-label">всього коментарів</span>
              </div>
            </div>
            {stats.activityLast7Days && (
              <div className="stat-card stat-card-warning">
                <div className="stat-icon">📈</div>
                <div className="stat-content">
                  <h3>Активність</h3>
                  <p className="stat-number">{stats.activityLast7Days.length || 0}</p>
                  <span className="stat-label">днів активності (7 днів)</span>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      <div className="dashboard-content">
        {/* Останні пости */}
        <div className="dashboard-column">
          <div className="card">
            <div className="card-header">
              <h2>Останні пости</h2>
              <Link to="/posts" className="view-all-link">Переглянути всі →</Link>
            </div>
            {recentPosts.length > 0 ? (
              <div className="posts-list">
                {recentPosts.map((post) => (
                  <Link key={post.id} to={`/posts/${post.id}`} className="post-item">
                    <div className="post-header">
                      <h4>{post.title}</h4>
                      <span className="post-date">{formatDate(post.created_at)}</span>
                    </div>
                    <p className="post-preview">
                      {post.content.length > 150 
                        ? `${post.content.substring(0, 150)}...` 
                        : post.content}
                    </p>
                    <div className="post-meta">
                      <span className="post-author">👤 {post.username || 'Невідомий'}</span>
                      {post.source && (
                        <span className="post-source">📍 {post.source}</span>
                      )}
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <p>Поки що немає постів</p>
                <Link to="/posts?create=true" className="btn btn-primary">
                  Створити перший пост
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Найактивніші користувачі */}
        <div className="dashboard-column">
          <div className="card">
            <div className="card-header">
              <h2>Найактивніші користувачі</h2>
              <span className="period-label">Останні 30 днів</span>
            </div>
            {stats && stats.topActiveUsers && stats.topActiveUsers.length > 0 ? (
              <div className="users-list">
                {stats.topActiveUsers.map((user, index) => (
                  <div key={user.id} className="user-item">
                    <div className="user-rank">#{index + 1}</div>
                    <div className="user-info">
                      <div className="user-name">{user.username}</div>
                      <div className="user-activity">
                        {user.activity_count} {user.activity_count === 1 ? 'дія' : 'дій'}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <p>Поки що немає активності</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;


