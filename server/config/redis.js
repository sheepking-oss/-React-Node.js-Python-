const redis = require('redis');

const redisClient = redis.createClient({
  host: process.env.REDIS_HOST || 'localhost',
  port: process.env.REDIS_PORT || 6379,
  password: process.env.REDIS_PASSWORD || undefined,
});

redisClient.on('connect', () => {
  console.log('Redis 客户端已连接');
});

redisClient.on('error', (err) => {
  console.error('Redis 连接错误:', err);
});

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

// 缓存工具函数
const cacheMiddleware = (duration) => {
  return async (req, res, next) => {
    if (process.env.NODE_ENV === 'test') {
      return next();
    }

    const key = `cache:${req.method}:${req.originalUrl}`;
    
    try {
      const cachedData = await getAsync(key);
      
      if (cachedData) {
        const data = JSON.parse(cachedData);
        return res.json(data);
      }
      
      // 重写 res.json 方法来缓存响应
      const originalJson = res.json;
      res.json = function (body) {
        if (res.statusCode === 200) {
          setAsync(key, JSON.stringify(body), duration).catch(console.error);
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

module.exports = {
  redisClient,
  getAsync,
  setAsync,
  delAsync,
  cacheMiddleware,
};
