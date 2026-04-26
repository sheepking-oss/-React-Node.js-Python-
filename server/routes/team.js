const express = require('express');
const { param, query, body } = require('express-validator');
const router = express.Router();

const teamController = require('../controllers/teamController');
const { validate } = require('../middleware/validator');
const { createViewCacheMiddleware, CACHE_NAMESPACES } = require('../config/redis');
const { optionalAuth, authenticateToken, requireAdmin } = require('../middleware/auth');
const { cacheEventManager } = require('../utils/cacheEventManager');

/**
 * 获取战队列表
 * 使用页面展示缓存
 * 关联：战队列表、战队排名、赛事列表
 */
router.get('/list',
  optionalAuth,
  [
    query('region').optional().isString(),
    query('page').optional().isInt({ min: 1 }).toInt(),
    query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
    query('sortBy').optional().isIn(['currentRating', 'winRate', 'viewCount']),
  ],
  validate,
  createViewCacheMiddleware(CACHE_NAMESPACES.VIEW.TEAM_LIST, 600),
  teamController.getTeamList
);

/**
 * 获取战队详情
 * 使用基础数据缓存
 */
router.get('/:teamId',
  optionalAuth,
  [
    param('teamId').notEmpty().withMessage('战队ID不能为空'),
  ],
  validate,
  teamController.getTeamDetail
);

/**
 * 获取战队成员
 */
router.get('/:teamId/members',
  optionalAuth,
  [
    param('teamId').notEmpty().withMessage('战队ID不能为空'),
  ],
  validate,
  teamController.getTeamMembers
);

/**
 * 获取战队战绩
 */
router.get('/:teamId/matches',
  optionalAuth,
  [
    param('teamId').notEmpty().withMessage('战队ID不能为空'),
    query('page').optional().isInt({ min: 1 }).toInt(),
    query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
  ],
  validate,
  teamController.getTeamMatches
);

/**
 * 获取战队统计
 */
router.get('/:teamId/stats',
  optionalAuth,
  [
    param('teamId').notEmpty().withMessage('战队ID不能为空'),
  ],
  validate,
  teamController.getTeamStats
);

/**
 * 获取战队排名
 * 使用页面展示缓存
 * 关联：战队排名、排行榜汇总
 */
router.get('/ranking/list',
  optionalAuth,
  [
    query('region').optional().isString(),
    query('sortBy').optional().isIn(['rating', 'winRate', 'wins']),
    query('limit').optional().isInt({ min: 1, max: 200 }).toInt(),
  ],
  validate,
  createViewCacheMiddleware(CACHE_NAMESPACES.AGGREGATE.RANKING_TEAMS, 1800),
  teamController.getTeamRanking
);

// ==================== 管理员路由（需要认证）====================

/**
 * 管理员：创建战队
 * 创建后自动清除关联缓存：
 * - 战队列表缓存
 * - 战队排名缓存
 * - 排行榜汇总缓存
 */
router.post('/',
  authenticateToken,
  requireAdmin,
  [
    body('name').notEmpty().withMessage('战队名称不能为空'),
    body('region').notEmpty().withMessage('地区不能为空'),
  ],
  validate,
  teamController.createTeam
);

/**
 * 管理员：更新战队
 * 更新后自动清除关联缓存：
 * - 战队列表缓存
 * - 该战队的基础数据缓存
 * - 战队排名缓存
 * - 赛事列表缓存
 * - 排行榜汇总缓存
 */
router.put('/:teamId',
  authenticateToken,
  requireAdmin,
  [
    param('teamId').notEmpty().withMessage('战队ID不能为空'),
  ],
  validate,
  teamController.updateTeam
);

/**
 * 管理员：删除战队
 * 删除后自动清除关联缓存：
 * - 战队列表缓存
 * - 该战队的基础数据缓存
 * - 战队排名缓存
 * - 排行榜汇总缓存
 */
router.delete('/:teamId',
  authenticateToken,
  requireAdmin,
  [
    param('teamId').notEmpty().withMessage('战队ID不能为空'),
  ],
  validate,
  teamController.deleteTeam
);

/**
 * 管理员：手动清除战队相关缓存
 */
router.post('/admin/clear-cache',
  authenticateToken,
  requireAdmin,
  async (req, res, next) => {
    try {
      const { type = 'all', teamId = null } = req.body;
      
      let results;
      if (type === 'single' && teamId) {
        results = await cacheEventManager.invalidateCache('team', teamId);
      } else {
        results = await cacheEventManager.invalidateCache('team');
      }
      
      res.json({
        success: true,
        message: '战队缓存已清除',
        data: {
          type,
          teamId,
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
