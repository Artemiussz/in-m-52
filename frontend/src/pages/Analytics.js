import React, { useState, useEffect } from 'react';
import api from '../services/api';
import './Analytics.css';

const Analytics = () => {
  const [generalStats, setGeneralStats] = useState(null);
  const [activityStats, setActivityStats] = useState(null);
  const [sourceStats, setSourceStats] = useState(null);
  const [dynamics, setDynamics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [period, setPeriod] = useState('30');

  useEffect(() => {
    fetchAllStats();
  }, [period]);

  const fetchAllStats = async () => {
    try {
      setLoading(true);
      const [general, activity, sources, contentDynamics] = await Promise.all([
        api.get('/analytics/general'),
        api.get(`/analytics/activity?period=${period}`),
        api.get('/analytics/sources'),
        api.get(`/analytics/dynamics?period=${period}`)
      ]);

      setGeneralStats(general.data);
      setActivityStats(activity.data);
      setSourceStats(sources.data);
      setDynamics(contentDynamics.data);
    } catch (err) {
      setError('Помилка завантаження аналітики');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="container">Завантаження аналітики...</div>;
  }

  if (error) {
    return <div className="container"><div className="alert alert-error">{error}</div></div>;
  }

  return (
    <div className="analytics-page">
      <div className="analytics-header">
        <h1>Аналітика</h1>
        <div className="period-selector">
          <label>Період:</label>
          <select value={period} onChange={(e) => setPeriod(e.target.value)}>
            <option value="7">7 днів</option>
            <option value="30">30 днів</option>
            <option value="90">90 днів</option>
          </select>
        </div>
      </div>

      {generalStats && (
        <div className="card">
          <h2>Загальна статистика</h2>
          <div className="stats-grid">
            <div className="stat-card stat-card-primary">
              <div className="stat-icon">👥</div>
              <div className="stat-content">
                <h3>Користувачі</h3>
                <p className="stat-number">{generalStats.usersCount || 0}</p>
                <span className="stat-label">зареєстровано</span>
              </div>
            </div>
            <div className="stat-card stat-card-success">
              <div className="stat-icon">📝</div>
              <div className="stat-content">
                <h3>Пости</h3>
                <p className="stat-number">{generalStats.postsCount || 0}</p>
                <span className="stat-label">всього постів</span>
              </div>
            </div>
            <div className="stat-card stat-card-info">
              <div className="stat-icon">💬</div>
              <div className="stat-content">
                <h3>Коментарі</h3>
                <p className="stat-number">{generalStats.commentsCount || 0}</p>
                <span className="stat-label">всього коментарів</span>
              </div>
            </div>
            {generalStats.activityLast7Days && (
              <div className="stat-card stat-card-warning">
                <div className="stat-icon">📈</div>
                <div className="stat-content">
                  <h3>Активність</h3>
                  <p className="stat-number">{generalStats.activityLast7Days.length || 0}</p>
                  <span className="stat-label">днів активності (7 днів)</span>
                </div>
              </div>
            )}
          </div>
          {generalStats.topActiveUsers && generalStats.topActiveUsers.length > 0 && (
            <div style={{ marginTop: '30px' }}>
              <h3>Найактивніші користувачі (останні 30 днів)</h3>
              <div className="users-list" style={{ marginTop: '15px' }}>
                {generalStats.topActiveUsers.map((user, index) => (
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
            </div>
          )}
        </div>
      )}

      {sourceStats && (
        <div className="card">
          <h2>Контент за джерелами</h2>
          <div className="sources-grid">
            <div>
              <h3>Пости</h3>
              {sourceStats.postsBySource && sourceStats.postsBySource.length > 0 ? (
                <table className="table">
                  <thead>
                    <tr>
                      <th>Джерело</th>
                      <th>Кількість</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sourceStats.postsBySource.map((item, idx) => (
                      <tr key={idx}>
                        <td>{item.source}</td>
                        <td>{item.count}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <p>Немає даних</p>
              )}
            </div>
            <div>
              <h3>Коментарі</h3>
              {sourceStats.commentsBySource && sourceStats.commentsBySource.length > 0 ? (
                <table className="table">
                  <thead>
                    <tr>
                      <th>Джерело</th>
                      <th>Кількість</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sourceStats.commentsBySource.map((item, idx) => (
                      <tr key={idx}>
                        <td>{item.source}</td>
                        <td>{item.count}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <p>Немає даних</p>
              )}
            </div>
          </div>
        </div>
      )}

      {dynamics && (
        <div className="card">
          <h2>Динаміка створення контенту</h2>
          <div className="dynamics-container">
            <div>
              <h3>Пости</h3>
              {dynamics.posts && dynamics.posts.length > 0 ? (
                <table className="table">
                  <thead>
                    <tr>
                      <th>Дата</th>
                      <th>Кількість</th>
                    </tr>
                  </thead>
                  <tbody>
                    {dynamics.posts.map((item, idx) => (
                      <tr key={idx}>
                        <td>{item.date}</td>
                        <td>{item.count}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <p>Немає даних за вибраний період</p>
              )}
            </div>
            <div>
              <h3>Коментарі</h3>
              {dynamics.comments && dynamics.comments.length > 0 ? (
                <table className="table">
                  <thead>
                    <tr>
                      <th>Дата</th>
                      <th>Кількість</th>
                    </tr>
                  </thead>
                  <tbody>
                    {dynamics.comments.map((item, idx) => (
                      <tr key={idx}>
                        <td>{item.date}</td>
                        <td>{item.count}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <p>Немає даних за вибраний період</p>
              )}
            </div>
          </div>
        </div>
      )}

      {activityStats && (
        <div className="card">
          <h2>Статистика активності</h2>
          {activityStats.data && activityStats.data.length > 0 ? (
            <table className="table">
              <thead>
                <tr>
                  <th>Дата</th>
                  <th>Тип дії</th>
                  <th>Кількість</th>
                </tr>
              </thead>
              <tbody>
                {activityStats.data.map((item, idx) => (
                  <tr key={idx}>
                    <td>{item.date}</td>
                    <td>{item.action_type}</td>
                    <td>{item.count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p>Немає даних за вибраний період</p>
          )}
        </div>
      )}
    </div>
  );
};

export default Analytics;


