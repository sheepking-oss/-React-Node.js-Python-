// 全局错误处理中间件
const errorHandler = (err, req, res, next) => {
  console.error('错误:', err);

  // 默认错误信息
  let statusCode = err.statusCode || 500;
  let message = err.message || '服务器内部错误';
  let errors = err.errors || [];

  // 处理不同类型的错误
  if (err.name === 'ValidationError') {
    // Mongoose 验证错误
    statusCode = 400;
    message = '数据验证失败';
    errors = Object.values(err.errors).map(e => ({
      field: e.path,
      message: e.message,
    }));
  } else if (err.name === 'CastError') {
    // Mongoose 类型转换错误
    statusCode = 400;
    message = `无效的 ${err.path}: ${err.value}`;
  } else if (err.code === 11000) {
    // MongoDB 重复键错误
    statusCode = 400;
    const field = Object.keys(err.keyValue)[0];
    message = `${field} 已存在，请使用其他值`;
  } else if (err.name === 'JsonWebTokenError') {
    // JWT 错误
    statusCode = 401;
    message = '无效的认证令牌';
  } else if (err.name === 'TokenExpiredError') {
    // JWT 过期
    statusCode = 401;
    message = '认证令牌已过期，请重新登录';
  } else if (err.isAxiosError) {
    // Axios 错误
    statusCode = err.response?.status || 503;
    message = err.response?.data?.message || '外部服务请求失败';
  }

  // 开发环境返回详细错误堆栈
  const isDevelopment = process.env.NODE_ENV === 'development';
  
  const errorResponse = {
    success: false,
    message,
    timestamp: new Date().toISOString(),
    path: req.originalUrl,
  };

  if (errors.length > 0) {
    errorResponse.errors = errors;
  }

  if (isDevelopment && err.stack) {
    errorResponse.stack = err.stack;
  }

  res.status(statusCode).json(errorResponse);
};

// 404 错误处理
const notFoundHandler = (req, res) => {
  res.status(404).json({
    success: false,
    message: '请求的资源不存在',
    timestamp: new Date().toISOString(),
    path: req.originalUrl,
  });
};

// 自定义错误类
class AppError extends Error {
  constructor(message, statusCode = 500, errors = []) {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors;
    this.isOperational = true;

    Error.captureStackTrace(this, this.constructor);
  }
}

// 验证错误类
class ValidationError extends AppError {
  constructor(message, errors = []) {
    super(message, 400, errors);
    this.name = 'ValidationError';
  }
}

// 认证错误类
class AuthenticationError extends AppError {
  constructor(message = '认证失败') {
    super(message, 401);
    this.name = 'AuthenticationError';
  }
}

// 授权错误类
class AuthorizationError extends AppError {
  constructor(message = '权限不足') {
    super(message, 403);
    this.name = 'AuthorizationError';
  }
}

// 资源不存在错误类
class NotFoundError extends AppError {
  constructor(message = '资源不存在') {
    super(message, 404);
    this.name = 'NotFoundError';
  }
}

// 冲突错误类
class ConflictError extends AppError {
  constructor(message = '资源冲突') {
    super(message, 409);
    this.name = 'ConflictError';
  }
}

module.exports = {
  errorHandler,
  notFoundHandler,
  AppError,
  ValidationError,
  AuthenticationError,
  AuthorizationError,
  NotFoundError,
  ConflictError,
};
