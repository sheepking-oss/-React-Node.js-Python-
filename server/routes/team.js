const express = require('express');
const { param, query } = require('express-validator');
const router = express.Router();

const teamController = require('../controllers/teamController');
const { validate } = require('../middleware/validator');
const { cacheMiddleware } = require('../config/redis');
const { optionalAuth } = require('../middleware/auth');

// 获取战队列表
router.get('/list',
  optionalAuth,
  [
    query('region').optional().isString(),
    query('page').optional().isInt({ min: 1 }).toInt(),
    query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
  ],
  validate,
  cacheMiddleware(600),
  teamController.getTeamList
);

// 获取战队详情
router.get('/:teamId',
  optionalAuth,
  [
    param('teamId').notEmpty().withMessage('战队ID不能为空'),
  ],
  validate,
  cacheMiddleware(600),
  teamController.getTeamDetail
);

// 获取战队成员
router.get('/:teamId/members',
  optionalAuth,
  [
    param('teamId').notEmpty().withMessage('战队ID不能为空'),
  ],
  validate,
  cacheMiddleware(1800),
  teamController.getTeamMembers
);

// 获取战队战绩
router.get('/:teamId/matches',
  optionalAuth,
  [
    param('teamId').notEmpty().withMessage('战队ID不能为空'),
    query('page').optional().isInt({ min: 1 }).toInt(),
    query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
  ],
  validate,
  cacheMiddleware(300),
  teamController.getTeamMatches
);

// 获取战队统计
router.get('/:teamId/stats',
  optionalAuth,
  [
    param('teamId').notEmpty().withMessage('战队ID不能为空'),
  ],
  validate,
  cacheMiddleware(1800),
  teamController.getTeamStats
);

// 获取战队排名
router.get('/ranking/list',
  optionalAuth,
  [
    query('region').optional().isString(),
    query('sortBy').optional().isIn(['rating', 'winRate', 'wins']),
  ],
  validate,
  cacheMiddleware(1800),
  teamController.getTeamRanking
);

module.exports = router;
