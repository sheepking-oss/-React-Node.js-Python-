/**
 * 缓存事件管理器
 * 实现：
 * 1. 事件发布/订阅机制
 * 2. 关联缓存映射（数据变更 → 影响哪些缓存）
 * 3. 定向缓存刷新
 * 4. 缓存变更审计日志
 */

const EventEmitter = require('events');
const {
  CACHE_NAMESPACES,
  dataCache,
  viewCache,
  aggregateCache,
  deleteByPattern,
} = require('../config/redis');

/**
 * 缓存事件类型
 */
const CACHE_EVENTS = {
  // 基础数据变更事件
  NEWS_CREATED: 'news:created',
  NEWS_UPDATED: 'news:updated',
  NEWS_DELETED: 'news:deleted',
  
  TOURNAMENT_CREATED: 'tournament:created',
  TOURNAMENT_UPDATED: 'tournament:updated',
  TOURNAMENT_DELETED: 'tournament:deleted',
  
  TEAM_CREATED: 'team:created',
  TEAM_UPDATED: 'team:updated',
  TEAM_DELETED: 'team:deleted',
  
  MATCH_CREATED: 'match:created',
  MATCH_UPDATED: 'match:updated',
  MATCH_DELETED: 'match:deleted',
  
  PLAYER_UPDATED: 'player:updated',
  
  HERO_UPDATED: 'hero:updated',
  
  // 通用事件
  CACHE_INVALIDATED: 'cache:invalidated',
  CACHE_REFRESHED: 'cache:refreshed',
};

/**
 * 关联缓存映射
 * 定义：当某个数据变更时，需要清除哪些关联缓存
 * 
 * 结构：
 * {
 *   事件类型: {
 *     data: [...基础数据缓存键],
 *     view: [...页面展示缓存命名空间],
 *     aggregate: [...聚合数据缓存键],
 *   }
 * }
 */
const CACHE_DEPENDENCIES = {
  // 新闻相关事件
  [CACHE_EVENTS.NEWS_CREATED]: {
    data: [],
    view: [
      CACHE_NAMESPACES.VIEW.NEWS_LIST,
      CACHE_NAMESPACES.VIEW.NEWS_HOT,
      CACHE_NAMESPACES.VIEW.NEWS_RECOMMENDED,
    ],
    aggregate: [
      CACHE_NAMESPACES.AGGREGATE.HOME_FEATURED,
      CACHE_NAMESPACES.AGGREGATE.HOME_RECOMMENDED,
      CACHE_NAMESPACES.AGGREGATE.HOMEPAGE,
    ],
  },
  
  [CACHE_EVENTS.NEWS_UPDATED]: {
    data: [CACHE_NAMESPACES.DATA.NEWS],
    view: [
      CACHE_NAMESPACES.VIEW.NEWS_LIST,
      CACHE_NAMESPACES.VIEW.NEWS_HOT,
      CACHE_NAMESPACES.VIEW.NEWS_RECOMMENDED,
    ],
    aggregate: [
      CACHE_NAMESPACES.AGGREGATE.HOME_FEATURED,
      CACHE_NAMESPACES.AGGREGATE.HOME_RECOMMENDED,
      CACHE_NAMESPACES.AGGREGATE.HOMEPAGE,
    ],
  },
  
  [CACHE_EVENTS.NEWS_DELETED]: {
    data: [CACHE_NAMESPACES.DATA.NEWS],
    view: [
      CACHE_NAMESPACES.VIEW.NEWS_LIST,
      CACHE_NAMESPACES.VIEW.NEWS_HOT,
      CACHE_NAMESPACES.VIEW.NEWS_RECOMMENDED,
    ],
    aggregate: [
      CACHE_NAMESPACES.AGGREGATE.HOME_FEATURED,
      CACHE_NAMESPACES.AGGREGATE.HOME_RECOMMENDED,
      CACHE_NAMESPACES.AGGREGATE.HOMEPAGE,
    ],
  },
  
  // 赛事相关事件
  [CACHE_EVENTS.TOURNAMENT_CREATED]: {
    data: [],
    view: [
      CACHE_NAMESPACES.VIEW.TOURNAMENT_LIST,
      CACHE_NAMESPACES.VIEW.TOURNAMENT_SCHEDULE,
    ],
    aggregate: [
      CACHE_NAMESPACES.AGGREGATE.RANKING_TEAMS,
      CACHE_NAMESPACES.AGGREGATE.RANKING_SUMMARY,
      CACHE_NAMESPACES.AGGREGATE.HOMEPAGE,
    ],
  },
  
  [CACHE_EVENTS.TOURNAMENT_UPDATED]: {
    data: [CACHE_NAMESPACES.DATA.TOURNAMENT],
    view: [
      CACHE_NAMESPACES.VIEW.TOURNAMENT_LIST,
      CACHE_NAMESPACES.VIEW.TOURNAMENT_SCHEDULE,
    ],
    aggregate: [
      CACHE_NAMESPACES.AGGREGATE.RANKING_TEAMS,
      CACHE_NAMESPACES.AGGREGATE.RANKING_SUMMARY,
      CACHE_NAMESPACES.AGGREGATE.HOMEPAGE,
    ],
  },
  
  [CACHE_EVENTS.TOURNAMENT_DELETED]: {
    data: [CACHE_NAMESPACES.DATA.TOURNAMENT],
    view: [
      CACHE_NAMESPACES.VIEW.TOURNAMENT_LIST,
      CACHE_NAMESPACES.VIEW.TOURNAMENT_SCHEDULE,
    ],
    aggregate: [
      CACHE_NAMESPACES.AGGREGATE.RANKING_TEAMS,
      CACHE_NAMESPACES.AGGREGATE.RANKING_SUMMARY,
      CACHE_NAMESPACES.AGGREGATE.HOMEPAGE,
    ],
  },
  
  // 战队相关事件
  [CACHE_EVENTS.TEAM_CREATED]: {
    data: [],
    view: [
      CACHE_NAMESPACES.VIEW.TEAM_LIST,
    ],
    aggregate: [
      CACHE_NAMESPACES.AGGREGATE.RANKING_TEAMS,
      CACHE_NAMESPACES.AGGREGATE.RANKING_SUMMARY,
      CACHE_NAMESPACES.AGGREGATE.HOMEPAGE,
    ],
  },
  
  [CACHE_EVENTS.TEAM_UPDATED]: {
    data: [CACHE_NAMESPACES.DATA.TEAM],
    view: [
      CACHE_NAMESPACES.VIEW.TEAM_LIST,
      CACHE_NAMESPACES.VIEW.TOURNAMENT_LIST,
    ],
    aggregate: [
      CACHE_NAMESPACES.AGGREGATE.RANKING_TEAMS,
      CACHE_NAMESPACES.AGGREGATE.RANKING_SUMMARY,
      CACHE_NAMESPACES.AGGREGATE.HOMEPAGE,
    ],
  },
  
  [CACHE_EVENTS.TEAM_DELETED]: {
    data: [CACHE_NAMESPACES.DATA.TEAM],
    view: [
      CACHE_NAMESPACES.VIEW.TEAM_LIST,
    ],
    aggregate: [
      CACHE_NAMESPACES.AGGREGATE.RANKING_TEAMS,
      CACHE_NAMESPACES.AGGREGATE.RANKING_SUMMARY,
      CACHE_NAMESPACES.AGGREGATE.HOMEPAGE,
    ],
  },
  
  // 比赛相关事件
  [CACHE_EVENTS.MATCH_CREATED]: {
    data: [],
    view: [
      CACHE_NAMESPACES.VIEW.MATCH_LIST,
      CACHE_NAMESPACES.VIEW.TOURNAMENT_SCHEDULE,
    ],
    aggregate: [
      CACHE_NAMESPACES.AGGREGATE.HOMEPAGE,
    ],
  },
  
  [CACHE_EVENTS.MATCH_UPDATED]: {
    data: [CACHE_NAMESPACES.DATA.MATCH],
    view: [
      CACHE_NAMESPACES.VIEW.MATCH_LIST,
      CACHE_NAMESPACES.VIEW.TOURNAMENT_SCHEDULE,
      CACHE_NAMESPACES.VIEW.TOURNAMENT_LIST,
    ],
    aggregate: [
      CACHE_NAMESPACES.AGGREGATE.RANKING_PLAYERS,
      CACHE_NAMESPACES.AGGREGATE.RANKING_TEAMS,
      CACHE_NAMESPACES.AGGREGATE.RANKING_SUMMARY,
      CACHE_NAMESPACES.AGGREGATE.HOMEPAGE,
    ],
  },
  
  [CACHE_EVENTS.MATCH_DELETED]: {
    data: [CACHE_NAMESPACES.DATA.MATCH],
    view: [
      CACHE_NAMESPACES.VIEW.MATCH_LIST,
      CACHE_NAMESPACES.VIEW.TOURNAMENT_SCHEDULE,
    ],
    aggregate: [
      CACHE_NAMESPACES.AGGREGATE.HOMEPAGE,
    ],
  },
};

/**
 * 缓存事件管理器
 */
class CacheEventManager extends EventEmitter {
  constructor() {
    super();
    this.auditLog = [];
    this.maxAuditLogs = 1000;
    
    // 注册默认处理器
    this._registerDefaultHandlers();
    
    console.log('[缓存事件管理器] 已初始化');
  }
  
  /**
   * 注册默认事件处理器
   */
  _registerDefaultHandlers() {
    // 监听所有缓存事件，自动清除关联缓存
    for (const eventName of Object.keys(CACHE_DEPENDENCIES)) {
      this.on(eventName, async (data = {}) => {
        await this._handleCacheEvent(eventName, data);
      });
    }
  }
  
  /**
   * 处理缓存事件
   */
  async _handleCacheEvent(eventName, data) {
    const dependencies = CACHE_DEPENDENCIES[eventName];
    if (!dependencies) {
      console.warn(`[缓存事件] 未找到事件依赖配置: ${eventName}`);
      return;
    }
    
    const startTime = Date.now();
    const clearedKeys = {
      data: [],
      view: [],
      aggregate: [],
    };
    
    try {
      // 1. 清除基础数据缓存（如果有特定ID）
      if (data.id && dependencies.data && dependencies.data.length > 0) {
        for (const namespace of dependencies.data) {
          const count = await dataCache.del(namespace, data.id);
          if (count > 0) {
            clearedKeys.data.push(`${namespace}:${data.id}`);
          }
        }
      }
      // 如果没有特定ID，清除该类型的所有基础数据缓存
      else if (!data.id && dependencies.data && dependencies.data.length > 0) {
        for (const namespace of dependencies.data) {
          const pattern = `${namespace}:*`;
          const count = await deleteByPattern(pattern);
          if (count > 0) {
            clearedKeys.data.push(pattern);
          }
        }
      }
      
      // 2. 清除页面展示缓存（所有相关分页/筛选缓存）
      if (dependencies.view && dependencies.view.length > 0) {
        for (const namespace of dependencies.view) {
          const count = await viewCache.delAll(namespace);
          if (count > 0) {
            clearedKeys.view.push(namespace);
          }
        }
      }
      
      // 3. 清除聚合数据缓存
      if (dependencies.aggregate && dependencies.aggregate.length > 0) {
        for (const namespace of dependencies.aggregate) {
          const count = await aggregateCache.del(namespace);
          if (count > 0) {
            clearedKeys.aggregate.push(namespace);
          }
        }
      }
      
      // 记录审计日志
      const duration = Date.now() - startTime;
      this._addAuditLog({
        event: eventName,
        dataId: data.id,
        clearedKeys,
        duration,
        timestamp: new Date().toISOString(),
      });
      
      console.log(`[缓存事件] ${eventName} - 已清除缓存 (耗时: ${duration}ms)`, {
        data: clearedKeys.data.length,
        view: clearedKeys.view.length,
        aggregate: clearedKeys.aggregate.length,
      });
      
      // 发出缓存无效化事件
      this.emit(CACHE_EVENTS.CACHE_INVALIDATED, {
        event: eventName,
        dataId: data.id,
        clearedKeys,
      });
      
    } catch (error) {
      console.error(`[缓存事件] 处理事件失败: ${eventName}`, error);
    }
  }
  
  /**
   * 添加审计日志
   */
  _addAuditLog(log) {
    this.auditLog.push(log);
    if (this.auditLog.length > this.maxAuditLogs) {
      this.auditLog.shift();
    }
  }
  
  /**
   * 发布新闻创建事件
   */
  emitNewsCreated(newsId, newsData = {}) {
    this.emit(CACHE_EVENTS.NEWS_CREATED, {
      id: newsId,
      data: newsData,
      timestamp: new Date().toISOString(),
    });
  }
  
  /**
   * 发布新闻更新事件
   */
  emitNewsUpdated(newsId, newsData = {}) {
    this.emit(CACHE_EVENTS.NEWS_UPDATED, {
      id: newsId,
      data: newsData,
      timestamp: new Date().toISOString(),
    });
  }
  
  /**
   * 发布新闻删除事件
   */
  emitNewsDeleted(newsId) {
    this.emit(CACHE_EVENTS.NEWS_DELETED, {
      id: newsId,
      timestamp: new Date().toISOString(),
    });
  }
  
  /**
   * 发布赛事创建事件
   */
  emitTournamentCreated(tournamentId, data = {}) {
    this.emit(CACHE_EVENTS.TOURNAMENT_CREATED, {
      id: tournamentId,
      data,
      timestamp: new Date().toISOString(),
    });
  }
  
  /**
   * 发布赛事更新事件
   */
  emitTournamentUpdated(tournamentId, data = {}) {
    this.emit(CACHE_EVENTS.TOURNAMENT_UPDATED, {
      id: tournamentId,
      data,
      timestamp: new Date().toISOString(),
    });
  }
  
  /**
   * 发布赛事删除事件
   */
  emitTournamentDeleted(tournamentId) {
    this.emit(CACHE_EVENTS.TOURNAMENT_DELETED, {
      id: tournamentId,
      timestamp: new Date().toISOString(),
    });
  }
  
  /**
   * 发布战队创建事件
   */
  emitTeamCreated(teamId, data = {}) {
    this.emit(CACHE_EVENTS.TEAM_CREATED, {
      id: teamId,
      data,
      timestamp: new Date().toISOString(),
    });
  }
  
  /**
   * 发布战队更新事件
   */
  emitTeamUpdated(teamId, data = {}) {
    this.emit(CACHE_EVENTS.TEAM_UPDATED, {
      id: teamId,
      data,
      timestamp: new Date().toISOString(),
    });
  }
  
  /**
   * 发布战队删除事件
   */
  emitTeamDeleted(teamId) {
    this.emit(CACHE_EVENTS.TEAM_DELETED, {
      id: teamId,
      timestamp: new Date().toISOString(),
    });
  }
  
  /**
   * 发布比赛创建事件
   */
  emitMatchCreated(matchId, data = {}) {
    this.emit(CACHE_EVENTS.MATCH_CREATED, {
      id: matchId,
      data,
      timestamp: new Date().toISOString(),
    });
  }
  
  /**
   * 发布比赛更新事件
   */
  emitMatchUpdated(matchId, data = {}) {
    this.emit(CACHE_EVENTS.MATCH_UPDATED, {
      id: matchId,
      data,
      timestamp: new Date().toISOString(),
    });
  }
  
  /**
   * 发布比赛删除事件
   */
  emitMatchDeleted(matchId) {
    this.emit(CACHE_EVENTS.MATCH_DELETED, {
      id: matchId,
      timestamp: new Date().toISOString(),
    });
  }
  
  /**
   * 手动清除指定类型的缓存
   */
  async invalidateCache(type, idOrNamespace = null) {
    const results = {
      data: 0,
      view: 0,
      aggregate: 0,
    };
    
    switch (type) {
      case 'news':
        if (idOrNamespace) {
          results.data = await dataCache.del(CACHE_NAMESPACES.DATA.NEWS, idOrNamespace);
        }
        results.view += await viewCache.delAll(CACHE_NAMESPACES.VIEW.NEWS_LIST);
        results.view += await viewCache.delAll(CACHE_NAMESPACES.VIEW.NEWS_HOT);
        results.view += await viewCache.delAll(CACHE_NAMESPACES.VIEW.NEWS_RECOMMENDED);
        results.aggregate += await aggregateCache.del(CACHE_NAMESPACES.AGGREGATE.HOME_FEATURED);
        results.aggregate += await aggregateCache.del(CACHE_NAMESPACES.AGGREGATE.HOME_RECOMMENDED);
        results.aggregate += await aggregateCache.del(CACHE_NAMESPACES.AGGREGATE.HOMEPAGE);
        break;
        
      case 'tournament':
        if (idOrNamespace) {
          results.data = await dataCache.del(CACHE_NAMESPACES.DATA.TOURNAMENT, idOrNamespace);
        }
        results.view += await viewCache.delAll(CACHE_NAMESPACES.VIEW.TOURNAMENT_LIST);
        results.view += await viewCache.delAll(CACHE_NAMESPACES.VIEW.TOURNAMENT_SCHEDULE);
        results.aggregate += await aggregateCache.del(CACHE_NAMESPACES.AGGREGATE.RANKING_TEAMS);
        results.aggregate += await aggregateCache.del(CACHE_NAMESPACES.AGGREGATE.RANKING_SUMMARY);
        results.aggregate += await aggregateCache.del(CACHE_NAMESPACES.AGGREGATE.HOMEPAGE);
        break;
        
      case 'team':
        if (idOrNamespace) {
          results.data = await dataCache.del(CACHE_NAMESPACES.DATA.TEAM, idOrNamespace);
        }
        results.view += await viewCache.delAll(CACHE_NAMESPACES.VIEW.TEAM_LIST);
        results.aggregate += await aggregateCache.del(CACHE_NAMESPACES.AGGREGATE.RANKING_TEAMS);
        results.aggregate += await aggregateCache.del(CACHE_NAMESPACES.AGGREGATE.RANKING_SUMMARY);
        results.aggregate += await aggregateCache.del(CACHE_NAMESPACES.AGGREGATE.HOMEPAGE);
        break;
        
      case 'ranking':
        results.aggregate += await aggregateCache.del(CACHE_NAMESPACES.AGGREGATE.RANKING_PLAYERS);
        results.aggregate += await aggregateCache.del(CACHE_NAMESPACES.AGGREGATE.RANKING_HEROES);
        results.aggregate += await aggregateCache.del(CACHE_NAMESPACES.AGGREGATE.RANKING_TEAMS);
        results.aggregate += await aggregateCache.del(CACHE_NAMESPACES.AGGREGATE.RANKING_SUMMARY);
        results.aggregate += await aggregateCache.del(CACHE_NAMESPACES.AGGREGATE.HOMEPAGE);
        break;
        
      case 'home':
      case 'homepage':
        results.aggregate += await aggregateCache.del(CACHE_NAMESPACES.AGGREGATE.HOME_FEATURED);
        results.aggregate += await aggregateCache.del(CACHE_NAMESPACES.AGGREGATE.HOME_RECOMMENDED);
        results.aggregate += await aggregateCache.del(CACHE_NAMESPACES.AGGREGATE.HOMEPAGE);
        break;
        
      case 'all':
        // 清除所有缓存（谨慎使用）
        const allPatterns = ['data:*', 'view:*', 'aggregate:*', 'cache:*'];
        for (const pattern of allPatterns) {
          try {
            const count = await deleteByPattern(pattern);
            if (pattern.startsWith('data:')) results.data += count;
            else if (pattern.startsWith('view:')) results.view += count;
            else results.aggregate += count;
          } catch (e) {
            console.warn(`清除缓存模式失败: ${pattern}`, e);
          }
        }
        break;
    }
    
    console.log(`[手动缓存清除] type=${type}, id=${idOrNamespace}`, results);
    return results;
  }
  
  /**
   * 获取审计日志
   */
  getAuditLogs(limit = 100) {
    return this.auditLog.slice(-limit);
  }
  
  /**
   * 获取缓存依赖配置
   */
  getCacheDependencies() {
    return CACHE_DEPENDENCIES;
  }
}

// 单例实例
const cacheEventManager = new CacheEventManager();

module.exports = {
  // 事件类型
  CACHE_EVENTS,
  
  // 缓存依赖
  CACHE_DEPENDENCIES,
  
  // 管理器实例
  cacheEventManager,
  
  // 类（供测试使用）
  CacheEventManager,
};
