const express = require('express');
const { param, query } = require('express-validator');
const router = express.Router();

const tournamentController = require('../controllers/tournamentController');
const { validate } = require('../middleware/validator');
const { cacheMiddleware } = require('../config/redis');
const { optionalAuth } = require('../middleware/auth');

// 获取赛事列表
router.get('/list',
  optionalAuth,
  [
    query('status').optional().isIn(['upcoming', 'ongoing', 'finished']),
    query('page').optional().isInt({ min: 1 }).toInt(),
    query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
  ],
  validate,
  cacheMiddleware(300),
  tournamentController.getTournamentList
);

// 获取赛事详情
router.get('/:tournamentId',
  optionalAuth,
  [
    param('tournamentId').notEmpty().withMessage('赛事ID不能为空'),
  ],
  validate,
  cacheMiddleware(600),
  tournamentController.getTournamentDetail
);

// 获取赛事赛程
router.get('/:tournamentId/schedule',
  optionalAuth,
  [
    param('tournamentId').notEmpty().withMessage('赛事ID不能为空'),
    query('status').optional().isIn(['upcoming', 'live', 'finished']),
  ],
  validate,
  cacheMiddleware(120), // 缓存 2 分钟（赛程可能频繁更新）
  tournamentController.getTournamentSchedule
);

// 获取赛事积分榜
router.get('/:tournamentId/standings',
  optionalAuth,
  [
    param('tournamentId').notEmpty().withMessage('赛事ID不能为空'),
  ],
  validate,
  cacheMiddleware(300),
  tournamentController.getTournamentStandings
);

// 获取赛事比赛结果
router.get('/:tournamentId/results',
  optionalAuth,
  [
    param('tournamentId').notEmpty().withMessage('赛事ID不能为空'),
    query('page').optional().isInt({ min: 1 }).toInt(),
  ],
  validate,
  cacheMiddleware(300),
  tournamentController.getTournamentResults
);

// 获取赛事奖金信息
router.get('/:tournamentId/prize-pool',
  optionalAuth,
  [
    param('tournamentId').notEmpty().withMessage('赛事ID不能为空'),
  ],
  validate,
  cacheMiddleware(86400), // 缓存 24 小时
  tournamentController.getTournamentPrizePool
);

module.exports = router;
