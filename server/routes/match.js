const express = require('express');
const { param, query } = require('express-validator');
const router = express.Router();

const matchController = require('../controllers/matchController');
const { validate } = require('../middleware/validator');
const { cacheMiddleware } = require('../config/redis');
const { optionalAuth } = require('../middleware/auth');

// 获取比赛详情
router.get('/:matchId',
  optionalAuth,
  [
    param('matchId').notEmpty().withMessage('比赛ID不能为空'),
  ],
  validate,
  cacheMiddleware(300), // 缓存 5 分钟
  matchController.getMatchDetail
);

// 获取比赛数据统计
router.get('/:matchId/stats',
  optionalAuth,
  [
    param('matchId').notEmpty().withMessage('比赛ID不能为空'),
  ],
  validate,
  cacheMiddleware(300),
  matchController.getMatchStats
);

// 获取比赛时间线
router.get('/:matchId/timeline',
  optionalAuth,
  [
    param('matchId').notEmpty().withMessage('比赛ID不能为空'),
  ],
  validate,
  cacheMiddleware(300),
  matchController.getMatchTimeline
);

// 获取比赛队伍数据
router.get('/:matchId/teams',
  optionalAuth,
  [
    param('matchId').notEmpty().withMessage('比赛ID不能为空'),
  ],
  validate,
  cacheMiddleware(300),
  matchController.getMatchTeams
);

module.exports = router;
