require('dotenv').config();

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const compression = require('compression');
const rateLimit = require('express-rate-limit');

// 导入路由
const playerRoutes = require('./routes/player');
const matchRoutes = require('./routes/match');
const heroRoutes = require('./routes/hero');
const tournamentRoutes = require('./routes/tournament');
const teamRoutes = require('./routes/team');
const newsRoutes = require('./routes/news');
const rankingRoutes = require('./routes/ranking');
const analysisRoutes = require('./routes/analysis');
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/user');
const homeRoutes = require('./routes/home');

// 导入中间件
const errorHandler = require('./middleware/errorHandler');
const { authenticateToken } = require('./middleware/auth');

// 初始化 Express 应用
const app = express();

// 中间件配置
app.use(helmet());
app.use(cors());
app.use(compression());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan('combined'));

// 限流配置
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15分钟
  max: 100, // 限制每个IP 15分钟内最多100个请求
  standardHeaders: true,
  legacyHeaders: false,
});
app.use(limiter);

// API 路由
app.use('/api/player', playerRoutes);
app.use('/api/match', matchRoutes);
app.use('/api/hero', heroRoutes);
app.use('/api/tournament', tournamentRoutes);
app.use('/api/team', teamRoutes);
app.use('/api/news', newsRoutes);
app.use('/api/ranking', rankingRoutes);
app.use('/api/analysis', analysisRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/user', authenticateToken, userRoutes);
app.use('/api/home', homeRoutes);

// 健康检查
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV,
  });
});

// 根路由
app.get('/', (req, res) => {
  res.json({
    message: '游戏数据平台 API',
    version: '1.0.0',
    endpoints: {
      player: '/api/player',
      match: '/api/match',
      hero: '/api/hero',
      tournament: '/api/tournament',
      team: '/api/team',
      news: '/api/news',
      ranking: '/api/ranking',
      analysis: '/api/analysis',
      auth: '/api/auth',
    },
  });
});

// 错误处理中间件
app.use(errorHandler);

// 404 处理
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'API 端点不存在',
  });
});

// 启动服务器
const PORT = process.env.PORT || 5000;

// 可选：连接数据库和 Redis
const connectToDatabases = async () => {
  try {
    // 尝试连接 MongoDB（如果需要）
    // const mongoose = require('mongoose');
    // await mongoose.connect(process.env.MONGODB_URI);
    // console.log('✅ 已连接到 MongoDB');
    
    // 尝试连接 Redis（如果需要）
    // const redis = require('./config/redis');
    // await redis.ping();
    // console.log('✅ 已连接到 Redis');
  } catch (error) {
    console.warn('⚠️  数据库连接警告:', error.message);
    console.log('💡 提示：请确保 MongoDB 和 Redis 已安装并启动，或者修改配置');
  }
};

// 启动应用
const startServer = async () => {
  await connectToDatabases();
  
  app.listen(PORT, () => {
    console.log(`🚀 服务器运行在端口 ${PORT}`);
    console.log(`📊 环境: ${process.env.NODE_ENV}`);
    console.log(`🔗 API 地址: http://localhost:${PORT}`);
  });
};

startServer();

module.exports = app;
