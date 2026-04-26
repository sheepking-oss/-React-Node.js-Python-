/**
 * 战队控制器
 * 特性：
 * 1. 分层缓存（基础数据 + 页面展示 + 聚合数据）
 * 2. 战队、队员、战绩等数据变更时主动清除关联缓存
 * 3. 支持战队列表、成员、战绩、统计等查询
 */

const { NotFoundError, ValidationError } = require('../middleware/errorHandler');
const {
  CACHE_NAMESPACES,
  dataCache,
  viewCache,
  aggregateCache,
} = require('../config/redis');
const { cacheEventManager } = require('../utils/cacheEventManager');

// 模拟战队数据库
const teamDatabase = new Map();
const teamMembersDatabase = new Map(); // 战队ID -> 成员列表
const teamMatchesDatabase = new Map(); // 战队ID -> 战绩列表
const teamStatsDatabase = new Map(); // 战队ID -> 统计数据

// 初始化测试数据
const initMockTeams = () => {
  const testTeams = [
    {
      id: 'team_t1',
      name: 'T1',
      shortName: 'T1',
      region: 'kr',
      country: '韩国',
      founded: 2003,
      coach: 'kkOma',
      logo: null,
      description: '韩国顶级电竞俱乐部',
      totalWins: 856,
      totalLosses: 342,
      winRate: 71.4,
      currentRating: 3150,
      rank: 2,
      achievements: ['2019全球总决赛冠军', '2021全球总决赛冠军', '2023全球总决赛冠军'],
      tags: ['LCK', 'T1', '三冠王'],
      isFeatured: true,
      viewCount: 256800,
      createdAt: '2020-01-01T00:00:00Z',
      updatedAt: '2024-04-20T00:00:00Z',
    },
    {
      id: 'team_gen',
      name: 'Gen.G',
      shortName: 'GEN',
      region: 'kr',
      country: '韩国',
      founded: 2017,
      coach: 'Score',
      logo: null,
      description: '韩国电竞俱乐部',
      totalWins: 723,
      totalLosses: 312,
      winRate: 69.8,
      currentRating: 3120,
      rank: 3,
      achievements: ['2017全球总决赛冠军', '2022LCK春季赛冠军'],
      tags: ['LCK', 'Gen.G'],
      isFeatured: true,
      viewCount: 198500,
      createdAt: '2020-01-01T00:00:00Z',
      updatedAt: '2024-04-20T00:00:00Z',
    },
    {
      id: 'team_blg',
      name: 'BLG',
      shortName: 'BLG',
      region: 'cn',
      country: '中国',
      founded: 2017,
      coach: 'KenZhu',
      logo: null,
      description: '中国电竞俱乐部',
      totalWins: 568,
      totalLosses: 289,
      winRate: 66.3,
      currentRating: 3080,
      rank: 5,
      achievements: ['2024LPL春季赛冠军'],
      tags: ['LPL', 'BLG'],
      isFeatured: true,
      viewCount: 215600,
      createdAt: '2020-01-01T00:00:00Z',
      updatedAt: '2024-04-20T00:00:00Z',
    },
    {
      id: 'team_jdg',
      name: 'JDG',
      shortName: 'JDG',
      region: 'cn',
      country: '中国',
      founded: 2017,
      coach: 'Homme',
      logo: null,
      description: '中国电竞俱乐部',
      totalWins: 612,
      totalLosses: 245,
      winRate: 71.4,
      currentRating: 3180,
      rank: 1,
      achievements: ['2023LPL春季赛冠军', '2023MSI冠军', '2023全球总决赛亚军'],
      tags: ['LPL', 'JDG'],
      isFeatured: true,
      viewCount: 234500,
      createdAt: '2020-01-01T00:00:00Z',
      updatedAt: '2024-04-20T00:00:00Z',
    },
    {
      id: 'team_g2',
      name: 'G2 Esports',
      shortName: 'G2',
      region: 'eu',
      country: '西班牙',
      founded: 2013,
      coach: 'Dylan Falco',
      logo: null,
      description: '欧洲电竞俱乐部',
      totalWins: 689,
      totalLosses: 298,
      winRate: 69.8,
      currentRating: 2980,
      rank: 7,
      achievements: ['2019MSI冠军', '多届LEC冠军'],
      tags: ['LEC', 'G2'],
      isFeatured: false,
      viewCount: 178200,
      createdAt: '2020-01-01T00:00:00Z',
      updatedAt: '2024-04-20T00:00:00Z',
    },
    {
      id: 'team_fnc',
      name: 'Fnatic',
      shortName: 'FNC',
      region: 'eu',
      country: '英国',
      founded: 2011,
      coach: 'YoungBuck',
      logo: null,
      description: '欧洲电竞俱乐部',
      totalWins: 745,
      totalLosses: 387,
      winRate: 65.8,
      currentRating: 2890,
      rank: 10,
      achievements: ['2018全球总决赛亚军', '多届LEC冠军'],
      tags: ['LEC', 'Fnatic'],
      isFeatured: false,
      viewCount: 156800,
      createdAt: '2020-01-01T00:00:00Z',
      updatedAt: '2024-04-20T00:00:00Z',
    },
  ];
  
  for (const team of testTeams) {
    teamDatabase.set(team.id, team);
  }
  
  // 初始化成员数据
  const mockMembers = [
    {
      teamId: 'team_t1',
      members: [
        { id: 'player_zeus', name: 'Zeus', role: '上单', nationality: '韩国', age: 20, joinDate: '2021-01-01' },
        { id: 'player_oner', name: 'Oner', role: '打野', nationality: '韩国', age: 21, joinDate: '2020-01-01' },
        { id: 'player_faker', name: 'Faker', role: '中单', nationality: '韩国', age: 28, joinDate: '2013-01-01' },
        { id: 'player_gumayusi', name: 'Gumayusi', role: 'ADC', nationality: '韩国', age: 22, joinDate: '2020-01-01' },
        { id: 'player_keria', name: 'Keria', role: '辅助', nationality: '韩国', age: 22, joinDate: '2020-01-01' },
      ],
    },
  ];
  
  for (const item of mockMembers) {
    teamMembersDatabase.set(item.teamId, item.members);
  }
  
  // 初始化统计数据
  for (const team of testTeams) {
    teamStatsDatabase.set(team.id, {
      teamId: team.id,
      totalMatches: team.totalWins + team.totalLosses,
      wins: team.totalWins,
      losses: team.totalLosses,
      winRate: team.winRate,
      avgKills: 12.5,
      avgDeaths: 8.3,
      avgAssists: 24.6,
      avgDuration: 28.5,
      winStreak: 0,
      lossStreak: 0,
      lastMatchDate: '2024-04-20',
    });
  }
  
  console.log(`[战队模块] 已初始化 ${testTeams.length} 个测试战队`);
};

initMockTeams();

/**
 * 获取战队列表
 * 支持地区筛选、分页
 * 使用页面展示缓存
 */
const getTeamList = async (req, res, next) => {
  try {
    const { region, page = 1, limit = 20, sortBy = 'currentRating' } = req.query;
    
    const cacheParams = { region, page, limit, sortBy };
    
    // 尝试从缓存获取
    const cachedData = await viewCache.get(CACHE_NAMESPACES.VIEW.TEAM_LIST, cacheParams);
    if (cachedData) {
      console.log(`[战队列表] 缓存命中: region=${region}`);
      return res.json(cachedData);
    }
    
    // 从数据库获取
    let teams = Array.from(teamDatabase.values());
    
    // 地区筛选
    if (region) {
      teams = teams.filter(t => t.region === region);
    }
    
    // 排序
    teams.sort((a, b) => {
      switch (sortBy) {
        case 'winRate':
          return b.winRate - a.winRate;
        case 'viewCount':
          return b.viewCount - a.viewCount;
        case 'currentRating':
        default:
          return b.currentRating - a.currentRating;
      }
    });
    
    // 分页
    const total = teams.length;
    const startIndex = (page - 1) * limit;
    const paginatedList = teams.slice(startIndex, startIndex + parseInt(limit));
    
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
        region,
        sortBy,
      },
    };
    
    // 写入缓存
    await viewCache.set(CACHE_NAMESPACES.VIEW.TEAM_LIST, cacheParams, result);
    
    res.json(result);
    
  } catch (error) {
    next(error);
  }
};

/**
 * 获取战队详情
 * 使用基础数据缓存
 */
const getTeamDetail = async (req, res, next) => {
  try {
    const { teamId } = req.params;
    
    // 尝试从缓存获取
    let team = await dataCache.get(CACHE_NAMESPACES.DATA.TEAM, teamId);
    
    if (!team) {
      // 从数据库获取
      team = teamDatabase.get(teamId);
      
      if (!team) {
        throw new NotFoundError('战队不存在');
      }
      
      // 写入缓存
      await dataCache.set(CACHE_NAMESPACES.DATA.TEAM, teamId, team);
      console.log(`[战队详情] 数据缓存: ${teamId}`);
    } else {
      console.log(`[战队详情] 缓存命中: ${teamId}`);
    }
    
    res.json({
      success: true,
      data: team,
    });
    
  } catch (error) {
    next(error);
  }
};

/**
 * 获取战队成员
 */
const getTeamMembers = async (req, res, next) => {
  try {
    const { teamId } = req.params;
    
    // 检查战队是否存在
    const team = teamDatabase.get(teamId);
    if (!team) {
      throw new NotFoundError('战队不存在');
    }
    
    // 获取成员数据
    const members = teamMembersDatabase.get(teamId) || [];
    
    res.json({
      success: true,
      data: {
        teamId,
        teamName: team.name,
        members,
        memberCount: members.length,
      },
    });
    
  } catch (error) {
    next(error);
  }
};

/**
 * 获取战队战绩
 */
const getTeamMatches = async (req, res, next) => {
  try {
    const { teamId } = req.params;
    const { page = 1, limit = 20 } = req.query;
    
    // 检查战队是否存在
    const team = teamDatabase.get(teamId);
    if (!team) {
      throw new NotFoundError('战队不存在');
    }
    
    // 获取战绩数据
    let matches = teamMatchesDatabase.get(teamId) || [];
    
    // 如果没有数据，生成模拟数据
    if (matches.length === 0) {
      const opponents = ['T1', 'GEN', 'BLG', 'JDG', 'G2', 'FNC', 'WBG', 'TES'];
      matches = Array.from({ length: 50 }, (_, i) => {
        const isWin = Math.random() > 0.35;
        return {
          id: `tm_${teamId}_${i}`,
          tournament: i % 3 === 0 ? 'LCK' : i % 3 === 1 ? 'MSI' : '全球总决赛',
          opponent: opponents[Math.floor(Math.random() * opponents.length)],
          result: isWin ? '胜利' : '失败',
          isWin,
          score: isWin ? '2-1' : '1-2',
          hero: '英雄A',
          date: `${Math.floor(Math.random() * 30) + 1}天前`,
          duration: `${Math.floor(Math.random() * 20) + 20}:${String(Math.floor(Math.random() * 60)).padStart(2, '0')}`,
        };
      });
    }
    
    // 分页
    const total = matches.length;
    const startIndex = (page - 1) * limit;
    const paginatedMatches = matches.slice(startIndex, startIndex + parseInt(limit));
    
    res.json({
      success: true,
      data: {
        teamId,
        teamName: team.name,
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
 * 获取战队统计
 */
const getTeamStats = async (req, res, next) => {
  try {
    const { teamId } = req.params;
    
    // 检查战队是否存在
    const team = teamDatabase.get(teamId);
    if (!team) {
      throw new NotFoundError('战队不存在');
    }
    
    // 获取统计数据
    const stats = teamStatsDatabase.get(teamId);
    
    if (!stats) {
      // 生成默认统计
      res.json({
        success: true,
        data: {
          teamId,
          teamName: team.name,
          totalMatches: team.totalWins + team.totalLosses,
          wins: team.totalWins,
          losses: team.totalLosses,
          winRate: team.winRate,
          avgKills: 12.5,
          avgDeaths: 8.3,
          avgAssists: 24.6,
          avgDuration: 28.5,
          winStreak: 0,
          lossStreak: 0,
        },
      });
      return;
    }
    
    res.json({
      success: true,
      data: stats,
    });
    
  } catch (error) {
    next(error);
  }
};

/**
 * 获取战队排名
 */
const getTeamRanking = async (req, res, next) => {
  try {
    const { region, sortBy = 'rating', limit = 50 } = req.query;
    
    // 从数据库获取
    let teams = Array.from(teamDatabase.values());
    
    // 地区筛选
    if (region) {
      teams = teams.filter(t => t.region === region);
    }
    
    // 排序
    teams.sort((a, b) => {
      switch (sortBy) {
        case 'winRate':
          return b.winRate - a.winRate;
        case 'wins':
          return b.totalWins - a.totalWins;
        case 'rating':
        default:
          return b.currentRating - a.currentRating;
      }
    });
    
    // 添加排名
    const ranking = teams.slice(0, parseInt(limit)).map((team, index) => ({
      rank: index + 1,
      teamId: team.id,
      teamName: team.name,
      shortName: team.shortName,
      region: team.region,
      currentRating: team.currentRating,
      winRate: team.winRate,
      totalWins: team.totalWins,
      totalLosses: team.totalLosses,
    }));
    
    res.json({
      success: true,
      data: ranking,
      total: ranking.length,
      filters: {
        region,
        sortBy,
        limit: parseInt(limit),
      },
    });
    
  } catch (error) {
    next(error);
  }
};

/**
 * 创建战队（管理员）
 */
const createTeam = async (req, res, next) => {
  try {
    const { name, shortName, region, country, founded, coach, description } = req.body;
    
    if (!name || !name.trim()) {
      throw new ValidationError('战队名称不能为空');
    }
    if (!region) {
      throw new ValidationError('地区不能为空');
    }
    
    // 生成ID
    const teamId = `team_${Date.now().toString(36)}`;
    
    const team = {
      id: teamId,
      name: name.trim(),
      shortName: shortName || name.substring(0, 10),
      region,
      country: country || '未知',
      founded: founded || 2024,
      coach: coach || '待定',
      logo: null,
      description: description || '',
      totalWins: 0,
      totalLosses: 0,
      winRate: 0,
      currentRating: 2000,
      rank: 999,
      achievements: [],
      tags: req.body.tags || [],
      isFeatured: !!req.body.isFeatured,
      viewCount: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    
    // 保存到数据库
    teamDatabase.set(teamId, team);
    
    // 发布缓存事件
    cacheEventManager.emitTeamCreated(teamId, team);
    
    console.log(`[战队创建] 已创建战队: ${teamId}，并触发缓存清理`);
    
    res.status(201).json({
      success: true,
      message: '战队创建成功',
      data: {
        id: teamId,
        name: team.name,
        region: team.region,
      },
      cacheCleared: true,
    });
    
  } catch (error) {
    next(error);
  }
};

/**
 * 更新战队（管理员）
 */
const updateTeam = async (req, res, next) => {
  try {
    const { teamId } = req.params;
    const updateData = req.body;
    
    // 检查战队是否存在
    const existingTeam = teamDatabase.get(teamId);
    if (!existingTeam) {
      throw new NotFoundError('战队不存在');
    }
    
    // 构建更新数据
    const updatedTeam = {
      ...existingTeam,
      ...updateData,
      updatedAt: new Date().toISOString(),
      updatedBy: req.user?.id,
    };
    
    // 保存到数据库
    teamDatabase.set(teamId, updatedTeam);
    
    // 发布缓存事件
    cacheEventManager.emitTeamUpdated(teamId, updatedTeam);
    
    console.log(`[战队更新] 已更新战队: ${teamId}，并触发缓存清理`);
    
    res.json({
      success: true,
      message: '战队更新成功',
      data: {
        id: teamId,
        name: updatedTeam.name,
        updatedAt: updatedTeam.updatedAt,
      },
      cacheCleared: true,
      affectedCaches: [
        '战队基础数据缓存',
        '战队列表缓存',
        '战队排名缓存',
        '赛事列表缓存',
        '排行榜汇总缓存',
      ],
    });
    
  } catch (error) {
    next(error);
  }
};

/**
 * 删除战队（管理员）
 */
const deleteTeam = async (req, res, next) => {
  try {
    const { teamId } = req.params;
    
    // 检查战队是否存在
    if (!teamDatabase.has(teamId)) {
      throw new NotFoundError('战队不存在');
    }
    
    // 获取战队信息
    const team = teamDatabase.get(teamId);
    
    // 从数据库删除
    teamDatabase.delete(teamId);
    teamMembersDatabase.delete(teamId);
    teamMatchesDatabase.delete(teamId);
    teamStatsDatabase.delete(teamId);
    
    // 发布缓存事件
    cacheEventManager.emitTeamDeleted(teamId);
    
    console.log(`[战队删除] 已删除战队: ${teamId} (${team.name})，并触发缓存清理`);
    
    res.json({
      success: true,
      message: '战队删除成功',
      data: {
        id: teamId,
        deletedName: team.name,
      },
      cacheCleared: true,
    });
    
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getTeamList,
  getTeamDetail,
  getTeamMembers,
  getTeamMatches,
  getTeamStats,
  getTeamRanking,
  createTeam,
  updateTeam,
  deleteTeam,
  
  // 导出供测试使用
  _teamDatabase: teamDatabase,
  _teamMembersDatabase: teamMembersDatabase,
  _teamMatchesDatabase: teamMatchesDatabase,
  _teamStatsDatabase: teamStatsDatabase,
};
