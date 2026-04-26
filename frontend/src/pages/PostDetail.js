import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import './PostDetail.css';

const PostDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [commentContent, setCommentContent] = useState('');
  const [commentSource, setCommentSource] = useState('');
  const { user } = useAuth();

  useEffect(() => {
    fetchPost();
  }, [id]);

  const fetchPost = async () => {
    try {
      const response = await api.get(`/posts/${id}`);
      setPost(response.data);
    } catch (err) {
      setError('Помилка завантаження поста');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    try {
      await api.post('/comments', {
        postId: id,
        content: commentContent,
        source: commentSource || null
      });
      setCommentContent('');
      setCommentSource('');
      fetchPost();
    } catch (err) {
      setError(err.response?.data?.error || 'Помилка додавання коментаря');
    }
  };

  const handleDeleteComment = async (commentId) => {
    if (!window.confirm('Ви впевнені, що хочете видалити цей коментар?')) {
      return;
    }

    try {
      await api.delete(`/comments/${commentId}`);
      fetchPost();
    } catch (err) {
      setError(err.response?.data?.error || 'Помилка видалення коментаря');
    }
  };

  if (loading) {
    return <div className="container">Завантаження...</div>;
  }

  if (error && !post) {
    return <div className="container"><div className="alert alert-error">{error}</div></div>;
  }

  if (!post) {
    return <div className="container">Пост не знайдено</div>;
  }

  return (
    <div className="post-detail">
      <button onClick={() => navigate('/posts')} className="btn btn-secondary">
        ← Назад до постів
      </button>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="card post-detail-card">
        <h1>{post.title}</h1>
        <div className="post-detail-meta">
          <span>Автор: {post.username}</span>
          {post.source && <span>Джерело: {post.source}</span>}
          <span>{new Date(post.created_at).toLocaleString('uk-UA')}</span>
        </div>
        <div className="post-detail-content">
          {post.content}
        </div>
        {post.metadata && (
          <div className="post-metadata">
            <strong>Метадані:</strong>
            <pre>{JSON.stringify(JSON.parse(post.metadata), null, 2)}</pre>
          </div>
        )}
      </div>

      <div className="card">
        <h2>Коментарі ({post.comments?.length || 0})</h2>
        
        <form onSubmit={handleAddComment} className="comment-form">
          <div className="form-group">
            <label>Додати коментар</label>
            <textarea
              value={commentContent}
              onChange={(e) => setCommentContent(e.target.value)}
              required
              placeholder="Введіть коментар..."
            />
          </div>
          <div className="form-group">
            <label>Джерело (опціонально)</label>
            <input
              type="text"
              value={commentSource}
              onChange={(e) => setCommentSource(e.target.value)}
            />
          </div>
          <button type="submit" className="btn btn-primary">
            Додати коментар
          </button>
        </form>

        {post.comments && post.comments.length > 0 ? (
          <div className="comments-list">
            {post.comments.map((comment) => (
              <div key={comment.id} className="comment-item">
                <div className="comment-header">
                  <strong>{comment.username}</strong>
                  {(user?.id === comment.user_id || user?.role === 'admin') && (
                    <button
                      onClick={() => handleDeleteComment(comment.id)}
                      className="btn btn-danger btn-sm"
                    >
                      Видалити
                    </button>
                  )}
                </div>
                <div className="comment-content">{comment.content}</div>
                <div className="comment-meta">
                  {comment.source && <span>Джерело: {comment.source}</span>}
                  <span>{new Date(comment.created_at).toLocaleString('uk-UA')}</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p>Поки що немає коментарів</p>
        )}
      </div>
    </div>
  );
};

export default PostDetail;


