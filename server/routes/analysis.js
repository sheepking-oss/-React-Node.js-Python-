const express = require('express');
const { param, query, body } = require('express-validator');
const router = express.Router();

const analysisController = require('../controllers/analysisController');
const { validate } = require('../middleware/validator');
const { optionalAuth } = require('../middleware/auth');

// 分析玩家战绩
router.post('/player',
  optionalAuth,
  [
    body('playerId').notEmpty().withMessage('玩家ID不能为空'),
  ],
  validate,
  analysisController.analyzePlayer
);

// 获取推荐英雄
router.post('/recommend-heroes',
  optionalAuth,
  [
    body('playerId').notEmpty().withMessage('玩家ID不能为空'),
    body('opponentTeam').optional().isArray(),
  ],
  validate,
  analysisController.getRecommendedHeroes
);

// 获取阵容分析
router.post('/team-composition',
  optionalAuth,
  [
    body('teamHeroes').isArray().withMessage('我方英雄列表不能为空'),
    body('opponentHeroes').isArray().withMessage('敌方英雄列表不能为空'),
  ],
  validate,
  analysisController.analyzeTeamComposition
);

// 获取版本分析
router.get('/patch/:version',
  optionalAuth,
  [
    param('version').notEmpty().withMessage('版本号不能为空'),
  ],
  validate,
  analysisController.getPatchAnalysis
);

// 获取热门阵容趋势
router.get('/popular-compositions',
  optionalAuth,
  [
    query('days').optional().isInt({ min: 1, max: 90 }).toInt(),
  ],
  validate,
  analysisController.getPopularCompositions
);

// 获取英雄对比分析
router.post('/hero-comparison',
  optionalAuth,
  [
    body('heroIds').isArray({ min: 2, max: 5 }).withMessage('请选择2-5个英雄进行对比'),
  ],
  validate,
  analysisController.compareHeroes
);

// 获取玩家对比分析
router.post('/player-comparison',
  optionalAuth,
  [
    body('playerIds').isArray({ min: 2, max: 3 }).withMessage('请选择2-3个玩家进行对比'),
  ],
  validate,
  analysisController.comparePlayers
);

// 获取实时数据分析
router.get('/realtime/stats',
  optionalAuth,
  analysisController.getRealtimeStats
);

module.exports = router;
