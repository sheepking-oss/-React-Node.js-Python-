const { validationResult } = require('express-validator');
const { ValidationError } = require('./errorHandler');

// 验证中间件
const validate = (req, res, next) => {
  const errors = validationResult(req);
  
  if (!errors.isEmpty()) {
    const errorMessages = errors.array().map(err => ({
      field: err.param,
      message: err.msg,
      value: err.value,
    }));
    
    return next(new ValidationError('请求参数验证失败', errorMessages));
  }
  
  next();
};

// 常用验证规则
const validationRules = {
  // 邮箱验证
  email: () => 
    body('email')
      .isEmail()
      .withMessage('请输入有效的邮箱地址')
      .normalizeEmail(),
  
  // 密码验证
  password: () => 
    body('password')
      .isLength({ min: 6 })
      .withMessage('密码至少需要6个字符')
      .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
      .withMessage('密码需要包含大小写字母和数字'),
  
  // 用户名验证
  username: () => 
    body('username')
      .isLength({ min: 3, max: 20 })
      .withMessage('用户名需要3-20个字符')
      .matches(/^[a-zA-Z0-9_\u4e00-\u9fa5]+$/)
      .withMessage('用户名只能包含字母、数字、下划线和中文字符'),
  
  // 分页参数验证
  pagination: () => [
    query('page').optional().isInt({ min: 1 }).toInt().withMessage('页码必须是正整数'),
    query('limit').optional().isInt({ min: 1, max: 100 }).toInt().withMessage('每页数量必须在1-100之间'),
  ],
  
  // 日期范围验证
  dateRange: () => [
    query('startDate').optional().isISO8601().withMessage('开始日期格式无效'),
    query('endDate').optional().isISO8601().withMessage('结束日期格式无效'),
  ],
  
  // MongoDB ObjectId 验证
  objectId: (paramName = 'id') => 
    param(paramName)
      .isMongoId()
      .withMessage(`无效的 ${paramName} 格式`),
};

// 错误格式化
const formatValidationError = (error) => {
  return {
    field: error.param,
    message: error.msg,
    location: error.location,
  };
};

module.exports = {
  validate,
  validationRules,
  formatValidationError,
};
