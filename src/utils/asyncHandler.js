/**
 * Envolve controllers assíncronos para que erros sejam enviados ao
 * middleware central de erros, sem precisar de try/catch em cada rota.
 */
module.exports = function asyncHandler(handler) {
  return function wrappedHandler(req, res, next) {
    Promise.resolve(handler(req, res, next)).catch(next);
  };
};
