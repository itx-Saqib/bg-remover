import jwt from "jsonwebtoken";
import User from "../models/User.js";
import AppError from "../utils/appError.js";

/**
 * Middleware to verify JWT token and authenticate user
 */
export const protect = async (req, res, next) => {
  let token;
  let tokenSource = null;

  // 1. Get token from Authorization header or cookies
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    token = req.headers.authorization.split(" ")[1];
    tokenSource = "Authorization Header";
  } else if (req.cookies && req.cookies.accessToken) {
    token = req.cookies.accessToken;
    tokenSource = "Cookie (accessToken)";
  }

  const isDev = process.env.NODE_ENV !== "production";

  if (!token) {
    if (isDev) console.warn("[Auth] No token provided");
    return next(new AppError("Authentication token missing.", 401));
  }

  try {
    // 2. Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const currentUser = await User.findById(decoded.id);
    if (!currentUser) {
      if (isDev) console.warn(`[Auth] User ${decoded.id} not found`);
      return next(new AppError("The user belonging to this session no longer exists.", 401));
    }

    // Grant access to protected route by appending user to request
    req.user = currentUser;
    next();
  } catch (error) {
    console.error(`[Auth Middleware] Token validation failed: ${error.message}`);
    
    if (error.name === "TokenExpiredError") {
      return next(new AppError("Session expired. Please log in again.", 401));
    }
    
    return next(new AppError("Invalid authentication token.", 401));
  }
};

/**
 * Middleware to restrict access based on roles
 * @param {...String} roles Allowed roles (e.g. 'admin')
 */
export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(
        new AppError(
          `Your role (${req.user?.role || "guest"}) does not have permission to access this resource.`,
          403
        )
      );
    }
    next();
  };
};
