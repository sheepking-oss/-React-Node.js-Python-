/**
 * 排名控制器
 * 特性：
 * 1. 使用聚合数据缓存
 * 2. 相关数据变更时主动清除缓存
 * 3. 支持玩家、英雄、战队排名查询
 */

const {
  CACHE_NAMESPACES,
  aggregateCache,
  viewCache,
} = require('../config/redis');

// 导入其他控制器获取数据
const teamController = require('./teamController');

/**
 * 获取玩家排名
 * 使用聚合数据缓存
 */
const getPlayerRanking = async (req, res, next) => {
  try {
    const { region = 'global', sortBy = 'rating', limit = 100 } = req.query;
    
    const cacheParams = { region, sortBy, limit };
    const cacheNamespace = CACHE_NAMESPACES.AGGREGATE.RANKING_PLAYERS;
    
    // 尝试从缓存获取
    const cachedData = await viewCache.get(cacheNamespace, cacheParams);
    if (cachedData) {
      console.log(`[玩家排名] 缓存命中: region=${region}, sortBy=${sortBy}`);
      return res.json(cachedData);
    }
    
    // 生成模拟数据
    const regions = ['cn', 'kr', 'na', 'eu', 'tw', 'jp'];
    const roles = ['上单', '打野', '中单', 'ADC', '辅助'];
    
    const players = Array.from({ length: 50 }, (_, i) => {
      const playerRegion = region === 'global' ? regions[Math.floor(Math.random() * regions.length)] : region;
      const baseRating = 2800 - i * 15;
      
      return {
        rank: i + 1,
        playerId: `player_ranking_${i + 1}`,
        name: `玩家${['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛'][i % 8]}${i + 1}号`,
        region: playerRegion,
        role: roles[Math.floor(Math.random() * roles.length)],
        rating: baseRating + Math.floor(Math.random() * 30),
        winRate: (58 - i * 0.3).toFixed(1),
        totalMatches: 500 + i * 20 + Math.floor(Math.random() * 50),
        tier: i < 3 ? '王者' : i < 10 ? '大师' : i < 30 ? '钻石' : '铂金',
        isPro: i < 15,
      };
    });
    
    // 排序
    let sortedPlayers = players;
    if (sortBy === 'winRate') {
      sortedPlayers = players.sort((a, b) => parseFloat(b.winRate) - parseFloat(a.winRate));
    } else if (sortBy === 'games') {
      sortedPlayers = players.sort((a, b) => b.totalMatches - a.totalMatches);
    }
    
    // 应用排名
    sortedPlayers = sortedPlayers.map((player, index) => ({
      ...player,
      rank: index + 1,
    }));
    
    // 分页
    const resultPlayers = sortedPlayers.slice(0, parseInt(limit));
    
    const result = {
      success: true,
      data: resultPlayers,
      total: sortedPlayers.length,
      filters: {
        region,
        sortBy,
        limit: parseInt(limit),
      },
    };
    
    // 写入缓存
    await viewCache.set(cacheNamespace, cacheParams, result, 1800);
    
    res.json(result);
    
  } catch (error) {
    next(error);
  }
};

/**
 * 获取英雄排名
 * 使用聚合数据缓存
 */
const getHeroRanking = async (req, res, next) => {
  try {
    const { sortBy = 'winRate', limit = 50 } = req.query;
    
    const cacheParams = { sortBy, limit };
    const cacheNamespace = CACHE_NAMESPACES.AGGREGATE.RANKING_HEROES;
    
    // 尝试从缓存获取
    const cachedData = await viewCache.get(cacheNamespace, cacheParams);
    if (cachedData) {
      console.log(`[英雄排名] 缓存命中: sortBy=${sortBy}`);
      return res.json(cachedData);
    }
    
    // 英雄数据
    const heroes = [
      { id: 'hero_1', name: '英雄A', role: '上单', tier: 'T1', pickRate: 28.5, winRate: 52.3, banRate: 15.2, kda: 3.5 },
      { id: 'hero_2', name: '英雄B', role: '打野', tier: 'T1', pickRate: 25.3, winRate: 51.8, banRate: 12.5, kda: 3.2 },
      { id: 'hero_3', name: '英雄C', role: '中单', tier: 'T1', pickRate: 22.1, winRate: 53.5, banRate: 18.3, kda: 3.8 },
      { id: 'hero_4', name: '英雄D', role: 'ADC', tier: 'T2', pickRate: 18.9, winRate: 49.5, banRate: 8.7, kda: 4.2 },
      { id: 'hero_5', name: '英雄E', role: '辅助', tier: 'T2', pickRate: 15.6, winRate: 48.2, banRate: 5.3, kda: 2.8 },
      { id: 'hero_6', name: '英雄F', role: '上单', tier: 'T2', pickRate: 12.4, winRate: 50.8, banRate: 3.2, kda: 3.1 },
      { id: 'hero_7', name: '英雄G', role: '打野', tier: 'T3', pickRate: 8.7, winRate: 46.5, banRate: 1.5, kda: 2.9 },
      { id: 'hero_8', name: '英雄H', role: '中单', tier: 'T3', pickRate: 6.2, winRate: 47.8, banRate: 2.1, kda: 2.7 },
      { id: 'hero_9', name: '英雄I', role: '上单', tier: 'T1', pickRate: 20.1, winRate: 54.2, banRate: 20.5, kda: 3.6 },
      { id: 'hero_10', name: '英雄J', role: 'ADC', tier: 'T2', pickRate: 14.3, winRate: 50.2, banRate: 6.8, kda: 4.0 },
    ];
    
    // 排序
    let sortedHeroes = [...heroes];
    switch (sortBy) {
      case 'pickRate':
        sortedHeroes.sort((a, b) => b.pickRate - a.pickRate);
        break;
      case 'banRate':
        sortedHeroes.sort((a, b) => b.banRate - a.banRate);
        break;
      case 'kda':
        sortedHeroes.sort((a, b) => b.kda - a.kda);
        break;
      case 'winRate':
      default:
        sortedHeroes.sort((a, b) => b.winRate - a.winRate);
        break;
    }
    
    // 应用排名
    sortedHeroes = sortedHeroes.map((hero, index) => ({
      ...hero,
      rank: index + 1,
    }));
    
    // 分页
    const resultHeroes = sortedHeroes.slice(0, parseInt(limit));
    
    const result = {
      success: true,
      data: resultHeroes,
      total: sortedHeroes.length,
      filters: {
        sortBy,
        limit: parseInt(limit),
      },
    };
    
    // 写入缓存
    await viewCache.set(cacheNamespace, cacheParams, result, 3600);
    
    res.json(result);
    
  } catch (error) {
    next(error);
  }
};

/**
 * 获取战队排名
 * 使用聚合数据缓存
 */
const getTeamRanking = async (req, res, next) => {
  try {
    const { sortBy = 'rating', limit = 50 } = req.query;
    
    const cacheParams = { sortBy, limit };
    const cacheNamespace = CACHE_NAMESPACES.AGGREGATE.RANKING_TEAMS;
    
    // 尝试从缓存获取
    const cachedData = await viewCache.get(cacheNamespace, cacheParams);
    if (cachedData) {
      console.log(`[战队排名] 缓存命中: sortBy=${sortBy}`);
      return res.json(cachedData);
    }
    
    // 直接调用战队控制器的排名功能
    const reqMock = { query: { sortBy, limit } };
    const resMock = {
      json: (data) => {
        return data;
      },
    };
    
    // 直接使用战队数据库
    const teamDb = teamController._teamDatabase;
    const teams = Array.from(teamDb.values());
    
    // 排序
    let sortedTeams = [...teams];
    switch (sortBy) {
      case 'winRate':
        sortedTeams.sort((a, b) => b.winRate - a.winRate);
        break;
      case 'wins':
        sortedTeams.sort((a, b) => b.totalWins - a.totalWins);
        break;
      case 'rating':
      default:
        sortedTeams.sort((a, b) => b.currentRating - a.currentRating);
        break;
    }
    
    // 应用排名
    sortedTeams = sortedTeams.map((team, index) => ({
      rank: index + 1,
      teamId: team.id,
      teamName: team.name,
      shortName: team.shortName,
      region: team.region,
      currentRating: team.currentRating,
      winRate: team.winRate,
      totalWins: team.totalWins,
      totalLosses: team.totalLosses,
      isFeatured: team.isFeatured,
    }));
    
    // 分页
    const resultTeams = sortedTeams.slice(0, parseInt(limit));
    
    const result = {
      success: true,
      data: resultTeams,
      total: sortedTeams.length,
      filters: {
        sortBy,
        limit: parseInt(limit),
      },
    };
    
    // 写入缓存
    await viewCache.set(cacheNamespace, cacheParams, result, 1800);
    
    res.json(result);
    
  } catch (error) {
    next(error);
  }
};

/**
 * 获取排行榜汇总
 * 使用聚合数据缓存
 */
const getRankingSummary = async (req, res, next) => {
  try {
    const cacheNamespace = CACHE_NAMESPACES.AGGREGATE.RANKING_SUMMARY;
    
    // 尝试从缓存获取
    const cachedData = await aggregateCache.get(cacheNamespace);
    if (cachedData) {
      console.log('[排行榜汇总] 缓存命中');
      return res.json(cachedData);
    }
    
    // 生成汇总数据
    const summary = {
      players: {
        top5: [
          { rank: 1, name: '选手A', region: 'kr', rating: 3250, tier: '王者' },
          { rank: 2, name: '选手B', region: 'cn', rating: 3220, tier: '王者' },
          { rank: 3, name: '选手C', region: 'kr', rating: 3180, tier: '王者' },
          { rank: 4, name: '选手D', region: 'cn', rating: 3150, tier: '王者' },
          { rank: 5, name: '选手E', region: 'na', rating: 3120, tier: '王者' },
        ],
        totalPlayers: 15420,
        updatedAt: new Date().toISOString(),
      },
      
      teams: {
        top5: [
          { rank: 1, name: 'JDG', region: 'cn', rating: 3180, winRate: 71.4 },
          { rank: 2, name: 'T1', region: 'kr', rating: 3150, winRate: 70.2 },
          { rank: 3, name: 'Gen.G', region: 'kr', rating: 3120, winRate: 68.5 },
          { rank: 4, name: 'BLG', region: 'cn', rating: 3080, winRate: 66.3 },
          { rank: 5, name: 'G2', region: 'eu', rating: 2980, winRate: 62.1 },
        ],
        totalTeams: 48,
        updatedAt: new Date().toISOString(),
      },
      
      heroes: {
        top5: [
          { rank: 1, name: '英雄A', role: '上单', winRate: 54.2, pickRate: 28.5 },
          { rank: 2, name: '英雄I', role: '上单', winRate: 53.8, pickRate: 20.1 },
          { rank: 3, name: '英雄C', role: '中单', winRate: 53.5, pickRate: 22.1 },
          { rank: 4, name: '英雄B', role: '打野', winRate: 51.8, pickRate: 25.3 },
          { rank: 5, name: '英雄F', role: '上单', winRate: 50.8, pickRate: 12.4 },
        ],
        totalHeroes: 165,
        updatedAt: new Date().toISOString(),
      },
      
      meta: {
        currentPatch: '14.8',
        nextUpdate: '2024-04-27T00:00:00Z',
        dataSources: ['Riot API', '第三方数据服务', '比赛数据'],
      },
    };
    
    const result = {
      success: true,
      data: summary,
    };
    
    // 写入缓存
    await aggregateCache.set(cacheNamespace, result, 3600);
    
    res.json(result);
    
  } catch (error) {
    next(error);
  }
};

/**
 * 手动刷新排行榜缓存（管理员）
 */
const refreshRankingCache = async (req, res, next) => {
  try {
    const { type = 'all' } = req.query;
    
    const clearedKeys = [];
    
    switch (type) {
      case 'players':
        await viewCache.delAll(CACHE_NAMESPACES.AGGREGATE.RANKING_PLAYERS);
        clearedKeys.push(CACHE_NAMESPACES.AGGREGATE.RANKING_PLAYERS);
        break;
        
      case 'heroes':
        await viewCache.delAll(CACHE_NAMESPACES.AGGREGATE.RANKING_HEROES);
        clearedKeys.push(CACHE_NAMESPACES.AGGREGATE.RANKING_HEROES);
        break;
        
      case 'teams':
        await viewCache.delAll(CACHE_NAMESPACES.AGGREGATE.RANKING_TEAMS);
        clearedKeys.push(CACHE_NAMESPACES.AGGREGATE.RANKING_TEAMS);
        break;
        
      case 'summary':
        await aggregateCache.del(CACHE_NAMESPACES.AGGREGATE.RANKING_SUMMARY);
        clearedKeys.push(CACHE_NAMESPACES.AGGREGATE.RANKING_SUMMARY);
        break;
        
      case 'all':
      default:
        await viewCache.delAll(CACHE_NAMESPACES.AGGREGATE.RANKING_PLAYERS);
        await viewCache.delAll(CACHE_NAMESPACES.AGGREGATE.RANKING_HEROES);
        await viewCache.delAll(CACHE_NAMESPACES.AGGREGATE.RANKING_TEAMS);
        await aggregateCache.del(CACHE_NAMESPACES.AGGREGATE.RANKING_SUMMARY);
        clearedKeys.push('所有排行榜缓存');
        break;
    }
    
    console.log(`[排行榜缓存] 已手动刷新: type=${type}`);
    
    res.json({
      success: true,
      message: `排行榜缓存已刷新`,
      data: {
        type,
        clearedKeys,
        timestamp: new Date().toISOString(),
      },
    });
    
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getPlayerRanking,
  getHeroRanking,
  getTeamRanking,
  getRankingSummary,
  refreshRankingCache,
};
