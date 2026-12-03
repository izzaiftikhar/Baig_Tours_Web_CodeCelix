const toSnakeCase = require('./toSnakeCase');

class ApiResponse {
  static success(res, statusCode = 200, message = 'Success', data = null, pagination = null) {
    const payload = {
      success: true,
      status_code: statusCode,
      message,
      data: toSnakeCase(data)
    };
    if (pagination) {
      payload.pagination = toSnakeCase(pagination);
    }
    return res.status(statusCode).json(payload);
  }

  static error(res, statusCode = 500, message = 'Internal Server Error', errors = null) {
    const payload = {
      success: false,
      status_code: statusCode,
      message
    };
    if (errors) {
      payload.errors = errors;
    }
    return res.status(statusCode).json(payload);
  }
}

module.exports = ApiResponse;
