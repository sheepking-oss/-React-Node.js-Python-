const express = require('express');
const { body, query, param } = require('express-validator');
const router = express.Router();

// 控制器
const playerController = require('../controllers/playerController');

// 中间件
const { validate } = require('../middleware/validator');
const { cacheMiddleware } = require('../config/redis');
const { optionalAuth } = require('../middleware/auth');

// 搜索玩家
router.get('/search',
  optionalAuth,
  [
    query('name').notEmpty().withMessage('玩家名称不能为空'),
    query('region').optional().isString(),
  ],
  validate,
  cacheMiddleware(60), // 缓存 60 秒
  playerController.searchPlayer
);

// 获取玩家详情
router.get('/:playerId',
  optionalAuth,
  [
    param('playerId').notEmpty().withMessage('玩家ID不能为空'),
  ],
  validate,
  cacheMiddleware(30), // 缓存 30 秒
  playerController.getPlayerDetail
);

// 获取玩家战绩列表
router.get('/:playerId/matches',
  optionalAuth,
  [
    param('playerId').notEmpty().withMessage('玩家ID不能为空'),
    query('page').optional().isInt({ min: 1 }).toInt(),
    query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
  ],
  validate,
  cacheMiddleware(60),
  playerController.getPlayerMatches
);

// 获取玩家英雄池分析
router.get('/:playerId/hero-pool',
  optionalAuth,
  [
    param('playerId').notEmpty().withMessage('玩家ID不能为空'),
  ],
  validate,
  cacheMiddleware(300), // 缓存 5 分钟
  playerController.getPlayerHeroPool
);

// 获取玩家胜率趋势
router.get('/:playerId/win-rate-trend',
  optionalAuth,
  [
    param('playerId').notEmpty().withMessage('玩家ID不能为空'),
    query('days').optional().isInt({ min: 1, max: 365 }).toInt(),
  ],
  validate,
  cacheMiddleware(300),
  playerController.getPlayerWinRateTrend
);

// 获取玩家统计数据（需要调用 Python 服务）
router.get('/:playerId/analysis',
  optionalAuth,
  [
    param('playerId').notEmpty().withMessage('玩家ID不能为空'),
  ],
  validate,
  playerController.getPlayerAnalysis
);

module.exports = router;
