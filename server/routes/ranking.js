const express = require('express');
const { query, body } = require('express-validator');
const router = express.Router();

const rankingController = require('../controllers/rankingController');
const { validate } = require('../middleware/validator');
const { createViewCacheMiddleware, CACHE_NAMESPACES } = require('../config/redis');
const { optionalAuth, authenticateToken, requireAdmin } = require('../middleware/auth');
const { cacheEventManager } = require('../utils/cacheEventManager');

/**
 * 获取玩家排名
 * 使用聚合数据缓存
 * 关联：玩家排名、排行榜汇总
 * 缓存时间：30分钟
 */
router.get('/players',
  optionalAuth,
  [
    query('region').optional().isString(),
    query('sortBy').optional().isIn(['rating', 'winRate', 'kda', 'games']),
    query('limit').optional().isInt({ min: 1, max: 500 }).toInt(),
  ],
  validate,
  createViewCacheMiddleware(CACHE_NAMESPACES.AGGREGATE.RANKING_PLAYERS, 1800),
  rankingController.getPlayerRanking
);

/**
 * 获取英雄排名
 * 使用聚合数据缓存
 * 关联：英雄排名、排行榜汇总
 * 缓存时间：30分钟
 */
router.get('/heroes',
  optionalAuth,
  [
    query('sortBy').optional().isIn(['winRate', 'pickRate', 'banRate', 'kda']),
    query('limit').optional().isInt({ min: 1, max: 200 }).toInt(),
  ],
  validate,
  createViewCacheMiddleware(CACHE_NAMESPACES.AGGREGATE.RANKING_HEROES, 1800),
  rankingController.getHeroRanking
);

/**
 * 获取战队排名
 * 使用聚合数据缓存
 * 关联：战队排名、排行榜汇总
 * 缓存时间：30分钟
 */
router.get('/teams',
  optionalAuth,
  [
    query('region').optional().isString(),
    query('sortBy').optional().isIn(['rating', 'winRate', 'wins']),
    query('limit').optional().isInt({ min: 1, max: 200 }).toInt(),
  ],
  validate,
  createViewCacheMiddleware(CACHE_NAMESPACES.AGGREGATE.RANKING_TEAMS, 1800),
  rankingController.getTeamRanking
);

/**
 * 获取排行榜汇总
 * 使用聚合数据缓存
 * 关联：所有排名类型、首页推荐
 * 缓存时间：1小时
 */
router.get('/summary',
  optionalAuth,
  createViewCacheMiddleware(CACHE_NAMESPACES.AGGREGATE.RANKING_SUMMARY, 3600),
  rankingController.getRankingSummary
);

// ==================== 管理员路由（需要认证）====================

/**
 * 管理员：刷新指定排名缓存
 * 刷新后自动清除：
 * - 指定类型的排名缓存
 * - 排行榜汇总缓存
 */
router.post('/refresh',
  authenticateToken,
  requireAdmin,
  [
    body('type').optional().isIn(['players', 'heroes', 'teams', 'all']),
  ],
  validate,
  rankingController.refreshRankingCache
);

/**
 * 管理员：手动清除排名相关缓存
 */
router.post('/admin/clear-cache',
  authenticateToken,
  requireAdmin,
  async (req, res, next) => {
    try {
      const { type = 'all' } = req.body;
      
      const results = await cacheEventManager.invalidateCache('ranking');
      
      res.json({
        success: true,
        message: '排名缓存已清除',
        data: {
          type,
          clearedCacheCount: results,
          timestamp: new Date().toISOString(),
        },
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * 管理员：获取缓存状态
 */
router.get('/admin/cache-status',
  authenticateToken,
  requireAdmin,
  rankingController.getCacheStatus
);

module.exports = router;
