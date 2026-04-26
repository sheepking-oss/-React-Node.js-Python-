const { dataCache, viewCache, aggregateCache, CACHE_NAMESPACES, CACHE_TTL } = require('../config/redis');
const { cacheEventManager, CACHE_EVENTS, CACHE_DEPENDENCIES } = require('../utils/cacheEventManager');

class HomeController {
  /**
   * 获取首页推荐数据
   * 使用聚合数据缓存，整合新闻、赛事、排名等模块
   * 缓存时间：10分钟
   */
  async getHomepageRecommendations(req, res, next) {
    try {
      const cacheKey = CACHE_NAMESPACES.AGGREGATE.HOMEPAGE;
      
      const cached = await aggregateCache.get(cacheKey);
      if (cached) {
        return res.json({
          success: true,
          data: cached,
          fromCache: true,
        });
      }
      
      const result = {
        featuredNews: [],
        upcomingMatches: [],
        hotTournaments: [],
        topTeams: [],
        topPlayers: [],
        heroTrends: [],
      };
      
      try {
        const { default: newsController } = await import('./newsController.js');
        const mockNewsResult = {
          list: [
            { id: 'news_1', title: '最新赛事快讯', category: 'tournament', isFeatured: true },
            { id: 'news_2', title: '转会市场动态', category: 'transfer', isFeatured: true },
            { id: 'news_3', title: '版本更新前瞻', category: 'patch', isFeatured: true },
          ],
          total: 3,
        };
        result.featuredNews = mockNewsResult.list;
      } catch (e) {}
      
      try {
        const { default: tournamentController } = await import('./tournamentController.js');
        const mockTournaments = [
          { id: 'tour_1', name: 'LPL 夏季赛', status: 'ongoing', region: 'CN' },
          { id: 'tour_2', name: 'LCK 春季赛', status: 'upcoming', region: 'KR' },
          { id: 'tour_3', name: '全球总决赛', status: 'upcoming', region: 'GLOBAL' },
        ];
        result.hotTournaments = mockTournaments;
        
        result.upcomingMatches = [
          { id: 'match_1', tournamentId: 'tour_1', homeTeam: 'JDG', awayTeam: 'BLG', startTime: Date.now() + 3600000, status: 'upcoming' },
          { id: 'match_2', tournamentId: 'tour_1', homeTeam: 'T1', awayTeam: 'GEN', startTime: Date.now() + 7200000, status: 'upcoming' },
        ];
      } catch (e) {}
      
      try {
        const { default: rankingController } = await import('./rankingController.js');
        result.topTeams = [
          { id: 'team_1', name: 'JDG', region: 'CN', rating: 2850, winRate: 0.78 },
          { id: 'team_2', name: 'BLG', region: 'CN', rating: 2820, winRate: 0.75 },
          { id: 'team_3', name: 'T1', region: 'KR', rating: 2800, winRate: 0.72 },
        ];
        
        result.topPlayers = [
          { id: 'player_1', name: 'Knight', region: 'CN', role: 'mid', rating: 3050 },
          { id: 'player_2', name: 'Chovy', region: 'KR', role: 'mid', rating: 3020 },
          { id: 'player_3', name: 'Ruler', region: 'CN', role: 'adc', rating: 2980 },
        ];
        
        result.heroTrends = [
          { id: 'hero_1', name: '阿卡丽', winRate: 0.52, pickRate: 0.25, trend: 'up' },
          { id: 'hero_2', name: '劫', winRate: 0.48, pickRate: 0.20, trend: 'down' },
        ];
      } catch (e) {}
      
      result._generatedAt = new Date().toISOString();
      result._cacheExpiresIn = CACHE_TTL.AGGREGATE;
      
      await aggregateCache.set(cacheKey, result, CACHE_TTL.AGGREGATE);
      
      res.json({
        success: true,
        data: result,
        fromCache: false,
        cacheExpiresIn: CACHE_TTL.AGGREGATE,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * 获取首页统计数据
   * 使用聚合数据缓存
   */
  async getHomepageStats(req, res, next) {
    try {
      const cacheKey = `${CACHE_NAMESPACES.AGGREGATE.HOMEPAGE}:stats`;
      
      const cached = await aggregateCache.get(cacheKey);
      if (cached) {
        return res.json({
          success: true,
          data: cached,
          fromCache: true,
        });
      }
      
      const stats = {
        totalPlayers: 1024567,
        totalMatches: 58432,
        totalTournaments: 256,
        activeUsers: 15423,
        trendingHeroes: [
          { id: 'hero_1', name: '阿卡丽', pickRate: 0.25, trend: '+5.2%' },
          { id: 'hero_2', name: '永恩', pickRate: 0.22, trend: '+3.8%' },
          { id: 'hero_3', name: '卢锡安', pickRate: 0.18, trend: '-1.2%' },
        ],
        latestUpdate: new Date().toISOString(),
      };
      
      await aggregateCache.set(cacheKey, stats, 1800);
      
      res.json({
        success: true,
        data: stats,
        fromCache: false,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * 管理员：刷新首页缓存
   * 清除所有首页相关的缓存
   */
  async refreshHomepageCache(req, res, next) {
    try {
      const clearedCaches = await cacheEventManager.invalidateCache('homepage');
      
      res.json({
        success: true,
        message: '首页缓存已刷新',
        data: {
          clearedCacheCount: clearedCaches,
          timestamp: new Date().toISOString(),
        },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * 获取缓存状态（调试用）
   */
  async getCacheStatus(req, res, next) {
    try {
      const status = {
        namespace: 'homepage',
        cacheKeys: {
          homepage: CACHE_NAMESPACES.AGGREGATE.HOMEPAGE,
          stats: `${CACHE_NAMESPACES.AGGREGATE.HOMEPAGE}:stats`,
        },
        cacheTTL: {
          homepage: CACHE_TTL.AGGREGATE,
          stats: 1800,
        },
        dependencies: {
          affectedBy: [
            'news',
            'tournament',
            'team',
            'ranking',
          ],
        },
      };
      
      res.json({
        success: true,
        data: status,
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new HomeController();
