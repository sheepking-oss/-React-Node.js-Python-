const express = require('express');
const { body, query, param } = require('express-validator');
const router = express.Router();

// 控制器
const playerController = require('../controllers/playerController');

// 中间件
const { 
  validate, 
  playerSearchValidation, 
  playerAccessValidation 
} = require('../middleware/validator');
const { cacheMiddleware } = require('../config/redis');
const { optionalAuth } = require('../middleware/auth');
const { 
  searchSecurity, 
  playerAccessSecurity, 
  secureResponse 
} = require('../middleware/security');

/**
 * 【精准匹配】搜索玩家
 * 支持两种搜索模式：
 * 1. 名称搜索：name + region
 * 2. 唯一ID搜索：playerId（推荐，最精确）
 * 
 * 安全机制：
 * - 输入标准化处理（空格过滤、特殊字符处理）
 * - 防止相似名误关联
 * - 生成审计日志
 * - 搜索安全检查
 */
router.get('/search',
  optionalAuth,
  searchSecurity,
  playerSearchValidation(),
  validate,
  secureResponse,
  playerController.searchPlayer
);

/**
 * 【双重校验】获取玩家详情
 * 必须使用唯一ID访问
 * 可选：提供 verifyName 参数进行二次验证
 * 
 * 安全机制：
 * - 唯一ID格式验证
 * - 安全边界检查（防止IDOR）
 * - 名称二次验证（可选）
 * - 敏感数据过滤
 */
router.get('/:playerId',
  optionalAuth,
  playerAccessSecurity,
  playerAccessValidation(),
  validate,
  secureResponse,
  cacheMiddleware(30),
  playerController.getPlayerDetail
);

/**
 * 获取玩家战绩列表
 * 必须使用唯一ID访问
 * 
 * 安全机制：
 * - 玩家ID格式验证
 * - 分页参数安全限制
 * - 敏感数据过滤
 */
router.get('/:playerId/matches',
  optionalAuth,
  playerAccessSecurity,
  playerAccessValidation(),
  [
    query('page').optional().isInt({ min: 1 }).toInt().withMessage('页码必须是正整数'),
    query('limit').optional().isInt({ min: 1, max: 100 }).toInt().withMessage('每页数量必须在1-100之间'),
  ],
  validate,
  secureResponse,
  cacheMiddleware(60),
  playerController.getPlayerMatches
);

/**
 * 获取玩家英雄池分析
 */
router.get('/:playerId/hero-pool',
  optionalAuth,
  playerAccessSecurity,
  playerAccessValidation(),
  validate,
  secureResponse,
  cacheMiddleware(300),
  playerController.getPlayerHeroPool
);

/**
 * 获取玩家胜率趋势
 */
router.get('/:playerId/win-rate-trend',
  optionalAuth,
  playerAccessSecurity,
  playerAccessValidation(),
  [
    query('days').optional().isInt({ min: 1, max: 365 }).toInt().withMessage('天数必须在1-365之间'),
  ],
  validate,
  secureResponse,
  cacheMiddleware(300),
  playerController.getPlayerWinRateTrend
);

/**
 * 获取玩家分析数据（调用 Python 服务）
 */
router.get('/:playerId/analysis',
  optionalAuth,
  playerAccessSecurity,
  playerAccessValidation(),
  validate,
  secureResponse,
  playerController.getPlayerAnalysis
);

module.exports = router;
