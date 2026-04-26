const express = require('express');
const { param, query, body } = require('express-validator');
const router = express.Router();

const newsController = require('../controllers/newsController');
const { validate } = require('../middleware/validator');
const { cacheMiddleware } = require('../config/redis');
const { optionalAuth, authenticateToken, requireAdmin } = require('../middleware/auth');

// 获取新闻列表
router.get('/list',
  optionalAuth,
  [
    query('category').optional().isIn(['all', 'tournament', 'transfer', 'patch', 'guide', 'interview']),
    query('page').optional().isInt({ min: 1 }).toInt(),
    query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
  ],
  validate,
  cacheMiddleware(300),
  newsController.getNewsList
);

// 获取新闻详情
router.get('/:newsId',
  optionalAuth,
  [
    param('newsId').notEmpty().withMessage('新闻ID不能为空'),
  ],
  validate,
  cacheMiddleware(600),
  newsController.getNewsDetail
);

// 获取热门新闻
router.get('/hot/list',
  [
    query('limit').optional().isInt({ min: 1, max: 50 }).toInt(),
  ],
  validate,
  cacheMiddleware(1800),
  newsController.getHotNews
);

// 获取推荐新闻
router.get('/recommended/list',
  optionalAuth,
  [
    query('limit').optional().isInt({ min: 1, max: 50 }).toInt(),
  ],
  validate,
  cacheMiddleware(1800),
  newsController.getRecommendedNews
);

// 获取新闻分类
router.get('/categories/list',
  cacheMiddleware(86400),
  newsController.getNewsCategories
);

// 管理员路由 - 创建新闻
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

// 管理员路由 - 更新新闻
router.put('/:newsId',
  authenticateToken,
  requireAdmin,
  [
    param('newsId').notEmpty().withMessage('新闻ID不能为空'),
  ],
  validate,
  newsController.updateNews
);

// 管理员路由 - 删除新闻
router.delete('/:newsId',
  authenticateToken,
  requireAdmin,
  [
    param('newsId').notEmpty().withMessage('新闻ID不能为空'),
  ],
  validate,
  newsController.deleteNews
);

module.exports = router;
