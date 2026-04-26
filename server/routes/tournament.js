const express = require('express');
const { param, query, body } = require('express-validator');
const router = express.Router();

const tournamentController = require('../controllers/tournamentController');
const { validate } = require('../middleware/validator');
const { createViewCacheMiddleware, CACHE_NAMESPACES } = require('../config/redis');
const { optionalAuth, authenticateToken, requireAdmin } = require('../middleware/auth');
const { cacheEventManager } = require('../utils/cacheEventManager');

// 赛事状态
const TOURNAMENT_STATUSES = ['upcoming', 'ongoing', 'finished'];
const MATCH_STATUSES = ['upcoming', 'live', 'finished'];

/**
 * 获取赛事列表
 * 使用页面展示缓存
 * 关联：赛事列表、战队排名、首页推荐
 */
router.get('/list',
  optionalAuth,
  [
    query('status').optional().isIn(TOURNAMENT_STATUSES),
    query('region').optional().isString(),
    query('page').optional().isInt({ min: 1 }).toInt(),
    query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
    query('sortBy').optional().isIn(['startDate', 'endDate', 'viewCount']),
  ],
  validate,
  createViewCacheMiddleware(CACHE_NAMESPACES.VIEW.TOURNAMENT_LIST, 300),
  tournamentController.getTournamentList
);

/**
 * 获取赛事详情
 * 使用基础数据缓存
 */
router.get('/:tournamentId',
  optionalAuth,
  [
    param('tournamentId').notEmpty().withMessage('赛事ID不能为空'),
  ],
  validate,
  tournamentController.getTournamentDetail
);

/**
 * 获取赛事赛程
 * 使用页面展示缓存（缓存时间较短：2分钟）
 * 关联：赛事赛程、赛事列表、战队排名
 */
router.get('/:tournamentId/schedule',
  optionalAuth,
  [
    param('tournamentId').notEmpty().withMessage('赛事ID不能为空'),
    query('status').optional().isIn(MATCH_STATUSES),
  ],
  validate,
  createViewCacheMiddleware(CACHE_NAMESPACES.VIEW.TOURNAMENT_SCHEDULE, 120),
  tournamentController.getTournamentSchedule
);

/**
 * 获取赛事积分榜
 * 使用页面展示缓存
 */
router.get('/:tournamentId/standings',
  optionalAuth,
  [
    param('tournamentId').notEmpty().withMessage('赛事ID不能为空'),
  ],
  validate,
  tournamentController.getTournamentStandings
);

/**
 * 获取赛事比赛结果
 */
router.get('/:tournamentId/results',
  optionalAuth,
  [
    param('tournamentId').notEmpty().withMessage('赛事ID不能为空'),
    query('page').optional().isInt({ min: 1 }).toInt(),
  ],
  validate,
  tournamentController.getTournamentResults
);

/**
 * 获取赛事奖金池信息
 * 缓存时间较长（24小时）
 */
router.get('/:tournamentId/prize-pool',
  optionalAuth,
  [
    param('tournamentId').notEmpty().withMessage('赛事ID不能为空'),
  ],
  validate,
  createViewCacheMiddleware('view:tournament:prize', 86400),
  tournamentController.getTournamentPrizePool
);

// ==================== 管理员路由（需要认证）====================

/**
 * 管理员：创建赛事
 * 创建后自动清除关联缓存：
 * - 赛事列表缓存
 * - 赛事赛程缓存
 * - 战队排名缓存
 * - 排行榜汇总缓存
 */
router.post('/',
  authenticateToken,
  requireAdmin,
  [
    body('name').notEmpty().withMessage('赛事名称不能为空'),
    body('region').notEmpty().withMessage('地区不能为空'),
  ],
  validate,
  tournamentController.createTournament
);

/**
 * 管理员：更新赛事
 * 更新后自动清除关联缓存：
 * - 赛事列表缓存
 * - 赛事赛程缓存
 * - 该赛事的基础数据缓存
 * - 战队排名缓存
 * - 排行榜汇总缓存
 */
router.put('/:tournamentId',
  authenticateToken,
  requireAdmin,
  [
    param('tournamentId').notEmpty().withMessage('赛事ID不能为空'),
  ],
  validate,
  tournamentController.updateTournament
);

/**
 * 管理员：删除赛事
 * 删除后自动清除关联缓存：
 * - 赛事列表缓存
 * - 赛事赛程缓存
 * - 该赛事的基础数据缓存
 * - 战队排名缓存
 * - 排行榜汇总缓存
 */
router.delete('/:tournamentId',
  authenticateToken,
  requireAdmin,
  [
    param('tournamentId').notEmpty().withMessage('赛事ID不能为空'),
  ],
  validate,
  tournamentController.deleteTournament
);

/**
 * 管理员：更新赛程数据
 * 更新后自动清除关联缓存：
 * - 赛事赛程缓存
 * - 赛事列表缓存
 * - 玩家排名缓存
 * - 战队排名缓存
 * - 排行榜汇总缓存
 */
router.put('/:tournamentId/schedule',
  authenticateToken,
  requireAdmin,
  [
    param('tournamentId').notEmpty().withMessage('赛事ID不能为空'),
    body('matches').isArray().withMessage('赛程数据必须是数组'),
  ],
  validate,
  tournamentController.updateSchedule
);

/**
 * 管理员：手动清除赛事相关缓存
 */
router.post('/admin/clear-cache',
  authenticateToken,
  requireAdmin,
  async (req, res, next) => {
    try {
      const { type = 'all', tournamentId = null } = req.body;
      
      let results;
      if (type === 'single' && tournamentId) {
        results = await cacheEventManager.invalidateCache('tournament', tournamentId);
      } else {
        results = await cacheEventManager.invalidateCache('tournament');
      }
      
      res.json({
        success: true,
        message: '赛事缓存已清除',
        data: {
          type,
          tournamentId,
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
