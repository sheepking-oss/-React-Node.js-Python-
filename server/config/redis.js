const redis = require('redis');
const crypto = require('crypto');

/**
 * 缓存类型枚举
 */
const CACHE_TYPES = {
  DATA: 'data',           // 基础数据缓存（单条记录）
  VIEW: 'view',           // 页面展示缓存（列表、分页）
  AGGREGATE: 'aggregate', // 聚合数据缓存（排行榜、推荐）
  TEMP: 'temp',           // 临时缓存
};

/**
 * 缓存键名空间定义
 * 实现分层缓存管理
 */
const CACHE_NAMESPACES = {
  // 基础数据缓存 (data:{type}:{id})
  DATA: {
    NEWS: 'data:news',
    TOURNAMENT: 'data:tournament',
    TEAM: 'data:team',
    PLAYER: 'data:player',
    HERO: 'data:hero',
    MATCH: 'data:match',
  },
  
  // 页面展示缓存 (view:{type}:{params_hash})
  VIEW: {
    NEWS_LIST: 'view:news:list',
    NEWS_HOT: 'view:news:hot',
    NEWS_RECOMMENDED: 'view:news:recommended',
    TOURNAMENT_LIST: 'view:tournament:list',
    TOURNAMENT_SCHEDULE: 'view:tournament:schedule',
    TEAM_LIST: 'view:team:list',
    MATCH_LIST: 'view:match:list',
  },
  
  // 聚合数据缓存 (aggregate:{type})
  AGGREGATE: {
    RANKING_PLAYERS: 'aggregate:ranking:players',
    RANKING_HEROES: 'aggregate:ranking:heroes',
    RANKING_TEAMS: 'aggregate:ranking:teams',
    RANKING_SUMMARY: 'aggregate:ranking:summary',
    HOME_FEATURED: 'aggregate:home:featured',
    HOME_RECOMMENDED: 'aggregate:home:recommended',
    HOMEPAGE: 'aggregate:homepage',
  },
};

/**
 * 缓存过期时间配置（秒）
 */
const CACHE_TTL = {
  // 基础数据缓存 - 较长时间
  DATA: {
    NEWS: 3600,        // 1 小时
    TOURNAMENT: 3600,   // 1 小时
    TEAM: 7200,         // 2 小时
    PLAYER: 1800,       // 30 分钟
    HERO: 86400,        // 24 小时
    MATCH: 600,         // 10 分钟
  },
  
  // 页面展示缓存 - 中等时间
  VIEW: {
    NEWS_LIST: 300,           // 5 分钟
    NEWS_HOT: 1800,           // 30 分钟
    NEWS_RECOMMENDED: 1800,   // 30 分钟
    TOURNAMENT_LIST: 300,     // 5 分钟
    TOURNAMENT_SCHEDULE: 120, // 2 分钟（赛程可能频繁更新）
    TEAM_LIST: 600,           // 10 分钟
    MATCH_LIST: 120,          // 2 分钟
  },
  
  // 聚合数据缓存 - 较长时间
  AGGREGATE: {
    RANKING_PLAYERS: 1800,    // 30 分钟
    RANKING_HEROES: 3600,     // 1 小时
    RANKING_TEAMS: 1800,      // 30 分钟
    RANKING_SUMMARY: 3600,    // 1 小时
    HOME_FEATURED: 600,       // 10 分钟
    HOME_RECOMMENDED: 600,    // 10 分钟
    HOMEPAGE: 600,            // 10 分钟
  },
};

const redisClient = redis.createClient({
  host: process.env.REDIS_HOST || 'localhost',
  port: process.env.REDIS_PORT || 6379,
  password: process.env.REDIS_PASSWORD || undefined,
  enable_offline_queue: false,
});

redisClient.on('connect', () => {
  console.log('Redis 客户端已连接');
});

redisClient.on('error', (err) => {
  console.error('Redis 连接错误:', err);
});

/**
 * 生成参数哈希
 * 用于将查询参数转换为唯一的缓存键
 */
function generateParamsHash(params = {}) {
  const sortedKeys = Object.keys(params).sort();
  const paramString = sortedKeys
    .filter(key => params[key] !== undefined && params[key] !== null)
    .map(key => `${key}=${JSON.stringify(params[key])}`)
    .join('&');
  
  return crypto
    .createHash('md5')
    .update(paramString)
    .digest('hex');
}

/**
 * 构建缓存键
 */
function buildCacheKey(namespace, idOrParams = null) {
  if (idOrParams === null || idOrParams === undefined) {
    return namespace;
  }
  
  if (typeof idOrParams === 'object') {
    // 参数对象，生成哈希
    const hash = generateParamsHash(idOrParams);
    return `${namespace}:${hash}`;
  }
  
  // 简单 ID
  return `${namespace}:${idOrParams}`;
}

// 包装 Redis 操作的 Promise 版本
const getAsync = (key) => {
  return new Promise((resolve, reject) => {
    redisClient.get(key, (err, reply) => {
      if (err) reject(err);
      resolve(reply);
    });
  });
};

const setAsync = (key, value, expireSeconds) => {
  return new Promise((resolve, reject) => {
    if (expireSeconds) {
      redisClient.setex(key, expireSeconds, value, (err, reply) => {
        if (err) reject(err);
        resolve(reply);
      });
    } else {
      redisClient.set(key, value, (err, reply) => {
        if (err) reject(err);
        resolve(reply);
      });
    }
  });
};

const delAsync = (key) => {
  return new Promise((resolve, reject) => {
    redisClient.del(key, (err, reply) => {
      if (err) reject(err);
      resolve(reply);
    });
  });
};

/**
 * 按键模式批量删除
 * 使用 SCAN 命令安全遍历
 */
const deleteByPattern = async (pattern) => {
  return new Promise((resolve, reject) => {
    const stream = redisClient.scanStream({
      match: pattern,
      count: 100,
    });
    
    const keysToDelete = [];
    
    stream.on('data', (keys) => {
      if (keys.length) {
        keysToDelete.push(...keys);
      }
    });
    
    stream.on('end', () => {
      if (keysToDelete.length === 0) {
        resolve(0);
        return;
      }
      
      redisClient.del(keysToDelete, (err, count) => {
        if (err) reject(err);
        console.log(`[缓存清理] 已删除 ${count} 个键 (模式: ${pattern})`);
        resolve(count);
      });
    });
    
    stream.on('error', (err) => {
      reject(err);
    });
  });
};

/**
 * 获取缓存并自动解析 JSON
 */
const getCache = async (key) => {
  const data = await getAsync(key);
  if (!data) return null;
  
  try {
    return JSON.parse(data);
  } catch (err) {
    console.warn('缓存解析失败:', key);
    await delAsync(key);
    return null;
  }
};

/**
 * 设置缓存并自动序列化
 */
const setCache = async (key, data, ttl = null) => {
  const serialized = JSON.stringify(data);
  await setAsync(key, serialized, ttl);
};

/**
 * 基础数据缓存管理
 * 用于单条记录的缓存
 */
const dataCache = {
  get: async (type, id) => {
    const key = buildCacheKey(type, id);
    return getCache(key);
  },
  
  set: async (type, id, data, customTtl = null) => {
    const key = buildCacheKey(type, id);
    const ttl = customTtl !== null ? customTtl : CACHE_TTL.DATA[type.split(':').pop()] || 3600;
    await setCache(key, data, ttl);
    console.log(`[数据缓存] 已缓存: ${key}`);
  },
  
  del: async (type, id) => {
    const key = buildCacheKey(type, id);
    const count = await delAsync(key);
    console.log(`[数据缓存] 已删除: ${key}`);
    return count;
  },
  
  delByPattern: async (pattern) => {
    return deleteByPattern(pattern);
  },
};

/**
 * 页面展示缓存管理
 * 用于列表、分页等查询结果缓存
 */
const viewCache = {
  get: async (namespace, params = {}) => {
    const key = buildCacheKey(namespace, params);
    return getCache(key);
  },
  
  set: async (namespace, params = {}, data, customTtl = null) => {
    const key = buildCacheKey(namespace, params);
    const ttl = customTtl !== null ? customTtl : CACHE_TTL.VIEW[namespace.split(':').pop()] || 300;
    await setCache(key, data, ttl);
    console.log(`[页面缓存] 已缓存: ${key}`);
  },
  
  del: async (namespace, params = {}) => {
    const key = buildCacheKey(namespace, params);
    const count = await delAsync(key);
    console.log(`[页面缓存] 已删除: ${key}`);
    return count;
  },
  
  delAll: async (namespace) => {
    const pattern = `${namespace}:*`;
    return deleteByPattern(pattern);
  },
};

/**
 * 聚合数据缓存管理
 * 用于排行榜、推荐等聚合数据
 */
const aggregateCache = {
  get: async (namespace) => {
    return getCache(namespace);
  },
  
  set: async (namespace, data, customTtl = null) => {
    const ttl = customTtl !== null ? customTtl : CACHE_TTL.AGGREGATE[namespace.split(':').pop()] || 1800;
    await setCache(namespace, data, ttl);
    console.log(`[聚合缓存] 已缓存: ${namespace}`);
  },
  
  del: async (namespace) => {
    const count = await delAsync(namespace);
    console.log(`[聚合缓存] 已删除: ${namespace}`);
    return count;
  },
};

/**
 * 简单缓存中间件（兼容旧代码）
 * 使用 URL 作为缓存键
 */
const cacheMiddleware = (duration) => {
  return async (req, res, next) => {
    if (process.env.NODE_ENV === 'test') {
      return next();
    }
    
    // 生成缓存键：方法 + URL + 认证用户（如果有）
    const userId = req.user?.id || 'anonymous';
    const key = `cache:${req.method}:${req.originalUrl}:${userId}`;
    
    try {
      const cachedData = await getCache(key);
      
      if (cachedData) {
        console.log(`[缓存命中] ${key}`);
        return res.json(cachedData);
      }
      
      // 重写 res.json 方法来缓存响应
      const originalJson = res.json;
      res.json = function (body) {
        if (res.statusCode === 200 && body && body.success !== false) {
          setCache(key, body, duration).catch(console.error);
        }
        return originalJson.call(this, body);
      };
      
      next();
    } catch (error) {
      console.error('Redis 缓存错误:', error);
      next();
    }
  };
};

/**
 * 带命名空间的缓存中间件
 * 用于页面展示缓存
 */
const createViewCacheMiddleware = (namespace, ttl = null) => {
  return async (req, res, next) => {
    if (process.env.NODE_ENV === 'test') {
      return next();
    }
    
    // 合并查询参数和路径参数
    const params = {
      ...req.query,
      ...req.params,
      method: req.method,
    };
    
    try {
      const cachedData = await viewCache.get(namespace, params);
      
      if (cachedData) {
        console.log(`[页面缓存命中] ${namespace}`);
        return res.json(cachedData);
      }
      
      // 重写 res.json 方法来缓存响应
      const originalJson = res.json;
      res.json = function (body) {
        if (res.statusCode === 200 && body && body.success !== false) {
          viewCache.set(namespace, params, body, ttl).catch(console.error);
        }
        return originalJson.call(this, body);
      };
      
      next();
    } catch (error) {
      console.error('页面缓存错误:', error);
      next();
    }
  };
};

module.exports = {
  // Redis 客户端
  redisClient,
  getAsync,
  setAsync,
  delAsync,
  deleteByPattern,
  
  // 缓存类型和命名空间
  CACHE_TYPES,
  CACHE_NAMESPACES,
  CACHE_TTL,
  
  // 工具函数
  buildCacheKey,
  generateParamsHash,
  getCache,
  setCache,
  
  // 分层缓存管理
  dataCache,
  viewCache,
  aggregateCache,
  
  // 中间件
  cacheMiddleware,
  createViewCacheMiddleware,
};
