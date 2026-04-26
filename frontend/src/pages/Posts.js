import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import './Posts.css';

const Posts = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ title: '', content: '', source: '' });
  const { user } = useAuth();

  useEffect(() => {
    fetchPosts();
  }, [page, search]);

  const fetchPosts = async () => {
    try {
      setLoading(true);
      const params = { page, limit: 10 };
      if (search) params.search = search;
      
      const response = await api.get('/posts', { params });
      setPosts(response.data.posts);
      setPagination(response.data.pagination);
    } catch (err) {
      setError('Помилка завантаження постів');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreatePost = async (e) => {
    e.preventDefault();
    try {
      await api.post('/posts', formData);
      setShowForm(false);
      setFormData({ title: '', content: '', source: '' });
      fetchPosts();
    } catch (err) {
      setError(err.response?.data?.error || 'Помилка створення поста');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Ви впевнені, що хочете видалити цей пост?')) {
      return;
    }

    try {
      await api.delete(`/posts/${id}`);
      fetchPosts();
    } catch (err) {
      setError(err.response?.data?.error || 'Помилка видалення поста');
    }
  };

  return (
    <div className="posts-page">
      <div className="posts-header">
        <h1>Пости</h1>
        <button onClick={() => setShowForm(!showForm)} className="btn btn-primary">
          {showForm ? 'Скасувати' : 'Створити пост'}
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {showForm && (
        <div className="card">
          <h2>Створити новий пост</h2>
          <form onSubmit={handleCreatePost}>
            <div className="form-group">
              <label>Заголовок</label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label>Контент</label>
              <textarea
                value={formData.content}
                onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label>Джерело (опціонально)</label>
              <input
                type="text"
                value={formData.source}
                onChange={(e) => setFormData({ ...formData, source: e.target.value })}
              />
            </div>
            <button type="submit" className="btn btn-primary">
              Створити
            </button>
          </form>
        </div>
      )}

      <div className="card">
        <div className="search-bar">
          <input
            type="text"
            placeholder="Пошук постів..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="search-input"
          />
        </div>
      </div>

      {loading ? (
        <div>Завантаження...</div>
      ) : posts.length === 0 ? (
        <div className="card">
          <p>Пости не знайдено</p>
        </div>
      ) : (
        <>
          {posts.map((post) => (
            <div key={post.id} className="card post-card">
              <div className="post-header">
                <h3>
                  <Link to={`/posts/${post.id}`}>{post.title}</Link>
                </h3>
                {(user?.id === post.user_id || user?.role === 'admin') && (
                  <button
                    onClick={() => handleDelete(post.id)}
                    className="btn btn-danger btn-sm"
                  >
                    Видалити
                  </button>
                )}
              </div>
              <p className="post-content">{post.content.substring(0, 200)}...</p>
              <div className="post-meta">
                <span>Автор: {post.username}</span>
                {post.source && <span>Джерело: {post.source}</span>}
                <span>{new Date(post.created_at).toLocaleDateString('uk-UA')}</span>
              </div>
            </div>
          ))}

          {pagination && pagination.pages > 1 && (
            <div className="pagination">
              <button
                onClick={() => setPage(page - 1)}
                disabled={page === 1}
                className="btn btn-secondary"
              >
                Попередня
              </button>
              <span>
                Сторінка {pagination.page} з {pagination.pages}
              </span>
              <button
                onClick={() => setPage(page + 1)}
                disabled={page === pagination.pages}
                className="btn btn-secondary"
              >
                Наступна
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Posts;


