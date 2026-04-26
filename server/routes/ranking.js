const express = require('express');
const { query } = require('express-validator');
const router = express.Router();

const rankingController = require('../controllers/rankingController');
const { validate } = require('../middleware/validator');
const { cacheMiddleware } = require('../config/redis');
const { optionalAuth } = require('../middleware/auth');

// 获取玩家排名
router.get('/players',
  optionalAuth,
  [
    query('region').optional().isString(),
    query('sortBy').optional().isIn(['rating', 'winRate', 'kda', 'games']),
    query('limit').optional().isInt({ min: 1, max: 500 }).toInt(),
  ],
  validate,
  cacheMiddleware(1800), // 缓存 30 分钟
  rankingController.getPlayerRanking
);

// 获取英雄排名
router.get('/heroes',
  optionalAuth,
  [
    query('sortBy').optional().isIn(['winRate', 'pickRate', 'banRate', 'kda']),
    query('limit').optional().isInt({ min: 1, max: 200 }).toInt(),
  ],
  validate,
  cacheMiddleware(1800),
  rankingController.getHeroRanking
);

// 获取战队排名
router.get('/teams',
  optionalAuth,
  [
    query('sortBy').optional().isIn(['rating', 'winRate', 'wins']),
    query('limit').optional().isInt({ min: 1, max: 200 }).toInt(),
  ],
  validate,
  cacheMiddleware(1800),
  rankingController.getTeamRanking
);

// 获取排行榜汇总
router.get('/summary',
  optionalAuth,
  cacheMiddleware(3600),
  rankingController.getRankingSummary
);

module.exports = router;
