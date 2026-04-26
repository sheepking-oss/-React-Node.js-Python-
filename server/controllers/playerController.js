const axios = require('axios');
const { NotFoundError, ValidationError } = require('../middleware/errorHandler');

// 导入玩家匹配工具类（精准匹配机制）
const {
  normalizeGameId,
  filterAndValidateSearchResults,
  dualVerification,
  securityBoundaryCheck,
  generateSearchAuditLog,
  MATCH_RESULT,
} = require('../utils/playerMatcher');

// 模拟玩家数据库（实际应使用 MongoDB/Redis）
// 结构: id -> playerData
const mockPlayerDatabase = new Map();

// 初始化一些测试数据
const initMockData = () => {
  const testPlayers = [
    {
      id: 'player_001',
      puuid: '7892ab34-cd56-7890-ef12-34567890abcd',
      name: 'TheShy',
      normalizedName: 'theshy',
      normalizedHash: '6b86b273ff34fce19d6b804eff5a3f5747ada4eaa22f1d49c01e52ddb7875b4b',
      region: 'cn',
      level: 456,
      rank: '王者',
      rating: 3200,
      totalMatches: 2856,
      winRate: 56.2,
      totalWins: 1605,
      totalLosses: 1251,
      favoriteRole: '上单',
    },
    {
      id: 'player_002',
      puuid: '1234ab56-cd78-9012-ef34-56789012abcd',
      name: 'theShy',
      normalizedName: 'theshy',
      normalizedHash: '6b86b273ff34fce19d6b804eff5a3f5747ada4eaa22f1d49c01e52ddb7875b4b',
      region: 'kr',
      level: 512,
      rank: '王者',
      rating: 3150,
      totalMatches: 3120,
      winRate: 54.8,
      totalWins: 1710,
      totalLosses: 1410,
      favoriteRole: '上单',
    },
    {
      id: 'player_003',
      puuid: '9876ab54-cd32-1098-ef76-54321098abcd',
      name: 'Theshy123',
      normalizedName: 'theshy123',
      normalizedHash: 'a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0',
      region: 'cn',
      level: 234,
      rank: '钻石',
      rating: 2800,
      totalMatches: 1560,
      winRate: 51.3,
      totalWins: 800,
      totalLosses: 760,
      favoriteRole: '中单',
    },
    {
      id: 'player_004',
      puuid: '4567ab89-cd01-2345-ef67-89012345abcd',
      name: 'theshy_pro',
      normalizedName: 'theshypro',
      normalizedHash: 'b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1',
      region: 'na',
      level: 189,
      rank: '大师',
      rating: 2950,
      totalMatches: 1234,
      winRate: 52.8,
      totalWins: 652,
      totalLosses: 582,
      favoriteRole: 'ADC',
    },
    {
      id: 'player_005',
      puuid: '2345ab67-cd89-0123-ef45-67890123abcd',
      name: 'Uzi',
      normalizedName: 'uzi',
      normalizedHash: 'c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2',
      region: 'cn',
      level: 567,
      rank: '王者',
      rating: 3300,
      totalMatches: 4567,
      winRate: 58.3,
      totalWins: 2662,
      totalLosses: 1905,
      favoriteRole: 'ADC',
    },
    {
      id: 'player_006',
      puuid: '3456ab78-cd90-1234-ef56-78901234abcd',
      name: 'uzi',
      normalizedName: 'uzi',
      normalizedHash: 'c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2',
      region: 'kr',
      level: 234,
      rank: '钻石',
      rating: 2750,
      totalMatches: 890,
      winRate: 49.5,
      totalWins: 441,
      totalLosses: 449,
      favoriteRole: '中单',
    },
  ];
  
  for (const player of testPlayers) {
    mockPlayerDatabase.set(player.id, player);
    mockPlayerDatabase.set(player.puuid, player);
  }
};

// 初始化数据
initMockData();

// 模拟数据生成函数
const generateMockPlayer = (name, region = 'cn') => {
  const ranks = ['青铜', '白银', '黄金', '铂金', '钻石', '大师', '王者'];
  const roles = ['上单', '打野', '中单', 'ADC', '辅助'];
  
  const normalized = normalizeGameId(name);
  
  return {
    id: `player_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    puuid: `${Math.random().toString(36).substr(2, 8)}-${Math.random().toString(36).substr(2, 4)}-${Math.random().toString(36).substr(2, 4)}-${Math.random().toString(36).substr(2, 4)}-${Math.random().toString(36).substr(2, 12)}`,
    name: name || '玩家A',
    normalizedName: normalized.success ? normalized.normalizedLower : name?.toLowerCase(),
    normalizedHash: normalized.success ? normalized.normalizedHash : null,
    region: region,
    level: Math.floor(Math.random() * 400) + 1,
    rank: ranks[Math.floor(Math.random() * ranks.length)],
    rating: Math.floor(Math.random() * 2000) + 1500,
    avatar: null,
    lastOnline: `${Math.floor(Math.random() * 24) + 1}小时前`,
    totalMatches: Math.floor(Math.random() * 3000) + 500,
    winRate: (45 + Math.random() * 15).toFixed(1),
    totalWins: Math.floor(Math.random() * 1500) + 500,
    totalLosses: Math.floor(Math.random() * 1200) + 300,
    currentStreak: Math.random() > 0.5 ? `${Math.floor(Math.random() * 5) + 1}连胜` : `${Math.floor(Math.random() * 3) + 1}连败`,
    favoriteRole: roles[Math.floor(Math.random() * roles.length)],
    kda: (2.0 + Math.random() * 3).toFixed(1),
    avgKills: (3.0 + Math.random() * 4).toFixed(1),
    avgDeaths: (2.5 + Math.random() * 3).toFixed(1),
    avgAssists: (5.0 + Math.random() * 5).toFixed(1),
  };
};

const generateMockMatches = (count = 20) => {
  const heroes = ['英雄A', '英雄B', '英雄C', '英雄D', '英雄E', '英雄F'];
  const gameModes = ['排位赛', '匹配', '大乱斗'];
  
  return Array.from({ length: count }, (_, i) => {
    const isWin = Math.random() > 0.4;
    return {
      id: `match_${Date.now()}_${i}`,
      heroName: heroes[Math.floor(Math.random() * heroes.length)],
      result: isWin ? '胜利' : '失败',
      kda: `${Math.floor(Math.random() * 10)}/${Math.floor(Math.random() * 8)}/${Math.floor(Math.random() * 15)}`,
      gameTime: `${Math.floor(Math.random() * 30) + 15}:${String(Math.floor(Math.random() * 60)).padStart(2, '0')}`,
      gameMode: gameModes[Math.floor(Math.random() * gameModes.length)],
      date: i < 3 ? `${i + 1}小时前` : i < 10 ? `${i - 2}天前` : `${i - 9}周前`,
      isWin: isWin,
    };
  });
};

const generateMockHeroPool = () => {
  const heroes = ['英雄A', '英雄B', '英雄C', '英雄D', '英雄E', '其他'];
  
  return heroes.map((hero, index) => ({
    name: hero,
    games: index === 5 ? Math.floor(Math.random() * 50) : Math.floor(Math.random() * 150) + 30,
    winRate: (45 + Math.random() * 15).toFixed(1),
    kda: (2.0 + Math.random() * 2).toFixed(1),
  }));
};

const generateMockWinRateTrend = (days = 30) => {
  const trend = [];
  const now = new Date();
  
  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);
    trend.push({
      date: `${date.getMonth() + 1}/${date.getDate()}`,
      winRate: (45 + Math.random() * 15).toFixed(1),
      games: Math.floor(Math.random() * 10) + 1,
    });
  }
  
  return trend;
};

/**
 * 【精准匹配】搜索玩家
 * 实现：
 * 1. 输入标准化处理
 * 2. 禁止相似名误关联
 * 3. 结合地区做双重过滤
 * 4. 生成审计日志
 */
const searchPlayer = async (req, res, next) => {
  try {
    const { name, region = 'cn', playerId: searchPlayerId } = req.query;
    
    // 构建请求信息用于审计
    const requestInfo = {
      ip: req.ip || req.connection?.remoteAddress,
      userAgent: req.get('User-Agent'),
      userId: req.user?.id,
      query: name || searchPlayerId,
      region,
    };

    // 检查是否使用唯一ID搜索
    if (searchPlayerId) {
      // 使用唯一ID搜索 - 最精确的方式
      const player = mockPlayerDatabase.get(searchPlayerId);
      
      if (!player) {
        const auditLog = generateSearchAuditLog(requestInfo, {
          matchType: 'NO_MATCH',
          finalMatches: [],
          hasRisk: false,
        });
        console.log('[搜索审计]', JSON.stringify(auditLog));
        
        return res.json({
          success: true,
          data: [],
          total: 0,
          matchType: 'NO_MATCH',
          message: '未找到匹配的玩家',
          searchMethod: 'ID',
        });
      }
      
      // 检查地区是否匹配
      if (player.region.toLowerCase() !== region.toLowerCase()) {
        const auditLog = generateSearchAuditLog(requestInfo, {
          matchType: 'REGION_MISMATCH',
          finalMatches: [],
          hasRisk: false,
        });
        console.log('[搜索审计]', JSON.stringify(auditLog));
        
        return res.json({
          success: true,
          data: [],
          total: 0,
          matchType: 'REGION_MISMATCH',
          message: `该玩家属于 ${player.region.toUpperCase()} 地区，请切换地区后重试`,
          searchMethod: 'ID',
          suggestedRegion: player.region,
        });
      }
      
      const auditLog = generateSearchAuditLog(requestInfo, {
        matchType: 'EXACT',
        finalMatches: [player],
        hasRisk: false,
      });
      console.log('[搜索审计]', JSON.stringify(auditLog));
      
      return res.json({
        success: true,
        data: [player],
        total: 1,
        matchType: 'EXACT',
        message: '通过唯一ID找到精确匹配',
        searchMethod: 'ID',
      });
    }

    // 使用名称搜索
    if (!name || name.trim() === '') {
      return res.status(400).json({
        success: false,
        message: '请输入玩家名称或唯一ID',
      });
    }

    // 1. 输入标准化处理
    const normalized = normalizeGameId(name);
    
    if (!normalized.success) {
      return res.status(400).json({
        success: false,
        message: normalized.error,
        originalInput: name,
      });
    }

    // 2. 从数据库查找候选玩家
    // 实际开发中，这里应该使用数据库查询
    // 模拟：从 mock 数据库中查找
    const candidates = [];
    
    for (const player of mockPlayerDatabase.values()) {
      // 避免重复添加（同一玩家可能通过 id 和 puuid 存储两次）
      if (candidates.find(p => p.id === player.id)) {
        continue;
      }
      
      // 检查地区匹配
      if (player.region.toLowerCase() !== region.toLowerCase()) {
        continue;
      }
      
      candidates.push(player);
    }

    // 3. 使用精准匹配过滤器
    const searchResult = filterAndValidateSearchResults(
      candidates,
      name,
      normalized
    );

    // 4. 生成审计日志
    const auditLog = generateSearchAuditLog(requestInfo, searchResult);
    console.log('[搜索审计]', JSON.stringify(auditLog));

    // 5. 根据匹配类型返回结果
    switch (searchResult.matchType) {
      case 'EXACT':
        // 完全匹配 - 直接返回
        return res.json({
          success: true,
          data: searchResult.finalMatches,
          total: searchResult.finalMatches.length,
          matchType: 'EXACT',
          message: searchResult.message,
          searchMethod: 'NAME',
          normalizedInput: normalized.normalized,
          hasRisk: searchResult.hasRisk,
        });
        
      case 'POTENTIAL':
        // 潜在匹配（大小写不同）- 返回但标记
        return res.json({
          success: true,
          data: searchResult.finalMatches,
          total: searchResult.finalMatches.length,
          matchType: 'POTENTIAL',
          message: searchResult.message,
          searchMethod: 'NAME',
          normalizedInput: normalized.normalized,
          originalInput: name,
          warning: searchResult.warning,
          hasRisk: searchResult.hasRisk,
        });
        
      case 'SUSPICIOUS':
        // 可疑匹配（高度相似但不同）- 禁止自动关联，返回警告
        return res.json({
          success: true,
          data: [], // 不返回可疑匹配
          total: 0,
          matchType: 'SUSPICIOUS',
          message: searchResult.message,
          searchMethod: 'NAME',
          warning: searchResult.warning,
          hasRisk: searchResult.hasRisk,
          suggestion: '请使用更精确的搜索词，或使用玩家唯一ID进行搜索',
          // 仅供参考的相似结果（不用于自动选择）
          similarMatches: searchResult.suspiciousMatches.map(m => ({
            name: m.name,
            region: m.region,
            rank: m.rank,
            similarity: m.matchAnalysis.similarity,
            warning: '⚠️ 此结果仅供参考，存在误关联风险',
          })),
        });
        
      case 'NO_MATCH':
      default:
        // 没有匹配
        return res.json({
          success: true,
          data: [],
          total: 0,
          matchType: 'NO_MATCH',
          message: searchResult.message,
          searchMethod: 'NAME',
          normalizedInput: normalized.normalized,
          suggestion: '请检查拼写是否正确，或尝试使用玩家唯一ID',
        });
    }
    
  } catch (error) {
    next(error);
  }
};

/**
 * 【双重校验】获取玩家详情
 * 实现：
 * 1. 唯一ID校验
 * 2. 名称二次验证（可选）
 * 3. 安全边界检查（防止IDOR）
 * 4. 审计日志
 */
const getPlayerDetail = async (req, res, next) => {
  try {
    const { playerId } = req.params;
    const { verifyName } = req.query; // 可选：名称二次验证
    
    // 1. 从数据库获取玩家数据
    let player = mockPlayerDatabase.get(playerId);
    
    // 如果通过ID找不到，尝试通过puuid查找
    if (!player) {
      for (const p of mockPlayerDatabase.values()) {
        if (p.puuid === playerId) {
          player = p;
          break;
        }
      }
    }
    
    if (!player) {
      throw new NotFoundError('玩家不存在或ID无效');
    }

    // 2. 安全边界检查（防止越权访问）
    const securityCheck = securityBoundaryCheck(
      playerId,
      req.user?.id, // 认证用户ID（如果有）
      player
    );
    
    if (!securityCheck.isAllowed) {
      throw new ValidationError(securityCheck.error);
    }

    // 3. 名称二次验证（如果提供了）
    if (verifyName) {
      const verification = dualVerification(
        playerId,
        verifyName,
        player
      );
      
      if (!verification.isVerified) {
        return res.status(400).json({
          success: false,
          message: verification.error || '二次验证失败',
          verification,
        });
      }
      
      if (verification.warning) {
        console.log('[二次验证警告]', verification.warning);
      }
    }

    // 4. 根据访问级别过滤敏感字段
    let responsePlayer = { ...player };
    
    // 移除敏感字段
    delete responsePlayer.normalizedHash;
    delete responsePlayer.normalizedName;
    
    if (securityCheck.accessLevel === 'PUBLIC') {
      // 公开访问：移除更多敏感信息
      // 保留的字段：基本信息、段位、胜率等公开数据
      // 移除的字段：不适用，但保留结构以便后续扩展
    }

    // 5. 返回结果
    res.json({
      success: true,
      data: responsePlayer,
      accessLevel: securityCheck.accessLevel,
      verification: verifyName ? {
        performed: true,
        result: 'passed',
        warning: securityCheck.isSelf ? null : '⚠️ 访问他人数据，请确认合规',
      } : undefined,
    });
    
  } catch (error) {
    next(error);
  }
};

// 获取玩家战绩列表
const getPlayerMatches = async (req, res, next) => {
  try {
    const { playerId } = req.params;
    const { page = 1, limit = 20 } = req.query;
    
    // 验证玩家是否存在
    const player = mockPlayerDatabase.get(playerId);
    
    if (!player) {
      // 尝试通过puuid查找
      for (const p of mockPlayerDatabase.values()) {
        if (p.puuid === playerId) {
          // 玩家存在，继续
          break;
        }
      }
      // 不抛出404，而是返回空数据（保护隐私）
      // 实际开发中应根据业务需求决定
    }
    
    // 模拟数据
    const matches = generateMockMatches(limit);
    
    res.json({
      success: true,
      data: matches,
      pagination: {
        page: page,
        limit: limit,
        total: 100,
        totalPages: Math.ceil(100 / limit),
      },
    });
    
  } catch (error) {
    next(error);
  }
};

// 获取玩家英雄池分析
const getPlayerHeroPool = async (req, res, next) => {
  try {
    const { playerId } = req.params;
    
    // 验证玩家存在（同上）
    
    // 模拟数据
    const heroPool = generateMockHeroPool();
    
    res.json({
      success: true,
      data: heroPool,
    });
    
  } catch (error) {
    next(error);
  }
};

// 获取玩家胜率趋势
const getPlayerWinRateTrend = async (req, res, next) => {
  try {
    const { playerId } = req.params;
    const { days = 30 } = req.query;
    
    // 模拟数据
    const trend = generateMockWinRateTrend(days);
    
    res.json({
      success: true,
      data: trend,
      period: `${days}天`,
    });
    
  } catch (error) {
    next(error);
  }
};

// 获取玩家分析数据（调用 Python 服务）
const getPlayerAnalysis = async (req, res, next) => {
  try {
    const { playerId } = req.params;
    
    // 验证玩家存在
    const player = mockPlayerDatabase.get(playerId);
    
    if (!player) {
      throw new NotFoundError('玩家不存在');
    }
    
    // 模拟数据
    const analysis = {
      playerId,
      playerName: player.name,
      overallPerformance: player.winRate >= 55 ? '优秀' : player.winRate >= 50 ? '良好' : '需要提升',
      strengths: ['团战能力强', '英雄池深', '大局观好'],
      weaknesses: ['前期节奏有时较慢', '对线期偶尔失误'],
      recommendedHeroes: ['英雄A', '英雄B', '英雄C'],
      improvementAreas: [
        {
          area: '前期节奏',
          currentScore: 75,
          targetScore: 85,
          suggestions: [
            '增加入侵对方野区的频率',
            '与打野选手加强联动',
          ],
        },
        {
          area: '视野控制',
          currentScore: 82,
          targetScore: 88,
          suggestions: [
            '增加关键位置的视野布置',
            '学习职业选手的视野习惯',
          ],
        },
      ],
      trendAnalysis: {
        recentTrend: player.winRate >= 52 ? '上升' : '平稳',
        winRateChange: `${player.winRate - 50 > 0 ? '+' : ''}${(player.winRate - 50).toFixed(1)}%`,
        comparedToLastMonth: '提升明显',
      },
    };
    
    res.json({
      success: true,
      data: analysis,
    });
    
  } catch (error) {
    // 如果 Python 服务不可用，返回错误或降级数据
    if (error.code === 'ECONNREFUSED') {
      return res.json({
        success: true,
        data: {
          message: '分析服务暂不可用，返回基础数据',
          playerId,
          status: 'partial',
        },
      });
    }
    next(error);
  }
};

module.exports = {
  searchPlayer,
  getPlayerDetail,
  getPlayerMatches,
  getPlayerHeroPool,
  getPlayerWinRateTrend,
  getPlayerAnalysis,
  // 导出工具函数供测试使用
  _normalizeGameId: normalizeGameId,
  _filterAndValidateSearchResults: filterAndValidateSearchResults,
  _dualVerification: dualVerification,
  _securityBoundaryCheck: securityBoundaryCheck,
  _mockPlayerDatabase: mockPlayerDatabase,
};
