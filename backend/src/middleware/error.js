/** HTTP error with an associated status code. */
export class HttpError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

/** Wrap async route handlers so rejections reach the error middleware. */
export const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

/** 404 for unknown API routes. */
export function notFound(req, res) {
  res.status(404).json({ error: "Not found", path: req.originalUrl });
}

/** Central error handler — keep messages generic in production. */
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  const status = err.status ?? 500;
  const isServerError = status >= 500;

  if (isServerError) {
    console.error(`[error] ${req.method} ${req.originalUrl}:`, err);
  }

  res.status(status).json({
    error: isServerError ? "Internal server error" : err.message,
    ...(err.details && { details: err.details }),
  });
}
