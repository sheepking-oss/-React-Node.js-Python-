const express = require('express');
const { param, query, body } = require('express-validator');
const router = express.Router();

const newsController = require('../controllers/newsController');
const { validate } = require('../middleware/validator');
const { cacheMiddleware, createViewCacheMiddleware, CACHE_NAMESPACES } = require('../config/redis');
const { optionalAuth, authenticateToken, requireAdmin } = require('../middleware/auth');
const { cacheEventManager } = require('../utils/cacheEventManager');

// 新闻分类
const NEWS_CATEGORIES = ['all', 'tournament', 'transfer', 'patch', 'guide', 'interview'];

/**
 * 获取新闻列表
 * 使用页面展示缓存
 * 关联：新闻列表、首页推荐
 */
router.get('/list',
  optionalAuth,
  [
    query('category').optional().isIn(NEWS_CATEGORIES),
    query('page').optional().isInt({ min: 1 }).toInt(),
    query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
    query('sortBy').optional().isIn(['publishTime', 'viewCount', 'likeCount']),
  ],
  validate,
  // 使用新的视图缓存中间件，5分钟缓存
  createViewCacheMiddleware(CACHE_NAMESPACES.VIEW.NEWS_LIST, 300),
  newsController.getNewsList
);

/**
 * 获取新闻详情
 * 使用基础数据缓存
 * 关联：单条新闻数据
 */
router.get('/:newsId',
  optionalAuth,
  [
    param('newsId').notEmpty().withMessage('新闻ID不能为空'),
  ],
  validate,
  newsController.getNewsDetail
);

/**
 * 获取热门新闻
 * 使用页面展示缓存
 * 关联：热门新闻、首页推荐
 */
router.get('/hot/list',
  [
    query('limit').optional().isInt({ min: 1, max: 50 }).toInt(),
  ],
  validate,
  createViewCacheMiddleware(CACHE_NAMESPACES.VIEW.NEWS_HOT, 1800),
  newsController.getHotNews
);

/**
 * 获取推荐新闻
 * 使用页面展示缓存
 * 关联：推荐新闻、首页推荐
 */
router.get('/recommended/list',
  optionalAuth,
  [
    query('limit').optional().isInt({ min: 1, max: 50 }).toInt(),
  ],
  validate,
  createViewCacheMiddleware(CACHE_NAMESPACES.VIEW.NEWS_RECOMMENDED, 1800),
  newsController.getRecommendedNews
);

/**
 * 获取新闻分类
 * 缓存时间较长（24小时）
 */
router.get('/categories/list',
  cacheMiddleware(86400),
  newsController.getNewsCategories
);

// ==================== 管理员路由（需要认证）====================

/**
 * 管理员：创建新闻
 * 创建后自动清除关联缓存：
 * - 新闻列表缓存
 * - 热门新闻缓存
 * - 推荐新闻缓存
 * - 首页推荐缓存
 */
router.post('/',
  authenticateToken,
  requireAdmin,
  [
    body('title').notEmpty().withMessage('标题不能为空'),
    body('content').notEmpty().withMessage('内容不能为空'),
    body('category').isIn(['tournament', 'transfer', 'patch', 'guide', 'interview']).withMessage('无效的分类'),
  ],
  validate,
  newsController.createNews
);

/**
 * 管理员：更新新闻
 * 更新后自动清除关联缓存：
 * - 新闻列表缓存
 * - 热门新闻缓存
 * - 推荐新闻缓存
 * - 首页推荐缓存
 * - 该新闻的基础数据缓存
 */
router.put('/:newsId',
  authenticateToken,
  requireAdmin,
  [
    param('newsId').notEmpty().withMessage('新闻ID不能为空'),
  ],
  validate,
  newsController.updateNews
);

/**
 * 管理员：删除新闻
 * 删除后自动清除关联缓存：
 * - 新闻列表缓存
 * - 热门新闻缓存
 * - 推荐新闻缓存
 * - 首页推荐缓存
 * - 该新闻的基础数据缓存
 */
router.delete('/:newsId',
  authenticateToken,
  requireAdmin,
  [
    param('newsId').notEmpty().withMessage('新闻ID不能为空'),
  ],
  validate,
  newsController.deleteNews
);

/**
 * 管理员：获取缓存状态（调试用）
 */
router.get('/admin/cache-status',
  authenticateToken,
  requireAdmin,
  newsController.getCacheStatus
);

/**
 * 管理员：手动清除新闻相关缓存
 */
router.post('/admin/clear-cache',
  authenticateToken,
  requireAdmin,
  async (req, res, next) => {
    try {
      const { type = 'all', newsId = null } = req.body;
      
      let results;
      if (type === 'single' && newsId) {
        // 清除单条新闻的缓存
        results = await cacheEventManager.invalidateCache('news', newsId);
      } else {
        // 清除所有新闻相关缓存
        results = await cacheEventManager.invalidateCache('news');
      }
      
      res.json({
        success: true,
        message: '新闻缓存已清除',
        data: {
          type,
          newsId,
          clearedCacheCount: results,
          timestamp: new Date().toISOString(),
        },
      });
    } catch (error) {
      next(error);
    }
  }
);

module.exports = router;
