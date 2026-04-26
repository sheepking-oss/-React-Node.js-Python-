import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// 请求拦截器
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// 响应拦截器
api.interceptors.response.use(
  (response) => {
    return response.data;
  },
  (error) => {
    console.error('API Error:', error);
    return Promise.reject(error);
  }
);

// 玩家相关API
export const playerApi = {
  // 搜索玩家
  // 支持两种搜索模式：
  // 1. 名称搜索：searchPlayer(name, region)
  // 2. 唯一ID搜索：searchPlayer(null, region, playerId)
  searchPlayer: (name, region = 'cn', playerId = null) => {
    const params = { region };
    if (playerId) {
      params.playerId = playerId;
    } else if (name) {
      params.name = name;
    }
    return api.get('/player/search', { params });
  },
  
  // 获取玩家详情
  // 可选参数 verifyName 用于双重校验
  getPlayerDetail: (playerId, verifyName = null) => {
    const params = {};
    if (verifyName) {
      params.verifyName = verifyName;
    }
    return api.get(`/player/${playerId}`, { params });
  },
  
  // 获取玩家战绩列表
  getPlayerMatches: (playerId, page = 1, limit = 20) => 
    api.get(`/player/${playerId}/matches`, { params: { page, limit } }),
  
  // 获取玩家英雄池分析
  getPlayerHeroPool: (playerId) => 
    api.get(`/player/${playerId}/hero-pool`),
  
  // 获取玩家胜率趋势
  getPlayerWinRateTrend: (playerId, days = 30) => 
    api.get(`/player/${playerId}/win-rate-trend`, { params: { days } }),
};

// 比赛相关API
export const matchApi = {
  // 获取比赛详情
  getMatchDetail: (matchId) => 
    api.get(`/match/${matchId}`),
  
  // 获取比赛数据统计
  getMatchStats: (matchId) => 
    api.get(`/match/${matchId}/stats`),
};

// 英雄相关API
export const heroApi = {
  // 获取所有英雄列表
  getAllHeroes: () => 
    api.get('/hero/list'),
  
  // 获取英雄详情
  getHeroDetail: (heroId) => 
    api.get(`/hero/${heroId}`),
  
  // 获取英雄统计数据
  getHeroStats: (heroId, version = null) => 
    api.get(`/hero/${heroId}/stats`, { params: { version } }),
  
  // 获取英雄胜率趋势
  getHeroWinRateTrend: (heroId, days = 30) => 
    api.get(`/hero/${heroId}/win-rate-trend`, { params: { days } }),
  
  // 获取热门英雄排名
  getHeroRanking: (sortBy = 'winRate', limit = 20) => 
    api.get('/hero/ranking', { params: { sortBy, limit } }),
};

// 赛事相关API
export const tournamentApi = {
  // 获取赛事列表
  getTournamentList: (status = 'upcoming', page = 1, limit = 20) => 
    api.get('/tournament/list', { params: { status, page, limit } }),
  
  // 获取赛事详情
  getTournamentDetail: (tournamentId) => 
    api.get(`/tournament/${tournamentId}`),
  
  // 获取赛事赛程
  getTournamentSchedule: (tournamentId) => 
    api.get(`/tournament/${tournamentId}/schedule`),
  
  // 获取赛事积分榜
  getTournamentStandings: (tournamentId) => 
    api.get(`/tournament/${tournamentId}/standings`),
};

// 战队相关API
export const teamApi = {
  // 获取战队列表
  getTeamList: (page = 1, limit = 20) => 
    api.get('/team/list', { params: { page, limit } }),
  
  // 获取战队详情
  getTeamDetail: (teamId) => 
    api.get(`/team/${teamId}`),
  
  // 获取战队成员
  getTeamMembers: (teamId) => 
    api.get(`/team/${teamId}/members`),
  
  // 获取战队战绩
  getTeamMatches: (teamId, page = 1, limit = 20) => 
    api.get(`/team/${teamId}/matches`, { params: { page, limit } }),
  
  // 获取战队统计
  getTeamStats: (teamId) => 
    api.get(`/team/${teamId}/stats`),
};

// 新闻相关API
export const newsApi = {
  // 获取新闻列表
  getNewsList: (category = 'all', page = 1, limit = 20) => 
    api.get('/news/list', { params: { category, page, limit } }),
  
  // 获取新闻详情
  getNewsDetail: (newsId) => 
    api.get(`/news/${newsId}`),
  
  // 获取热门新闻
  getHotNews: (limit = 10) => 
    api.get('/news/hot', { params: { limit } }),
  
  // 获取推荐新闻
  getRecommendedNews: (userId = null, limit = 10) => 
    api.get('/news/recommended', { params: { userId, limit } }),
};

// 数据榜单API
export const rankingApi = {
  // 获取玩家排名
  getPlayerRanking: (region = 'global', sortBy = 'rating', limit = 100) => 
    api.get('/ranking/players', { params: { region, sortBy, limit } }),
  
  // 获取英雄排名
  getHeroRanking: (sortBy = 'winRate', limit = 20) => 
    api.get('/ranking/heroes', { params: { sortBy, limit } }),
  
  // 获取战队排名
  getTeamRanking: (sortBy = 'rating', limit = 50) => 
    api.get('/ranking/teams', { params: { sortBy, limit } }),
};

// 分析服务API (Python服务)
export const analysisApi = {
  // 分析玩家战绩
  analyzePlayer: (playerId) => 
    api.post('/analysis/player', { playerId }),
  
  // 获取推荐英雄
  getRecommendedHeroes: (playerId, opponentTeam = null) => 
    api.post('/analysis/recommend-heroes', { playerId, opponentTeam }),
  
  // 获取阵容分析
  analyzeTeamComposition: (teamHeroes, opponentHeroes) => 
    api.post('/analysis/team-composition', { teamHeroes, opponentHeroes }),
  
  // 获取版本分析
  getPatchAnalysis: (version) => 
    api.get(`/analysis/patch/${version}`),
  
  // 获取热门阵容趋势
  getPopularCompositions: (days = 7) => 
    api.get('/analysis/popular-compositions', { params: { days } }),
};

// 用户/账号相关API
export const authApi = {
  // 登录
  login: (email, password) => 
    api.post('/auth/login', { email, password }),
  
  // 注册
  register: (email, password, username) => 
    api.post('/auth/register', { email, password, username }),
  
  // 获取当前用户信息
  getCurrentUser: () => 
    api.get('/auth/me'),
  
  // 收藏玩家
  favoritePlayer: (playerId) => 
    api.post('/user/favorites/player', { playerId }),
  
  // 取消收藏玩家
  unfavoritePlayer: (playerId) => 
    api.delete(`/user/favorites/player/${playerId}`),
  
  // 获取收藏列表
  getFavorites: () => 
    api.get('/user/favorites'),
};

export default api;
