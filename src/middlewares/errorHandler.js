const AppError = require('../utils/AppError');

/** Rota não encontrada. */
function notFound(req, _res, next) {
  next(new AppError(`Rota não encontrada: ${req.method} ${req.originalUrl}`, 404));
}

/**
 * Middleware central de erros.
 * Converte erros do Mongoose em respostas 400 amigáveis.
 */
// eslint-disable-next-line no-unused-vars
function errorHandler(error, _req, res, _next) {
  let statusCode = error.statusCode || 500;
  let message = error.message || 'Erro interno do servidor.';
  let details;

  if (error.name === 'ValidationError') {
    statusCode = 400;
    message = 'Dados inválidos.';
    details = Object.values(error.errors).map((item) => ({
      field: item.path,
      message: item.message,
    }));
  } else if (error.name === 'CastError') {
    statusCode = 400;
    message = `Valor inválido para o campo "${error.path}".`;
  } else if (error.name === 'MongoServerError' && error.code === 11000) {
    statusCode = 409;
    message = 'Já existe um registro com esses dados.';
  }

  if (statusCode >= 500) {
    console.error('[erro]', error);
  }

  res.status(statusCode).json({
    error: true,
    message,
    ...(details ? { details } : {}),
  });
}

module.exports = { notFound, errorHandler };
