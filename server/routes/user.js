const express = require('express');
const { param, body, query } = require('express-validator');
const router = express.Router();

const userController = require('../controllers/userController');
const { validate } = require('../middleware/validator');

// 获取用户个人资料
router.get('/profile',
  userController.getProfile
);

// 更新用户个人资料
router.put('/profile',
  [
    body('username').optional().isLength({ min: 3, max: 20 }).withMessage('用户名需要3-20个字符'),
    body('avatar').optional().isURL().withMessage('头像URL无效'),
    body('bio').optional().isLength({ max: 500 }).withMessage('个人简介最多500个字符'),
  ],
  validate,
  userController.updateProfile
);

// 获取用户收藏列表
router.get('/favorites',
  [
    query('type').optional().isIn(['player', 'team', 'hero']),
  ],
  validate,
  userController.getFavorites
);

// 收藏玩家
router.post('/favorites/player',
  [
    body('playerId').notEmpty().withMessage('玩家ID不能为空'),
  ],
  validate,
  userController.favoritePlayer
);

// 取消收藏玩家
router.delete('/favorites/player/:playerId',
  [
    param('playerId').notEmpty().withMessage('玩家ID不能为空'),
  ],
  validate,
  userController.unfavoritePlayer
);

// 收藏战队
router.post('/favorites/team',
  [
    body('teamId').notEmpty().withMessage('战队ID不能为空'),
  ],
  validate,
  userController.favoriteTeam
);

// 取消收藏战队
router.delete('/favorites/team/:teamId',
  [
    param('teamId').notEmpty().withMessage('战队ID不能为空'),
  ],
  validate,
  userController.unfavoriteTeam
);

// 收藏英雄
router.post('/favorites/hero',
  [
    body('heroId').notEmpty().withMessage('英雄ID不能为空'),
  ],
  validate,
  userController.favoriteHero
);

// 取消收藏英雄
router.delete('/favorites/hero/:heroId',
  [
    param('heroId').notEmpty().withMessage('英雄ID不能为空'),
  ],
  validate,
  userController.unfavoriteHero
);

// 获取用户阅读历史
router.get('/history/news',
  [
    query('page').optional().isInt({ min: 1 }).toInt(),
    query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
  ],
  validate,
  userController.getNewsHistory
);

// 记录新闻阅读
router.post('/history/news',
  [
    body('newsId').notEmpty().withMessage('新闻ID不能为空'),
  ],
  validate,
  userController.recordNewsRead
);

// 获取用户搜索历史
router.get('/history/search',
  [
    query('page').optional().isInt({ min: 1 }).toInt(),
    query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
  ],
  validate,
  userController.getSearchHistory
);

// 记录搜索历史
router.post('/history/search',
  [
    body('query').notEmpty().withMessage('搜索词不能为空'),
  ],
  validate,
  userController.recordSearch
);

// 清空搜索历史
router.delete('/history/search',
  userController.clearSearchHistory
);

// 获取用户偏好设置
router.get('/preferences',
  userController.getPreferences
);

// 更新用户偏好设置
router.put('/preferences',
  [
    body('region').optional().isString(),
    body('favoriteRoles').optional().isArray(),
    body('notificationSettings').optional().isObject(),
  ],
  validate,
  userController.updatePreferences
);

// 获取用户活动日志
router.get('/activity',
  [
    query('page').optional().isInt({ min: 1 }).toInt(),
    query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
  ],
  validate,
  userController.getActivityLog
);

module.exports = router;
