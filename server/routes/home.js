const express = require('express');
const { body } = require('express-validator');
const router = express.Router();

const homeController = require('../controllers/homeController');
const { validate } = require('../middleware/validator');
const { createViewCacheMiddleware, CACHE_NAMESPACES } = require('../config/redis');
const { optionalAuth, authenticateToken, requireAdmin } = require('../middleware/auth');
const { cacheEventManager } = require('../utils/cacheEventManager');

/**
 * 获取首页推荐数据
 * 使用聚合数据缓存
 * 关联：新闻、赛事、战队、排名
 * 缓存时间：10分钟
 */
router.get('/recommendations',
  optionalAuth,
  createViewCacheMiddleware(CACHE_NAMESPACES.AGGREGATE.HOMEPAGE, 600),
  homeController.getHomepageRecommendations
);

/**
 * 获取首页统计数据
 * 使用聚合数据缓存
 * 缓存时间：30分钟
 */
router.get('/stats',
  optionalAuth,
  homeController.getHomepageStats
);

// ==================== 管理员路由（需要认证）====================

/**
 * 管理员：刷新首页缓存
 * 清除所有首页相关的缓存
 */
router.post('/refresh',
  authenticateToken,
  requireAdmin,
  homeController.refreshHomepageCache
);

/**
 * 管理员：手动清除首页缓存
 */
router.post('/admin/clear-cache',
  authenticateToken,
  requireAdmin,
  async (req, res, next) => {
    try {
      const results = await cacheEventManager.invalidateCache('homepage');
      
      res.json({
        success: true,
        message: '首页缓存已清除',
        data: {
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
  homeController.getCacheStatus
);

module.exports = router;
