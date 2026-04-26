const axios = require('axios');
const { NotFoundError } = require('../middleware/errorHandler');

// 模拟数据生成函数
const generateMockPlayer = (name, region = 'cn') => {
  const ranks = ['青铜', '白银', '黄金', '铂金', '钻石', '大师', '王者'];
  const roles = ['上单', '打野', '中单', 'ADC', '辅助'];
  
  return {
    id: `player_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    name: name || '玩家A',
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

// 搜索玩家
const searchPlayer = async (req, res, next) => {
  try {
    const { name, region = 'cn' } = req.query;
    
    // 实际开发中，这里应该调用外部游戏数据 API
    // const response = await axios.get(`${process.env.GAME_API_URL}/player/search`, {
    //   params: { name, region },
    //   headers: { 'X-API-Key': process.env.GAME_API_KEY }
    // });
    
    // 生成模拟数据
    const players = [
      generateMockPlayer(name, region),
      generateMockPlayer(`${name}Pro`, region),
      generateMockPlayer(`${name}001`, region),
    ];
    
    res.json({
      success: true,
      data: players,
      total: players.length,
    });
    
  } catch (error) {
    next(error);
  }
};

// 获取玩家详情
const getPlayerDetail = async (req, res, next) => {
  try {
    const { playerId } = req.params;
    
    // 实际开发中，从数据库或外部 API 获取数据
    // const player = await Player.findById(playerId);
    // if (!player) throw new NotFoundError('玩家不存在');
    
    // 模拟数据
    const player = generateMockPlayer('玩家A', 'cn');
    player.id = playerId;
    
    res.json({
      success: true,
      data: player,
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
    
    // 实际开发中，从数据库获取分页数据
    // const matches = await Match.find({ playerId })
    //   .sort({ date: -1 })
    //   .skip((page - 1) * limit)
    //   .limit(limit);
    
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
    
    // 实际开发中，从数据库获取英雄池数据
    // const heroPool = await HeroPool.findOne({ playerId });
    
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
    
    // 实际开发中，从数据库或 Python 分析服务获取趋势数据
    // const trend = await axios.get(`${process.env.PYTHON_SERVICE_URL}/player/trend`, {
    //   params: { playerId, days }
    // });
    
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
    
    // 实际开发中，调用 Python 分析服务
    // const analysisResponse = await axios.post(
    //   `${process.env.PYTHON_SERVICE_URL}/analysis/player`,
    //   { playerId }
    // );
    
    // 模拟数据
    const analysis = {
      playerId,
      overallPerformance: '优秀',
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
        recentTrend: '上升',
        winRateChange: '+2.5%',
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
};
