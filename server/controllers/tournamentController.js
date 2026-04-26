/**
 * 赛事控制器
 * 特性：
 * 1. 分层缓存（基础数据 + 页面展示 + 聚合数据）
 * 2. 赛程、积分榜等数据变更时主动清除关联缓存
 * 3. 支持赛事列表、赛程、积分榜、奖金池等查询
 */

const { NotFoundError, ValidationError } = require('../middleware/errorHandler');
const {
  CACHE_NAMESPACES,
  dataCache,
  viewCache,
  aggregateCache,
} = require('../config/redis');
const { cacheEventManager } = require('../utils/cacheEventManager');

// 模拟赛事数据库
const tournamentDatabase = new Map();
const scheduleDatabase = new Map(); // 赛事ID -> 赛程列表
const standingsDatabase = new Map(); // 赛事ID -> 积分榜

// 初始化测试数据
const initMockTournaments = () => {
  const testTournaments = [
    {
      id: 'tour_001',
      name: '2024全球总决赛',
      shortName: 'S14',
      region: 'global',
      status: 'ongoing',
      startDate: '2024-09-25',
      endDate: '2024-11-05',
      prizePool: 2250000,
      currency: 'USD',
      totalTeams: 22,
      currentStage: '小组赛',
      format: '小组赛 + 淘汰赛',
      organizer: 'Riot Games',
      location: '上海',
      coverImage: null,
      description: '一年一度的全球最高级别英雄联盟赛事',
      tags: ['全球总决赛', 'S14', '世界赛'],
      viewCount: 1256800,
      isFeatured: true,
      createdAt: '2024-01-01T00:00:00Z',
      updatedAt: '2024-04-20T00:00:00Z',
    },
    {
      id: 'tour_002',
      name: '2024年LCK春季赛',
      shortName: 'LCK春',
      region: 'kr',
      status: 'finished',
      startDate: '2024-01-17',
      endDate: '2024-04-14',
      prizePool: 200000,
      currency: 'KRW',
      totalTeams: 10,
      currentStage: '已结束',
      winner: 'T1',
      format: '常规赛 + 季后赛',
      organizer: 'OGN',
      location: '韩国首尔',
      coverImage: null,
      description: '韩国英雄联盟冠军联赛',
      tags: ['LCK', '春季赛', '韩国'],
      viewCount: 856200,
      isFeatured: false,
      createdAt: '2024-01-01T00:00:00Z',
      updatedAt: '2024-04-14T00:00:00Z',
    },
    {
      id: 'tour_003',
      name: '2024年LPL春季赛',
      shortName: 'LPL春',
      region: 'cn',
      status: 'finished',
      startDate: '2024-01-22',
      endDate: '2024-04-20',
      prizePool: 3000000,
      currency: 'CNY',
      totalTeams: 17,
      currentStage: '已结束',
      winner: 'BLG',
      format: '常规赛 + 季后赛',
      organizer: '腾竞体育',
      location: '中国上海',
      coverImage: null,
      description: '英雄联盟职业联赛',
      tags: ['LPL', '春季赛', '中国'],
      viewCount: 986500,
      isFeatured: true,
      createdAt: '2024-01-01T00:00:00Z',
      updatedAt: '2024-04-20T00:00:00Z',
    },
    {
      id: 'tour_004',
      name: '2024MSI季中冠军赛',
      shortName: 'MSI',
      region: 'global',
      status: 'upcoming',
      startDate: '2024-05-01',
      endDate: '2024-05-19',
      prizePool: 250000,
      currency: 'USD',
      totalTeams: 12,
      currentStage: '即将开始',
      format: '入围赛 + 正赛',
      organizer: 'Riot Games',
      location: '成都',
      coverImage: null,
      description: '各赛区春季赛冠军之间的较量',
      tags: ['MSI', '季中赛', '国际赛'],
      viewCount: 456800,
      isFeatured: true,
      createdAt: '2024-01-01T00:00:00Z',
      updatedAt: '2024-04-20T00:00:00Z',
    },
  ];
  
  for (const tour of testTournaments) {
    tournamentDatabase.set(tour.id, tour);
  }
  
  // 初始化赛程数据
  const mockSchedules = [
    {
      tournamentId: 'tour_001',
      matches: [
        { id: 'match_001', teamA: 'T1', teamB: 'GEN', status: 'finished', result: 'T1 2-1 GEN', date: '2024-10-05', time: '19:00', stage: '小组赛', scoreA: 2, scoreB: 1 },
        { id: 'match_002', teamA: 'BLG', teamB: 'JDG', status: 'finished', result: 'BLG 2-0 JDG', date: '2024-10-05', time: '21:00', stage: '小组赛', scoreA: 2, scoreB: 0 },
        { id: 'match_003', teamA: 'G2', teamB: 'FNC', status: 'live', result: '进行中', date: '2024-10-06', time: '19:00', stage: '小组赛', scoreA: 1, scoreB: 1 },
        { id: 'match_004', teamA: 'WBG', teamB: 'TES', status: 'upcoming', result: '-', date: '2024-10-06', time: '21:00', stage: '小组赛', scoreA: 0, scoreB: 0 },
      ],
    },
  ];
  
  for (const sched of mockSchedules) {
    scheduleDatabase.set(sched.tournamentId, sched.matches);
  }
  
  // 初始化积分榜数据
  const mockStandings = [
    {
      tournamentId: 'tour_001',
      standings: [
        { rank: 1, teamId: 'team_t1', teamName: 'T1', region: 'kr', wins: 5, losses: 1, winRate: 83.3, points: 5 },
        { rank: 2, teamId: 'team_blg', teamName: 'BLG', region: 'cn', wins: 4, losses: 2, winRate: 66.7, points: 4 },
        { rank: 3, teamId: 'team_gen', teamName: 'GEN', region: 'kr', wins: 4, losses: 2, winRate: 66.7, points: 4 },
        { rank: 4, teamId: 'team_jdg', teamName: 'JDG', region: 'cn', wins: 3, losses: 3, winRate: 50, points: 3 },
        { rank: 5, teamId: 'team_g2', teamName: 'G2', region: 'eu', wins: 2, losses: 4, winRate: 33.3, points: 2 },
        { rank: 6, teamId: 'team_fnc', teamName: 'FNC', region: 'eu', wins: 1, losses: 5, winRate: 16.7, points: 1 },
      ],
    },
  ];
  
  for (const standing of mockStandings) {
    standingsDatabase.set(standing.tournamentId, standing.standings);
  }
  
  console.log(`[赛事模块] 已初始化 ${testTournaments.length} 个测试赛事`);
};

initMockTournaments();

// 赛事状态
const TOURNAMENT_STATUSES = ['upcoming', 'ongoing', 'finished'];

/**
 * 获取赛事列表
 * 支持状态筛选、地区筛选、分页
 * 使用页面展示缓存
 */
const getTournamentList = async (req, res, next) => {
  try {
    const { status, region, page = 1, limit = 20, sortBy = 'startDate' } = req.query;
    
    const cacheParams = { status, region, page, limit, sortBy };
    
    // 尝试从缓存获取
    const cachedData = await viewCache.get(CACHE_NAMESPACES.VIEW.TOURNAMENT_LIST, cacheParams);
    if (cachedData) {
      console.log(`[赛事列表] 缓存命中: status=${status}, region=${region}`);
      return res.json(cachedData);
    }
    
    // 从数据库获取
    let tournaments = Array.from(tournamentDatabase.values());
    
    // 状态筛选
    if (status && TOURNAMENT_STATUSES.includes(status)) {
      tournaments = tournaments.filter(t => t.status === status);
    }
    
    // 地区筛选
    if (region) {
      tournaments = tournaments.filter(t => t.region === region || t.region === 'global');
    }
    
    // 排序
    tournaments.sort((a, b) => {
      switch (sortBy) {
        case 'endDate':
          return new Date(b.endDate) - new Date(a.endDate);
        case 'viewCount':
          return b.viewCount - a.viewCount;
        case 'startDate':
        default:
          return new Date(b.startDate) - new Date(a.startDate);
      }
    });
    
    // 分页
    const total = tournaments.length;
    const startIndex = (page - 1) * limit;
    const paginatedList = tournaments.slice(startIndex, startIndex + parseInt(limit));
    
    const result = {
      success: true,
      data: paginatedList,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        totalPages: Math.ceil(total / limit),
      },
      filters: {
        status,
        region,
        sortBy,
      },
    };
    
    // 写入缓存
    await viewCache.set(CACHE_NAMESPACES.VIEW.TOURNAMENT_LIST, cacheParams, result);
    
    res.json(result);
    
  } catch (error) {
    next(error);
  }
};

/**
 * 获取赛事详情
 * 使用基础数据缓存
 */
const getTournamentDetail = async (req, res, next) => {
  try {
    const { tournamentId } = req.params;
    
    // 尝试从缓存获取
    let tournament = await dataCache.get(CACHE_NAMESPACES.DATA.TOURNAMENT, tournamentId);
    
    if (!tournament) {
      // 从数据库获取
      tournament = tournamentDatabase.get(tournamentId);
      
      if (!tournament) {
        throw new NotFoundError('赛事不存在');
      }
      
      // 写入缓存
      await dataCache.set(CACHE_NAMESPACES.DATA.TOURNAMENT, tournamentId, tournament);
      console.log(`[赛事详情] 数据缓存: ${tournamentId}`);
    } else {
      console.log(`[赛事详情] 缓存命中: ${tournamentId}`);
    }
    
    res.json({
      success: true,
      data: tournament,
    });
    
  } catch (error) {
    next(error);
  }
};

/**
 * 获取赛事赛程
 * 使用页面展示缓存（缓存时间较短）
 */
const getTournamentSchedule = async (req, res, next) => {
  try {
    const { tournamentId } = req.params;
    const { status, page = 1, limit = 20 } = req.query;
    
    const cacheParams = { tournamentId, status, page, limit };
    
    // 尝试从缓存获取
    const cachedData = await viewCache.get(CACHE_NAMESPACES.VIEW.TOURNAMENT_SCHEDULE, cacheParams);
    if (cachedData) {
      console.log(`[赛事赛程] 缓存命中: ${tournamentId}`);
      return res.json(cachedData);
    }
    
    // 检查赛事是否存在
    const tournament = tournamentDatabase.get(tournamentId);
    if (!tournament) {
      throw new NotFoundError('赛事不存在');
    }
    
    // 获取赛程数据
    let matches = scheduleDatabase.get(tournamentId) || [];
    
    // 状态筛选
    if (status && ['upcoming', 'live', 'finished'].includes(status)) {
      matches = matches.filter(m => m.status === status);
    }
    
    // 分页
    const total = matches.length;
    const startIndex = (page - 1) * limit;
    const paginatedMatches = matches.slice(startIndex, startIndex + parseInt(limit));
    
    const result = {
      success: true,
      data: {
        tournamentId,
        tournamentName: tournament.name,
        matches: paginatedMatches,
      },
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
    
    // 写入缓存（赛程更新频繁，缓存时间较短）
    await viewCache.set(CACHE_NAMESPACES.VIEW.TOURNAMENT_SCHEDULE, cacheParams, result, 120);
    
    res.json(result);
    
  } catch (error) {
    next(error);
  }
};

/**
 * 获取赛事积分榜
 * 使用页面展示缓存
 */
const getTournamentStandings = async (req, res, next) => {
  try {
    const { tournamentId } = req.params;
    
    // 尝试从缓存获取
    const cachedData = await dataCache.get(`data:standings`, tournamentId);
    if (cachedData) {
      console.log(`[赛事积分榜] 缓存命中: ${tournamentId}`);
      return res.json(cachedData);
    }
    
    // 检查赛事是否存在
    const tournament = tournamentDatabase.get(tournamentId);
    if (!tournament) {
      throw new NotFoundError('赛事不存在');
    }
    
    // 获取积分榜数据
    const standings = standingsDatabase.get(tournamentId) || [];
    
    const result = {
      success: true,
      data: {
        tournamentId,
        tournamentName: tournament.name,
        standings,
      },
    };
    
    // 写入缓存
    await dataCache.set(`data:standings`, tournamentId, result);
    console.log(`[赛事积分榜] 数据缓存: ${tournamentId}`);
    
    res.json(result);
    
  } catch (error) {
    next(error);
  }
};

/**
 * 获取赛事比赛结果
 */
const getTournamentResults = async (req, res, next) => {
  try {
    const { tournamentId } = req.params;
    const { page = 1, limit = 20 } = req.query;
    
    // 检查赛事是否存在
    const tournament = tournamentDatabase.get(tournamentId);
    if (!tournament) {
      throw new NotFoundError('赛事不存在');
    }
    
    // 获取赛程数据，筛选已完成的比赛
    const matches = scheduleDatabase.get(tournamentId) || [];
    const finishedMatches = matches.filter(m => m.status === 'finished');
    
    // 分页
    const total = finishedMatches.length;
    const startIndex = (page - 1) * limit;
    const paginatedMatches = finishedMatches.slice(startIndex, startIndex + parseInt(limit));
    
    res.json({
      success: true,
      data: {
        tournamentId,
        tournamentName: tournament.name,
        matches: paginatedMatches,
      },
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
    
  } catch (error) {
    next(error);
  }
};

/**
 * 获取赛事奖金池信息
 */
const getTournamentPrizePool = async (req, res, next) => {
  try {
    const { tournamentId } = req.params;
    
    // 检查赛事是否存在
    const tournament = tournamentDatabase.get(tournamentId);
    if (!tournament) {
      throw new NotFoundError('赛事不存在');
    }
    
    // 模拟奖金分配
    const prizeDistribution = [
      { rank: 1, prize: tournament.prizePool * 0.4, percentage: '40%' },
      { rank: 2, prize: tournament.prizePool * 0.2, percentage: '20%' },
      { rank: 3, prize: tournament.prizePool * 0.12, percentage: '12%' },
      { rank: 4, prize: tournament.prizePool * 0.08, percentage: '8%' },
      { rank: '5-6', prize: tournament.prizePool * 0.06, percentage: '6%' },
      { rank: '7-8', prize: tournament.prizePool * 0.04, percentage: '4%' },
    ];
    
    res.json({
      success: true,
      data: {
        tournamentId,
        tournamentName: tournament.name,
        totalPrize: tournament.prizePool,
        currency: tournament.currency,
        prizeDistribution,
      },
    });
    
  } catch (error) {
    next(error);
  }
};

/**
 * 创建赛事（管理员）
 * 创建后主动清除关联缓存
 */
const createTournament = async (req, res, next) => {
  try {
    const { name, shortName, region, status, startDate, endDate, prizePool, currency, totalTeams, format, organizer, location } = req.body;
    
    // 验证必填字段
    if (!name || !name.trim()) {
      throw new ValidationError('赛事名称不能为空');
    }
    if (!region) {
      throw new ValidationError('地区不能为空');
    }
    
    // 生成ID
    const tourId = `tour_${Date.now().toString(36)}`;
    
    const tournament = {
      id: tourId,
      name: name.trim(),
      shortName: shortName || name.substring(0, 10),
      region,
      status: status || 'upcoming',
      startDate: startDate || new Date().toISOString().split('T')[0],
      endDate: endDate || null,
      prizePool: prizePool || 0,
      currency: currency || 'USD',
      totalTeams: totalTeams || 0,
      currentStage: '即将开始',
      format: format || '待定',
      organizer: organizer || '待定',
      location: location || '待定',
      coverImage: null,
      description: req.body.description || '',
      tags: req.body.tags || [],
      viewCount: 0,
      isFeatured: !!req.body.isFeatured,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    
    // 保存到数据库
    tournamentDatabase.set(tourId, tournament);
    
    // 发布缓存事件
    cacheEventManager.emitTournamentCreated(tourId, tournament);
    
    console.log(`[赛事创建] 已创建赛事: ${tourId}，并触发缓存清理`);
    
    res.status(201).json({
      success: true,
      message: '赛事创建成功',
      data: {
        id: tourId,
        name: tournament.name,
        region: tournament.region,
        status: tournament.status,
      },
      cacheCleared: true,
    });
    
  } catch (error) {
    next(error);
  }
};

/**
 * 更新赛事（管理员）
 * 更新后主动清除关联缓存
 */
const updateTournament = async (req, res, next) => {
  try {
    const { tournamentId } = req.params;
    const updateData = req.body;
    
    // 检查赛事是否存在
    const existingTournament = tournamentDatabase.get(tournamentId);
    if (!existingTournament) {
      throw new NotFoundError('赛事不存在');
    }
    
    // 验证状态（如果有修改）
    if (updateData.status && !TOURNAMENT_STATUSES.includes(updateData.status)) {
      throw new ValidationError('无效的赛事状态');
    }
    
    // 构建更新数据
    const updatedTournament = {
      ...existingTournament,
      ...updateData,
      updatedAt: new Date().toISOString(),
      updatedBy: req.user?.id,
    };
    
    // 保存到数据库
    tournamentDatabase.set(tournamentId, updatedTournament);
    
    // 发布缓存事件
    cacheEventManager.emitTournamentUpdated(tournamentId, updatedTournament);
    
    console.log(`[赛事更新] 已更新赛事: ${tournamentId}，并触发缓存清理`);
    
    res.json({
      success: true,
      message: '赛事更新成功',
      data: {
        id: tournamentId,
        name: updatedTournament.name,
        status: updatedTournament.status,
        updatedAt: updatedTournament.updatedAt,
      },
      cacheCleared: true,
      affectedCaches: [
        '赛事基础数据缓存',
        '赛事列表缓存',
        '赛事赛程缓存',
        '战队排名缓存',
        '排行榜汇总缓存',
      ],
    });
    
  } catch (error) {
    next(error);
  }
};

/**
 * 删除赛事（管理员）
 * 删除后主动清除关联缓存
 */
const deleteTournament = async (req, res, next) => {
  try {
    const { tournamentId } = req.params;
    
    // 检查赛事是否存在
    if (!tournamentDatabase.has(tournamentId)) {
      throw new NotFoundError('赛事不存在');
    }
    
    // 获取赛事信息
    const tournament = tournamentDatabase.get(tournamentId);
    
    // 从数据库删除
    tournamentDatabase.delete(tournamentId);
    scheduleDatabase.delete(tournamentId);
    standingsDatabase.delete(tournamentId);
    
    // 发布缓存事件
    cacheEventManager.emitTournamentDeleted(tournamentId);
    
    console.log(`[赛事删除] 已删除赛事: ${tournamentId} (${tournament.name})，并触发缓存清理`);
    
    res.json({
      success: true,
      message: '赛事删除成功',
      data: {
        id: tournamentId,
        deletedName: tournament.name,
      },
      cacheCleared: true,
    });
    
  } catch (error) {
    next(error);
  }
};

/**
 * 更新赛程数据（管理员）
 * 更新后主动清除关联缓存
 */
const updateSchedule = async (req, res, next) => {
  try {
    const { tournamentId } = req.params;
    const { matches } = req.body;
    
    // 检查赛事是否存在
    if (!tournamentDatabase.has(tournamentId)) {
      throw new NotFoundError('赛事不存在');
    }
    
    // 保存赛程数据
    scheduleDatabase.set(tournamentId, matches || []);
    
    // 发布缓存事件（使用比赛更新事件，因为赛程变更会影响多个缓存）
    cacheEventManager.emitMatchUpdated('schedule_update', { tournamentId });
    
    console.log(`[赛程更新] 已更新赛事赛程: ${tournamentId}，并触发缓存清理`);
    
    res.json({
      success: true,
      message: '赛程更新成功',
      cacheCleared: true,
    });
    
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getTournamentList,
  getTournamentDetail,
  getTournamentSchedule,
  getTournamentStandings,
  getTournamentResults,
  getTournamentPrizePool,
  createTournament,
  updateTournament,
  deleteTournament,
  updateSchedule,
  
  // 导出供测试使用
  _tournamentDatabase: tournamentDatabase,
  _scheduleDatabase: scheduleDatabase,
  _standingsDatabase: standingsDatabase,
};
