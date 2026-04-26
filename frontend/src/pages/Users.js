import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import './Users.css';

const Users = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState(null);
  const { user: currentUser } = useAuth();

  useEffect(() => {
    fetchUsers();
  }, [page, search]);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const params = { page, limit: 10 };
      if (search) params.search = search;
      
      const response = await api.get('/users', { params });
      setUsers(response.data.users);
      setPagination(response.data.pagination);
    } catch (err) {
      setError('Помилка завантаження користувачів');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Ви впевнені, що хочете видалити цього користувача?')) {
      return;
    }

    try {
      await api.delete(`/users/${id}`);
      fetchUsers();
    } catch (err) {
      setError(err.response?.data?.error || 'Помилка видалення користувача');
    }
  };

  return (
    <div className="users-page">
      <h1>Користувачі</h1>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="card">
        <div className="search-bar">
          <input
            type="text"
            placeholder="Пошук користувачів..."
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
      ) : users.length === 0 ? (
        <div className="card">
          <p>Користувачі не знайдені</p>
        </div>
      ) : (
        <>
          <div className="card">
            <table className="table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Ім'я користувача</th>
                  <th>Email</th>
                  <th>Роль</th>
                  <th>Дата реєстрації</th>
                  {currentUser?.role === 'admin' && <th>Дії</th>}
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id}>
                    <td>{user.id}</td>
                    <td>{user.username}</td>
                    <td>{user.email}</td>
                    <td>
                      <span className={`role-badge role-${user.role}`}>
                        {user.role}
                      </span>
                    </td>
                    <td>{new Date(user.created_at).toLocaleDateString('uk-UA')}</td>
                    {currentUser?.role === 'admin' && (
                      <td>
                        <button
                          onClick={() => handleDelete(user.id)}
                          className="btn btn-danger btn-sm"
                          disabled={user.id === currentUser.id}
                        >
                          Видалити
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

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

export default Users;


