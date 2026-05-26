import AppError from "../utils/appError.js";
import response from "../utils/response.js";

const errorHandler = (err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;

  // Log error for development debugging
  if (process.env.NODE_ENV === "development") {
    console.error(`[Express Error Handler]`, err);
  }

  // Mongoose bad ObjectId CastError (e.g. invalid ID format)
  if (err.name === "CastError") {
    const message = `Resource not found with id of ${err.value}`;
    error = new AppError(message, 404);
  }

  // Mongoose duplicate key error (code 11000, e.g. email already exists)
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    const message = `Duplicate field value entered. The field '${field}' already exists.`;
    error = new AppError(message, 400);
  }

  // Mongoose validation errors
  if (err.name === "ValidationError") {
    const message = Object.values(err.errors).map((val) => val.message).join(", ");
    error = new AppError(message, 400);
  }

  // JWT expired error
  if (err.name === "TokenExpiredError") {
    error = new AppError("Session expired. Please log in again.", 401);
  }

  // JWT malformed / signature verification error
  if (err.name === "JsonWebTokenError") {
    error = new AppError("Invalid authentication token.", 401);
  }

  // Extract variables for final payload
  const statusCode = error.statusCode || 500;
  const message = error.message || "A critical server error occurred.";

  // Operational vs non-operational responses
  if (process.env.NODE_ENV === "production" && !error.isOperational) {
    // Hide details in production for security reasons
    return response.error(res, "An unexpected internal error occurred.", 500);
  }

  return response.error(res, message, statusCode, error.errors || null);
};

export default errorHandler;
