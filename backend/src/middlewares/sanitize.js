import mongoSanitize from "express-mongo-sanitize";

/**
 * Custom XSS Sanitizer that strips potentially dangerous HTML script tags
 * and attributes from request data (recursively parses objects)
 */
const cleanXss = (data) => {
  if (typeof data === "string") {
    // Basic but robust regex to strip script tags and basic inline event handlers
    return data
      .replace(/<script[^>]*>([\s\S]*?)<\/script>/gi, "")
      .replace(/on\w+\s*=\s*"[^"]*"/gi, "")
      .replace(/on\w+\s*=\s*'[^']*'/gi, "")
      .replace(/javascript\s*:\s*\S+/gi, "");
  }

  if (Array.isArray(data)) {
    return data.map((item) => cleanXss(item));
  }

  if (data !== null && typeof data === "object") {
    const cleanObj = {};
    for (const key in data) {
      if (Object.prototype.hasOwnProperty.call(data, key)) {
        cleanObj[key] = cleanXss(data[key]);
      }
    }
    return cleanObj;
  }

  return data;
};

/**
 * Express middleware for XSS sanitization
 */
export const xssSanitize = (req, res, next) => {
  if (req.body) req.body = cleanXss(req.body);
  if (req.query) req.query = cleanXss(req.query);
  if (req.params) req.params = cleanXss(req.params);
  next();
};

/**
 * Combined sanitization middleware
 */
export const sanitize = [
  mongoSanitize({
    replaceWith: "_",
  }),
  xssSanitize,
];
