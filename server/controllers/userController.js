const { NotFoundError, ValidationError, ConflictError } = require('../middleware/errorHandler');

// 模拟用户数据存储
const userProfiles = new Map(); // userId -> profile
const userFavorites = new Map(); // userId -> { players: Set, teams: Set, heroes: Set }
const userHistory = new Map(); // userId -> { news: Array, searches: Array }
const userPreferences = new Map(); // userId -> preferences
const userActivity = new Map(); // userId -> Array

// 初始化用户数据
const initUserData = (userId) => {
  if (!userProfiles.has(userId)) {
    userProfiles.set(userId, {
      id: userId,
      avatar: null,
      bio: '',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
  }
  
  if (!userFavorites.has(userId)) {
    userFavorites.set(userId, {
      players: new Set(),
      teams: new Set(),
      heroes: new Set(),
    });
  }
  
  if (!userHistory.has(userId)) {
    userHistory.set(userId, {
      news: [],
      searches: [],
    });
  }
  
  if (!userPreferences.has(userId)) {
    userPreferences.set(userId, {
      region: 'global',
      favoriteRoles: [],
      notificationSettings: {
        email: true,
        push: true,
        matchStart: true,
        newsUpdate: true,
      },
    });
  }
  
  if (!userActivity.has(userId)) {
    userActivity.set(userId, []);
  }
};

// 记录活动日志
const logActivity = (userId, action, details = {}) => {
  initUserData(userId);
  const activities = userActivity.get(userId);
  activities.unshift({
    id: `activity_${Date.now()}`,
    action,
    details,
    timestamp: new Date().toISOString(),
  });
  
  // 保留最近 100 条记录
  if (activities.length > 100) {
    activities.splice(100);
  }
};

// 获取用户个人资料
const getProfile = async (req, res, next) => {
  try {
    const userId = req.user.id;
    initUserData(userId);
    
    const profile = userProfiles.get(userId);
    const preferences = userPreferences.get(userId);
    
    res.json({
      success: true,
      data: {
        ...profile,
        preferences,
      },
    });
    
  } catch (error) {
    next(error);
  }
};

// 更新用户个人资料
const updateProfile = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { username, avatar, bio } = req.body;
    
    initUserData(userId);
    
    const profile = userProfiles.get(userId);
    
    if (avatar !== undefined) profile.avatar = avatar;
    if (bio !== undefined) profile.bio = bio;
    profile.updatedAt = new Date().toISOString();
    
    logActivity(userId, 'update_profile', { fields: Object.keys(req.body) });
    
    res.json({
      success: true,
      message: '资料更新成功',
      data: profile,
    });
    
  } catch (error) {
    next(error);
  }
};

// 获取用户收藏列表
const getFavorites = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { type } = req.query;
    
    initUserData(userId);
    
    const favorites = userFavorites.get(userId);
    let result = {};
    
    if (type) {
      result[type] = Array.from(favorites[type + 's'] || new Set());
    } else {
      result = {
        players: Array.from(favorites.players),
        teams: Array.from(favorites.teams),
        heroes: Array.from(favorites.heroes),
      };
    }
    
    res.json({
      success: true,
      data: result,
    });
    
  } catch (error) {
    next(error);
  }
};

// 收藏玩家
const favoritePlayer = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { playerId } = req.body;
    
    initUserData(userId);
    
    const favorites = userFavorites.get(userId);
    
    if (favorites.players.has(playerId)) {
      throw new ConflictError('该玩家已在收藏列表中');
    }
    
    favorites.players.add(playerId);
    
    logActivity(userId, 'favorite_player', { playerId });
    
    res.json({
      success: true,
      message: '收藏成功',
    });
    
  } catch (error) {
    next(error);
  }
};

// 取消收藏玩家
const unfavoritePlayer = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { playerId } = req.params;
    
    initUserData(userId);
    
    const favorites = userFavorites.get(userId);
    
    if (!favorites.players.has(playerId)) {
      throw new NotFoundError('该玩家不在收藏列表中');
    }
    
    favorites.players.delete(playerId);
    
    logActivity(userId, 'unfavorite_player', { playerId });
    
    res.json({
      success: true,
      message: '取消收藏成功',
    });
    
  } catch (error) {
    next(error);
  }
};

// 收藏战队
const favoriteTeam = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { teamId } = req.body;
    
    initUserData(userId);
    
    const favorites = userFavorites.get(userId);
    
    if (favorites.teams.has(teamId)) {
      throw new ConflictError('该战队已在收藏列表中');
    }
    
    favorites.teams.add(teamId);
    
    logActivity(userId, 'favorite_team', { teamId });
    
    res.json({
      success: true,
      message: '收藏成功',
    });
    
  } catch (error) {
    next(error);
  }
};

// 取消收藏战队
const unfavoriteTeam = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { teamId } = req.params;
    
    initUserData(userId);
    
    const favorites = userFavorites.get(userId);
    
    if (!favorites.teams.has(teamId)) {
      throw new NotFoundError('该战队不在收藏列表中');
    }
    
    favorites.teams.delete(teamId);
    
    logActivity(userId, 'unfavorite_team', { teamId });
    
    res.json({
      success: true,
      message: '取消收藏成功',
    });
    
  } catch (error) {
    next(error);
  }
};

// 收藏英雄
const favoriteHero = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { heroId } = req.body;
    
    initUserData(userId);
    
    const favorites = userFavorites.get(userId);
    
    if (favorites.heroes.has(heroId)) {
      throw new ConflictError('该英雄已在收藏列表中');
    }
    
    favorites.heroes.add(heroId);
    
    logActivity(userId, 'favorite_hero', { heroId });
    
    res.json({
      success: true,
      message: '收藏成功',
    });
    
  } catch (error) {
    next(error);
  }
};

// 取消收藏英雄
const unfavoriteHero = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { heroId } = req.params;
    
    initUserData(userId);
    
    const favorites = userFavorites.get(userId);
    
    if (!favorites.heroes.has(heroId)) {
      throw new NotFoundError('该英雄不在收藏列表中');
    }
    
    favorites.heroes.delete(heroId);
    
    logActivity(userId, 'unfavorite_hero', { heroId });
    
    res.json({
      success: true,
      message: '取消收藏成功',
    });
    
  } catch (error) {
    next(error);
  }
};

// 获取用户阅读历史
const getNewsHistory = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { page = 1, limit = 20 } = req.query;
    
    initUserData(userId);
    
    const history = userHistory.get(userId);
    const newsHistory = history.news;
    
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    
    const paginatedItems = newsHistory.slice(startIndex, endIndex);
    
    res.json({
      success: true,
      data: {
        items: paginatedItems,
        pagination: {
          page,
          limit,
          total: newsHistory.length,
          totalPages: Math.ceil(newsHistory.length / limit),
        },
      },
    });
    
  } catch (error) {
    next(error);
  }
};

// 记录新闻阅读
const recordNewsRead = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { newsId } = req.body;
    
    initUserData(userId);
    
    const history = userHistory.get(userId);
    
    // 移除已存在的相同新闻记录
    history.news = history.news.filter(item => item.newsId !== newsId);
    
    // 添加到开头
    history.news.unshift({
      newsId,
      readAt: new Date().toISOString(),
    });
    
    // 保留最近 100 条
    if (history.news.length > 100) {
      history.news.splice(100);
    }
    
    logActivity(userId, 'read_news', { newsId });
    
    res.json({
      success: true,
      message: '记录成功',
    });
    
  } catch (error) {
    next(error);
  }
};

// 获取用户搜索历史
const getSearchHistory = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { page = 1, limit = 20 } = req.query;
    
    initUserData(userId);
    
    const history = userHistory.get(userId);
    const searchHistory = history.searches;
    
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    
    const paginatedItems = searchHistory.slice(startIndex, endIndex);
    
    res.json({
      success: true,
      data: {
        items: paginatedItems,
        pagination: {
          page,
          limit,
          total: searchHistory.length,
          totalPages: Math.ceil(searchHistory.length / limit),
        },
      },
    });
    
  } catch (error) {
    next(error);
  }
};

// 记录搜索历史
const recordSearch = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { query } = req.body;
    
    initUserData(userId);
    
    const history = userHistory.get(userId);
    
    // 移除相同的搜索词
    history.searches = history.searches.filter(item => item.query !== query);
    
    // 添加到开头
    history.searches.unshift({
      query,
      searchedAt: new Date().toISOString(),
    });
    
    // 保留最近 50 条
    if (history.searches.length > 50) {
      history.searches.splice(50);
    }
    
    logActivity(userId, 'search', { query });
    
    res.json({
      success: true,
      message: '记录成功',
    });
    
  } catch (error) {
    next(error);
  }
};

// 清空搜索历史
const clearSearchHistory = async (req, res, next) => {
  try {
    const userId = req.user.id;
    
    initUserData(userId);
    
    const history = userHistory.get(userId);
    history.searches = [];
    
    logActivity(userId, 'clear_search_history');
    
    res.json({
      success: true,
      message: '搜索历史已清空',
    });
    
  } catch (error) {
    next(error);
  }
};

// 获取用户偏好设置
const getPreferences = async (req, res, next) => {
  try {
    const userId = req.user.id;
    
    initUserData(userId);
    
    const preferences = userPreferences.get(userId);
    
    res.json({
      success: true,
      data: preferences,
    });
    
  } catch (error) {
    next(error);
  }
};

// 更新用户偏好设置
const updatePreferences = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { region, favoriteRoles, notificationSettings } = req.body;
    
    initUserData(userId);
    
    const preferences = userPreferences.get(userId);
    
    if (region !== undefined) preferences.region = region;
    if (favoriteRoles !== undefined) preferences.favoriteRoles = favoriteRoles;
    if (notificationSettings !== undefined) {
      preferences.notificationSettings = {
        ...preferences.notificationSettings,
        ...notificationSettings,
      };
    }
    
    logActivity(userId, 'update_preferences', { fields: Object.keys(req.body) });
    
    res.json({
      success: true,
      message: '偏好设置更新成功',
      data: preferences,
    });
    
  } catch (error) {
    next(error);
  }
};

// 获取用户活动日志
const getActivityLog = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { page = 1, limit = 20 } = req.query;
    
    initUserData(userId);
    
    const activities = userActivity.get(userId);
    
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    
    const paginatedItems = activities.slice(startIndex, endIndex);
    
    res.json({
      success: true,
      data: {
        items: paginatedItems,
        pagination: {
          page,
          limit,
          total: activities.length,
          totalPages: Math.ceil(activities.length / limit),
        },
      },
    });
    
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProfile,
  updateProfile,
  getFavorites,
  favoritePlayer,
  unfavoritePlayer,
  favoriteTeam,
  unfavoriteTeam,
  favoriteHero,
  unfavoriteHero,
  getNewsHistory,
  recordNewsRead,
  getSearchHistory,
  recordSearch,
  clearSearchHistory,
  getPreferences,
  updatePreferences,
  getActivityLog,
};
