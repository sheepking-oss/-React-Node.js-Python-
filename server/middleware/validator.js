const { validationResult, body, query, param } = require('express-validator');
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

/**
 * 游戏ID标准化与验证
 * 用于玩家名称搜索的前置处理
 */
const sanitizeGameId = (value) => {
  if (!value) return value;
  
  let sanitized = value.trim();
  
  // 移除多余空格
  sanitized = sanitized.replace(/\s+/g, ' ');
  
  // 全角转半角
  sanitized = sanitized.replace(/[\uFF01-\uFF5E]/g, (char) => {
    return String.fromCharCode(char.charCodeAt(0) - 0xFEE0);
  });
  
  return sanitized;
};

/**
 * 玩家唯一ID格式验证
 * 支持两种格式：
 * 1. 内部ID格式: player_xxx
 * 2. PUUID格式: 8-4-4-4-12 的 UUID 格式
 */
const isValidPlayerId = (value) => {
  if (!value || typeof value !== 'string') return false;
  
  const trimmed = value.trim();
  if (!trimmed) return false;
  
  // 模式1: 内部ID格式 (player_前缀 + 字母数字)
  const internalIdPattern = /^player_[a-zA-Z0-9_]+$/;
  
  // 模式2: PUUID格式 (UUID v4 风格)
  const puuidPattern = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/;
  
  // 模式3: 简单字母数字ID
  const simpleIdPattern = /^[a-zA-Z0-9_\-]{8,64}$/;
  
  return internalIdPattern.test(trimmed) || 
         puuidPattern.test(trimmed) || 
         simpleIdPattern.test(trimmed);
};

/**
 * 游戏ID字符验证
 * 允许的字符：字母、数字、中文字符、空格、下划线、连字符、@、.
 * 禁止的字符：HTML/JS注入相关字符、SQL注入相关字符
 */
const isValidGameId = (value) => {
  if (!value || typeof value !== 'string') return false;
  
  const trimmed = value.trim();
  if (!trimmed) return false;
  
  // 检查是否包含危险字符
  const dangerChars = /[<>{}[\]\\|^`~;'"=]/;
  if (dangerChars.test(trimmed)) {
    return false;
  }
  
  // 检查长度
  if (trimmed.length < 2 || trimmed.length > 50) {
    return false;
  }
  
  return true;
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
  
  // 游戏ID/玩家名称验证（用于搜索）
  gameId: (field = 'name', location = query) => 
    location(field)
      .notEmpty()
      .withMessage('玩家名称不能为空')
      .trim()
      .customSanitizer(sanitizeGameId)
      .custom(isValidGameId)
      .withMessage('玩家名称包含非法字符或长度无效'),
  
  // 玩家唯一ID验证（用于访问玩家数据）
  playerId: (field = 'playerId', location = param) => 
    location(field)
      .notEmpty()
      .withMessage('玩家ID不能为空')
      .trim()
      .custom(isValidPlayerId)
      .withMessage('无效的玩家ID格式'),
  
  // 地区验证
  region: (location = query) => 
    location('region')
      .optional()
      .isString()
      .trim()
      .isLength({ min: 2, max: 5 })
      .withMessage('地区代码长度无效')
      .matches(/^[a-zA-Z]{2,5}$/)
      .withMessage('地区代码格式无效'),
  
  // 名称二次验证参数（用于双重校验）
  verifyName: (location = query) => 
    location('verifyName')
      .optional()
      .trim()
      .customSanitizer(sanitizeGameId)
      .custom((value) => {
        if (value && !isValidGameId(value)) {
          return false;
        }
        return true;
      })
      .withMessage('验证名称包含非法字符'),
  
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

/**
 * 玩家搜索专用验证规则
 * 支持两种搜索模式：
 * 1. 名称搜索：name + region
 * 2. 唯一ID搜索：playerId
 */
const playerSearchValidation = () => [
  // 至少需要提供名称或唯一ID
  query().custom((value, { req }) => {
    const hasName = req.query.name && req.query.name.trim();
    const hasPlayerId = req.query.playerId && req.query.playerId.trim();
    
    if (!hasName && !hasPlayerId) {
      throw new Error('请提供玩家名称或唯一ID');
    }
    
    return true;
  }),
  
  // 名称验证（如果提供）
  query('name')
    .optional()
    .if((value, { req }) => !req.query.playerId)
    .notEmpty()
    .withMessage('玩家名称不能为空'),
  
  // 唯一ID验证（如果提供）
  query('playerId')
    .optional()
    .trim()
    .custom(isValidPlayerId)
    .withMessage('无效的玩家唯一ID格式'),
  
  // 地区验证
  query('region')
    .optional()
    .isString()
    .trim()
    .isIn(['cn', 'kr', 'na', 'eu', 'tw', 'jp', 'br', 'las', 'lan', 'oce', 'ru', 'tr'])
    .withMessage('不支持的地区'),
];

/**
 * 玩家数据访问验证规则
 * 用于获取玩家详情、战绩等操作
 */
const playerAccessValidation = () => [
  // 玩家ID格式验证
  param('playerId')
    .notEmpty()
    .withMessage('玩家ID不能为空')
    .trim()
    .custom(isValidPlayerId)
    .withMessage('无效的玩家ID格式'),
  
  // 可选的名称二次验证
  query('verifyName')
    .optional()
    .trim()
    .customSanitizer(sanitizeGameId)
    .custom((value) => {
      if (value && value.length > 0 && !isValidGameId(value)) {
        throw new Error('验证名称格式无效');
      }
      return true;
    }),
];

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
  
  // 导出实用函数供其他模块使用
  sanitizeGameId,
  isValidPlayerId,
  isValidGameId,
  
  // 专用验证规则
  playerSearchValidation,
  playerAccessValidation,
};
