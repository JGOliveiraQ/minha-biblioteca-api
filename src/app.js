const express = require('express');
const cors = require('cors');
const morgan = require('morgan');

const bookRoutes = require('./routes/bookRoutes');
const { notFound, errorHandler } = require('./middlewares/errorHandler');

const app = express();

const corsOrigin = process.env.CORS_ORIGIN;
app.use(
  cors({
    origin:
      !corsOrigin || corsOrigin === '*'
        ? true
        : corsOrigin.split(',').map((origin) => origin.trim()),
  })
);

app.use(express.json({ limit: '100kb' }));

if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

app.get('/', (_req, res) => {
  res.json({
    name: 'Minha Biblioteca API',
    version: '1.0.0',
    endpoints: {
      listar: 'GET /api/books',
      buscar: 'GET /api/books/:id',
      criar: 'POST /api/books',
      atualizar: 'PUT /api/books/:id',
      excluir: 'DELETE /api/books/:id',
      resumo: 'GET /api/books/stats',
      saude: 'GET /api/health',
    },
  });
});

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', uptime: process.uptime() });
});

app.use('/api/books', bookRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
