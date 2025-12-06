const errorHandler = (err, req, res, _next) => {
  // Prefer explicit status codes, then anything already on the response, else 500
  const status = err.statusCode || (res.statusCode >= 400 ? res.statusCode : 500);
  const message = err.message || 'Something went wrong';
  res.status(status).json({ message });
};

module.exports = errorHandler;
