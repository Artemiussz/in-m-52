// Обробник помилок
const errorHandler = (err, req, res, next) => {
  console.error('Помилка:', err);

  // Помилки валідації
  if (err.name === 'ValidationError') {
    return res.status(400).json({ error: err.message });
  }

  // Помилки авторизації
  if (err.name === 'UnauthorizedError') {
    return res.status(401).json({ error: 'Не авторизовано' });
  }

  // Помилки бази даних
  if (err.code === 'SQLITE_CONSTRAINT') {
    return res.status(400).json({ error: 'Порушення обмежень бази даних' });
  }

  // Загальна помилка сервера
  res.status(err.status || 500).json({
    error: err.message || 'Внутрішня помилка сервера'
  });
};

module.exports = errorHandler;


