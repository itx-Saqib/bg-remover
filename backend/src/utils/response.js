/**
 * Reusable standardized API response utility
 */
const response = {
  /**
   * Send a successful response
   * @param {Object} res Express response object
   * @param {String} message Success message
   * @param {Object|Array} data Payload data
   * @param {Number} statusCode HTTP status code (default: 200)
   */
  success: (res, message, data = null, statusCode = 200) => {
    return res.status(statusCode).json({
      success: true,
      message,
      data,
    });
  },

  /**
   * Send an error response
   * @param {Object} res Express response object
   * @param {String} message Error message
   * @param {Number} statusCode HTTP status code (default: 500)
   * @param {Object|Array|null} errors Detailed errors list (e.g. input validation)
   */
  error: (res, message, statusCode = 500, errors = null) => {
    const responsePayload = {
      success: false,
      message,
    };

    if (errors) {
      responsePayload.errors = errors;
    }

    return res.status(statusCode).json(responsePayload);
  },
};

export default response;
