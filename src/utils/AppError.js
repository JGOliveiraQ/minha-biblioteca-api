/**
 * Erro de aplicação com status HTTP explícito.
 * O middleware central de erros usa "statusCode" para montar a resposta.
 */
class AppError extends Error {
  constructor(message, statusCode = 400) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.isOperational = true;
  }
}

module.exports = AppError;
