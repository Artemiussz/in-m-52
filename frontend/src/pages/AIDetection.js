import React, { useState, useEffect } from 'react';
import api from '../services/api';
import './AIDetection.css';

const AIDetection = () => {
  const [activeTab, setActiveTab] = useState('text');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [stats, setStats] = useState(null);
  const [statsLoading, setStatsLoading] = useState(false);

  // Текст
  const [text, setText] = useState('');

  // Зображення
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);

  // Відео
  const [videoFile, setVideoFile] = useState(null);
  const [videoPreview, setVideoPreview] = useState(null);

  // Пост
  const [postTitle, setPostTitle] = useState('');
  const [postText, setPostText] = useState('');
  const [postImageFile, setPostImageFile] = useState(null);
  const [postImagePreview, setPostImagePreview] = useState(null);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    setStatsLoading(true);
    try {
      const response = await api.get('/ai-detection/stats');
      setStats(response.data);
    } catch (err) {
      console.error('Помилка завантаження статистики:', err);
    } finally {
      setStatsLoading(false);
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleVideoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setVideoFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setVideoPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handlePostImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setPostImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPostImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const checkText = async () => {
    if (!text.trim()) {
      setError('Будь ласка, введіть текст для перевірки');
      return;
    }

    setLoading(true);
    setError('');
    setResult(null);

    try {
      const response = await api.post('/ai-detection/text', { text });
      setResult(response.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Помилка перевірки тексту');
    } finally {
      setLoading(false);
    }
  };

  const checkImage = async () => {
    if (!imageFile) {
      setError('Будь ласка, завантажте зображення');
      return;
    }

    setLoading(true);
    setError('');
    setResult(null);

    try {
      const formData = new FormData();
      formData.append('image', imageFile);

      const response = await api.post('/ai-detection/image', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      setResult(response.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Помилка перевірки зображення');
    } finally {
      setLoading(false);
    }
  };

  const checkVideo = async () => {
    if (!videoFile) {
      setError('Будь ласка, завантажте відео');
      return;
    }

    setLoading(true);
    setError('');
    setResult(null);

    try {
      const formData = new FormData();
      formData.append('video', videoFile);

      const response = await api.post('/ai-detection/video', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      setResult(response.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Помилка перевірки відео');
    } finally {
      setLoading(false);
    }
  };

  const checkPost = async () => {
    if (!postText.trim() && !postTitle.trim()) {
      setError('Будь ласка, введіть заголовок або текст поста');
      return;
    }

    setLoading(true);
    setError('');
    setResult(null);

    try {
      const formData = new FormData();
      formData.append('title', postTitle);
      formData.append('text', postText);
      if (postImageFile) {
        formData.append('image', postImageFile);
      }

      const response = await api.post('/ai-detection/post', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      setResult(response.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Помилка перевірки поста');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setText('');
    setImageFile(null);
    setImagePreview(null);
    setVideoFile(null);
    setVideoPreview(null);
    setPostTitle('');
    setPostText('');
    setPostImageFile(null);
    setPostImagePreview(null);
    setResult(null);
    setError('');
  };

  const getProbabilityColor = (probability) => {
    if (probability >= 0.7) return '#e74c3c'; // Червоний - високий ризик ШІ
    if (probability >= 0.5) return '#f39c12'; // Помаранчевий - середній ризик
    return '#2ecc71'; // Зелений - низький ризик
  };

  const getProbabilityLabel = (probability) => {
    if (probability >= 0.7) return 'Високий ризик ШІ';
    if (probability >= 0.5) return 'Середній ризик ШІ';
    return 'Низький ризик ШІ';
  };

  return (
    <div className="ai-detection">
      <div className="ai-detection-header">
        <h1>Перевірка контенту на ШІ</h1>
        <p>Завантажте контент для перевірки на наявність штучного інтелекту</p>
      </div>

      <div className="tabs">
        <button
          className={`tab ${activeTab === 'text' ? 'active' : ''}`}
          onClick={() => { setActiveTab('text'); resetForm(); }}
        >
          📝 Текст
        </button>
        <button
          className={`tab ${activeTab === 'image' ? 'active' : ''}`}
          onClick={() => { setActiveTab('image'); resetForm(); }}
        >
          🖼️ Зображення
        </button>
        <button
          className={`tab ${activeTab === 'video' ? 'active' : ''}`}
          onClick={() => { setActiveTab('video'); resetForm(); }}
        >
          🎥 Відео
        </button>
        <button
          className={`tab ${activeTab === 'post' ? 'active' : ''}`}
          onClick={() => { setActiveTab('post'); resetForm(); }}
        >
          📄 Пост
        </button>
        <button
          className={`tab ${activeTab === 'stats' ? 'active' : ''}`}
          onClick={() => { setActiveTab('stats'); fetchStats(); }}
        >
          📊 Статистика
        </button>
      </div>

      <div className="content-area">
        {error && (
          <div className="alert alert-error">{error}</div>
        )}

        {/* Текст */}
        {activeTab === 'text' && (
          <div className="detection-form">
            <div className="form-group">
              <label htmlFor="text">Введіть текст для перевірки:</label>
              <textarea
                id="text"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Вставте текст, який потрібно перевірити на наявність ШІ..."
                rows="10"
              />
              <div className="char-count">{text.length} символів</div>
            </div>
            <button onClick={checkText} disabled={loading} className="btn btn-primary">
              {loading ? 'Перевірка...' : 'Перевірити текст'}
            </button>
          </div>
        )}

        {/* Зображення */}
        {activeTab === 'image' && (
          <div className="detection-form">
            <div className="form-group">
              <label htmlFor="image">Завантажте зображення:</label>
              <input
                type="file"
                id="image"
                accept="image/*"
                onChange={handleImageChange}
              />
              {imagePreview && (
                <div className="preview-container">
                  <img src={imagePreview} alt="Preview" className="preview-image" />
                  <div className="file-info">
                    {imageFile.name} ({(imageFile.size / 1024 / 1024).toFixed(2)} MB)
                  </div>
                </div>
              )}
            </div>
            <button onClick={checkImage} disabled={loading || !imageFile} className="btn btn-primary">
              {loading ? 'Перевірка...' : 'Перевірити зображення'}
            </button>
          </div>
        )}

        {/* Відео */}
        {activeTab === 'video' && (
          <div className="detection-form">
            <div className="form-group">
              <label htmlFor="video">Завантажте відео:</label>
              <input
                type="file"
                id="video"
                accept="video/*"
                onChange={handleVideoChange}
              />
              {videoPreview && (
                <div className="preview-container">
                  <video src={videoPreview} controls className="preview-video" />
                  <div className="file-info">
                    {videoFile.name} ({(videoFile.size / 1024 / 1024).toFixed(2)} MB)
                  </div>
                </div>
              )}
            </div>
            <button onClick={checkVideo} disabled={loading || !videoFile} className="btn btn-primary">
              {loading ? 'Перевірка...' : 'Перевірити відео'}
            </button>
          </div>
        )}

        {/* Статистика */}
        {activeTab === 'stats' && (
          <div className="stats-content">
            {statsLoading ? (
              <div className="loading">Завантаження статистики...</div>
            ) : stats ? (
              <>
                <div className="stats-grid-detection">
                  <div className="stat-card-detection">
                    <h3>Всього перевірок</h3>
                    <p className="stat-number-large">{stats.totalDetections || 0}</p>
                  </div>
                  <div className="stat-card-detection">
                    <h3>Унікальних користувачів</h3>
                    <p className="stat-number-large">{stats.uniqueUsers || 0}</p>
                  </div>
                  <div className="stat-card-detection">
                    <h3>Всього коментарів</h3>
                    <p className="stat-number-large">{stats.totalComments || 0}</p>
                  </div>
                  <div className="stat-card-detection">
                    <h3>Всього активності</h3>
                    <p className="stat-number-large">{stats.totalActivity || 0}</p>
                  </div>
                  <div className="stat-card-detection">
                    <h3>Середня ймовірність ШІ</h3>
                    <p className="stat-number-large">{Math.round((stats.averageAIProbability || 0) * 100)}%</p>
                  </div>
                  <div className="stat-card-detection">
                    <h3>Середня ймовірність людини</h3>
                    <p className="stat-number-large">{Math.round((stats.averageHumanProbability || 0) * 100)}%</p>
                  </div>
                </div>

                {stats.byType && stats.byType.length > 0 && (
                  <div className="stats-section-detection">
                    <h3>Перевірки за типами контенту</h3>
                    <div className="type-stats">
                      {stats.byType.map((item, index) => (
                        <div key={index} className="type-stat-item">
                          <span className="type-name">{item.content_type}</span>
                          <span className="type-count">{item.count}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {stats.byConfidence && stats.byConfidence.length > 0 && (
                  <div className="stats-section-detection">
                    <h3>Рівень впевненості</h3>
                    <div className="confidence-stats">
                      {stats.byConfidence.map((item, index) => (
                        <div key={index} className="confidence-item">
                          <span className="confidence-label">{item.confidence}</span>
                          <div className="confidence-bar-container">
                            <div
                              className="confidence-bar"
                              style={{ width: `${(item.count / stats.totalDetections) * 100}%` }}
                            />
                          </div>
                          <span className="confidence-count">{item.count}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Активні користувачі */}
                {stats.activeUsers && stats.activeUsers.length > 0 && (
                  <div className="stats-section-detection">
                    <h3>Найактивніші користувачі (перевірки)</h3>
                    <div className="users-stats">
                      {stats.activeUsers.map((user, index) => (
                        <div key={user.id || index} className="user-stat-item">
                          <div className="user-stat-header">
                            <span className="user-rank">#{index + 1}</span>
                            <div className="user-stat-info">
                              <span className="user-stat-name">{user.username}</span>
                              <span className="user-stat-email">{user.email}</span>
                            </div>
                          </div>
                          <div className="user-stat-details">
                            <span className="user-stat-count">{user.detection_count} перевірок</span>
                            <span className="user-stat-avg">Середня ШІ: {Math.round((user.avg_ai_probability || 0) * 100)}%</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Статистика коментарів */}
                {stats.commentsLast7Days && stats.commentsLast7Days.length > 0 && (
                  <div className="stats-section-detection">
                    <h3>Коментарі за останні 7 днів</h3>
                    <div className="comments-stats">
                      {stats.commentsLast7Days.map((item, index) => (
                        <div key={index} className="comment-stat-item">
                          <span className="comment-date">{new Date(item.date).toLocaleDateString('uk-UA')}</span>
                          <span className="comment-count">{item.count} коментарів</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Активність за 30 днів */}
                {stats.activity30Days && stats.activity30Days.length > 0 && (
                  <div className="stats-section-detection">
                    <h3>Активність перевірок (останні 30 днів)</h3>
                    <div className="activity-stats">
                      {stats.activity30Days.slice(0, 14).map((item, index) => (
                        <div key={index} className="activity-stat-item">
                          <div className="activity-date">{new Date(item.date).toLocaleDateString('uk-UA', { day: 'numeric', month: 'short' })}</div>
                          <div className="activity-bars">
                            <div className="activity-bar-group">
                              <div className="activity-bar-label">Перевірок: {item.total_checks}</div>
                              <div className="activity-bar-container">
                                <div 
                                  className="activity-bar" 
                                  style={{ width: `${(item.total_checks / Math.max(...stats.activity30Days.map(a => a.total_checks))) * 100}%` }}
                                />
                              </div>
                            </div>
                            <div className="activity-bar-group">
                              <div className="activity-bar-label">Користувачів: {item.unique_users}</div>
                              <div className="activity-bar-container">
                                <div 
                                  className="activity-bar activity-bar-secondary" 
                                  style={{ width: `${(item.unique_users / Math.max(...stats.activity30Days.map(a => a.unique_users))) * 100}%` }}
                                />
                              </div>
                            </div>
                          </div>
                          <div className="activity-avg">Середня ШІ: {item.avg_ai}%</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Активність за типами */}
                {stats.activityByType && stats.activityByType.length > 0 && (
                  <div className="stats-section-detection">
                    <h3>Активність за типами дій</h3>
                    <div className="activity-type-stats">
                      {stats.activityByType.map((item, index) => (
                        <div key={index} className="activity-type-item">
                          <span className="activity-type-name">{item.action_type}</span>
                          <div className="activity-type-bar-container">
                            <div
                              className="activity-type-bar"
                              style={{ width: `${(item.count / stats.totalActivity) * 100}%` }}
                            />
                          </div>
                          <span className="activity-type-count">{item.count}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Останні перевірки */}
                {stats.recentDetections && stats.recentDetections.length > 0 && (
                  <div className="stats-section-detection">
                    <h3>Останні перевірки</h3>
                    <div className="recent-detections">
                      {stats.recentDetections.map((detection, index) => (
                        <div key={detection.id || index} className="detection-item">
                          <div className="detection-header-item">
                            <span className="detection-type">{detection.content_type}</span>
                            <span className="detection-date">
                              {new Date(detection.created_at).toLocaleString('uk-UA')}
                            </span>
                          </div>
                          <div className="detection-probability">
                            <span>ШІ: {Math.round((detection.ai_probability || 0) * 100)}%</span>
                            <span>Людина: {Math.round((detection.human_probability || 0) * 100)}%</span>
                          </div>
                          {detection.username && (
                            <div className="detection-user">Користувач: {detection.username}</div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="empty-state">Немає даних для відображення</div>
            )}
          </div>
        )}

        {/* Пост */}
        {activeTab === 'post' && (
          <div className="detection-form">
            <div className="form-group">
              <label htmlFor="postTitle">Заголовок поста:</label>
              <input
                type="text"
                id="postTitle"
                value={postTitle}
                onChange={(e) => setPostTitle(e.target.value)}
                placeholder="Введіть заголовок..."
              />
            </div>
            <div className="form-group">
              <label htmlFor="postText">Текст поста:</label>
              <textarea
                id="postText"
                value={postText}
                onChange={(e) => setPostText(e.target.value)}
                placeholder="Введіть текст поста..."
                rows="8"
              />
            </div>
            <div className="form-group">
              <label htmlFor="postImage">Зображення (опціонально):</label>
              <input
                type="file"
                id="postImage"
                accept="image/*"
                onChange={handlePostImageChange}
              />
              {postImagePreview && (
                <div className="preview-container">
                  <img src={postImagePreview} alt="Preview" className="preview-image" />
                </div>
              )}
            </div>
            <button onClick={checkPost} disabled={loading} className="btn btn-primary">
              {loading ? 'Перевірка...' : 'Перевірити пост'}
            </button>
          </div>
        )}
      </div>

      {/* Результати */}
      {result && (
        <div className="results-section">
          <h2>Результати аналізу</h2>
          <div className="result-card">
            <div className="result-header">
              <div className="result-type">Тип контенту: {result.type}</div>
              <div className="result-date">
                {new Date(result.analysis.timestamp).toLocaleString('uk-UA')}
              </div>
            </div>

            {/* Загальні результати */}
            <div className="probability-display">
              <div className="probability-item">
                <div className="probability-label">Ймовірність ШІ:</div>
                <div
                  className="probability-value"
                  style={{ color: getProbabilityColor(result.analysis.aiProbability) }}
                >
                  {Math.round(result.analysis.aiProbability * 100)}%
                </div>
                <div className="probability-bar">
                  <div
                    className="probability-fill"
                    style={{
                      width: `${result.analysis.aiProbability * 100}%`,
                      backgroundColor: getProbabilityColor(result.analysis.aiProbability)
                    }}
                  />
                </div>
                <div className="probability-status">
                  {getProbabilityLabel(result.analysis.aiProbability)} ({result.analysis.confidence})
                </div>
              </div>

              <div className="probability-item">
                <div className="probability-label">Ймовірність людини:</div>
                <div className="probability-value" style={{ color: '#2ecc71' }}>
                  {Math.round((result.analysis.humanProbability || (1 - result.analysis.aiProbability)) * 100)}%
                </div>
                <div className="probability-bar">
                  <div
                    className="probability-fill"
                    style={{
                      width: `${(result.analysis.humanProbability || (1 - result.analysis.aiProbability)) * 100}%`,
                      backgroundColor: '#2ecc71'
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Детальний аналіз для поста */}
            {result.type === 'post' && result.analysis.textAnalysis && (
              <div className="detailed-analysis">
                <h3>Аналіз тексту:</h3>
                <div className="analysis-item">
                  <span>Ймовірність ШІ: {Math.round(result.analysis.textAnalysis.aiProbability * 100)}%</span>
                </div>
                {result.analysis.imageAnalysis && (
                  <>
                    <h3>Аналіз зображення:</h3>
                    <div className="analysis-item">
                      <span>Ймовірність ШІ: {Math.round(result.analysis.imageAnalysis.aiProbability * 100)}%</span>
                    </div>
                  </>
                )}
              </div>
            )}

            {/* Індикатори */}
            {result.analysis.indicators && result.analysis.indicators.length > 0 && (
              <div className="indicators-section">
                <h3>Знайдені індикатори:</h3>
                <ul className="indicators-list">
                  {result.analysis.indicators.map((indicator, index) => (
                    <li key={index}>{indicator}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Завантажене зображення/відео */}
            {result.fileUrl && (
              <div className="file-preview">
                {result.type === 'image' && (
                  <img src={`http://localhost:5000${result.fileUrl}`} alt="Analyzed" className="result-image" />
                )}
                {result.type === 'video' && (
                  <video src={`http://localhost:5000${result.fileUrl}`} controls className="result-video" />
                )}
                {result.type === 'post' && result.fileUrl && (
                  <img src={`http://localhost:5000${result.fileUrl}`} alt="Post image" className="result-image" />
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default AIDetection;

