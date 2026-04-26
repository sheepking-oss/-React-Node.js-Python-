const express = require('express');
const { param, query } = require('express-validator');
const router = express.Router();

const heroController = require('../controllers/heroController');
const { validate } = require('../middleware/validator');
const { cacheMiddleware } = require('../config/redis');
const { optionalAuth } = require('../middleware/auth');

// 获取所有英雄列表
router.get('/list',
  cacheMiddleware(86400), // 缓存 24 小时
  heroController.getAllHeroes
);

// 获取英雄详情
router.get('/:heroId',
  optionalAuth,
  [
    param('heroId').notEmpty().withMessage('英雄ID不能为空'),
  ],
  validate,
  cacheMiddleware(3600), // 缓存 1 小时
  heroController.getHeroDetail
);

// 获取英雄统计数据
router.get('/:heroId/stats',
  optionalAuth,
  [
    param('heroId').notEmpty().withMessage('英雄ID不能为空'),
    query('version').optional().isString(),
  ],
  validate,
  cacheMiddleware(1800), // 缓存 30 分钟
  heroController.getHeroStats
);

// 获取英雄胜率趋势
router.get('/:heroId/win-rate-trend',
  optionalAuth,
  [
    param('heroId').notEmpty().withMessage('英雄ID不能为空'),
    query('days').optional().isInt({ min: 1, max: 365 }).toInt(),
  ],
  validate,
  cacheMiddleware(1800),
  heroController.getHeroWinRateTrend
);

// 获取热门英雄排名
router.get('/ranking/list',
  optionalAuth,
  [
    query('sortBy').optional().isIn(['winRate', 'pickRate', 'banRate', 'kda']),
    query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
  ],
  validate,
  cacheMiddleware(1800),
  heroController.getHeroRanking
);

// 获取英雄克制关系
router.get('/:heroId/counters',
  optionalAuth,
  [
    param('heroId').notEmpty().withMessage('英雄ID不能为空'),
  ],
  validate,
  cacheMiddleware(3600),
  heroController.getHeroCounters
);

// 获取英雄最佳搭档
router.get('/:heroId/synergies',
  optionalAuth,
  [
    param('heroId').notEmpty().withMessage('英雄ID不能为空'),
  ],
  validate,
  cacheMiddleware(3600),
  heroController.getHeroSynergies
);

module.exports = router;
