# 游戏数据综合平台

一个聚合玩家战绩、英雄数据和赛事资讯的综合平台，采用 **React + Node.js + Python** 技术栈构建。

## 🎯 项目概述

本项目是一个"战绩查询 + 数据分析 + 赛事内容"的综合平台，而非普通资讯站。

### 技术架构

| 技术栈 | 职责 |
|--------|------|
| **React** | 前端页面展示：玩家查询、对局详情、英雄统计、赛程页、新闻页、推荐内容 |
| **Node.js** | 后端服务：账号认证、内容管理、查询接口、Redis缓存、API网关 |
| **Python** | 分析服务：战绩分析、英雄胜率统计、阵容分析、推荐算法、数据挖掘 |

## 📁 项目结构

```
├── client/                          # React 前端应用
│   ├── public/
│   │   └── index.html              # HTML 入口
│   ├── src/
│   │   ├── pages/                  # 页面组件
│   │   │   ├── Home.js             # 首页
│   │   │   ├── PlayerSearch.js     # 玩家搜索页面
│   │   │   ├── MatchDetail.js      # 战绩明细页面
│   │   │   ├── HeroAnalysis.js     # 英雄池分析页面
│   │   │   ├── WinRateTrend.js     # 胜率趋势页面
│   │   │   ├── TournamentSchedule.js # 赛事赛程页面
│   │   │   ├── TeamPage.js         # 战队页面
│   │   │   ├── NewsFeed.js         # 新闻流页面
│   │   │   ├── HotRecommend.js     # 热点推荐页面
│   │   │   └── DataRanking.js      # 数据榜单页面
│   │   ├── services/
│   │   │   └── api.js              # API 服务层
│   │   ├── App.js                   # 主应用组件
│   │   ├── App.css                  # 应用样式
│   │   ├── index.js                 # 应用入口
│   │   └── index.css                # 全局样式
│   └── package.json                 # 前端依赖配置
│
├── server/                          # Node.js 后端服务
│   ├── config/
│   │   └── redis.js                 # Redis 配置
│   ├── controllers/                 # 控制器
│   │   ├── authController.js        # 认证控制器
│   │   ├── playerController.js      # 玩家控制器
│   │   └── userController.js        # 用户控制器
│   ├── middleware/                  # 中间件
│   │   ├── auth.js                  # 认证中间件
│   │   ├── errorHandler.js          # 错误处理中间件
│   │   └── validator.js             # 验证中间件
│   ├── routes/                      # 路由
│   │   ├── player.js                # 玩家路由
│   │   ├── match.js                 # 比赛路由
│   │   ├── hero.js                  # 英雄路由
│   │   ├── tournament.js            # 赛事路由
│   │   ├── team.js                  # 战队路由
│   │   ├── news.js                  # 新闻路由
│   │   ├── ranking.js               # 榜单路由
│   │   ├── analysis.js              # 分析路由（代理到Python）
│   │   ├── auth.js                  # 认证路由
│   │   └── user.js                  # 用户路由
│   ├── app.js                       # 应用入口
│   ├── package.json                 # 后端依赖配置
│   └── .env                         # 环境变量
│
├── python-service/                  # Python 分析服务
│   ├── models/                      # 数据模型
│   │   ├── __init__.py
│   │   └── schemas.py               # Pydantic 模型定义
│   ├── routers/                     # 路由
│   │   ├── __init__.py
│   │   ├── player_router.py         # 玩家分析路由
│   │   ├── hero_router.py           # 英雄分析路由
│   │   ├── team_router.py           # 战队分析路由
│   │   ├── recommendation_router.py # 推荐系统路由
│   │   ├── statistics_router.py     # 数据统计路由
│   │   └── patch_router.py          # 版本分析路由
│   ├── services/                    # 核心服务
│   │   ├── __init__.py
│   │   ├── player_service.py        # 玩家分析服务
│   │   ├── hero_service.py          # 英雄分析服务
│   │   ├── recommendation_service.py # 推荐服务
│   │   ├── team_service.py          # 战队分析服务
│   │   ├── statistics_service.py    # 统计服务
│   │   └── patch_service.py         # 版本分析服务
│   ├── utils/                       # 工具类
│   │   ├── __init__.py
│   │   └── redis_client.py          # Redis 客户端
│   ├── main.py                      # FastAPI 应用入口
│   ├── config.py                    # 配置管理
│   ├── requirements.txt             # Python 依赖
│   └── .env                         # 环境变量
│
├── package.json                     # 根项目配置
└── README.md                        # 项目说明
```

## ✨ 功能特性

### 前端页面 (React)

| 页面 | 功能描述 |
|------|----------|
| **首页** | 数据概览、热门比赛、胜率趋势图、热门英雄、热门新闻 |
| **玩家搜索** | 按名称和地区搜索玩家、查看玩家详情、战绩列表、英雄池分析、胜率趋势 |
| **战绩明细** | 比赛详情、记分板、数据对比图表、时间线、KDA分析 |
| **英雄池分析** | 英雄属性雷达图、胜率选取率趋势、克制关系、最佳搭档、位置统计 |
| **胜率趋势** | 按版本查看数据变化、位置趋势、热门阵容变化趋势、胜率选取率对比 |
| **赛事赛程** | 赛事列表选择、积分榜、赛事时间线、即将开始的比赛、进行中的比赛 |
| **战队页** | 战队列表、战队详情、队员名单、近期战绩、数据统计、表现趋势 |
| **新闻流** | 新闻列表、分类筛选、搜索、热门新闻、标签云、无限滚动 |
| **热点推荐** | 轮播图、个性化推荐、热门话题、推荐英雄、推荐关注玩家 |
| **数据榜单** | 玩家排行、英雄排行、战队排行、数据对比图表 |

### 后端服务 (Node.js)

| 模块 | 功能描述 |
|------|----------|
| **认证系统** | 用户注册、登录、JWT Token、刷新令牌、密码重置、邮箱验证 |
| **玩家接口** | 玩家搜索、玩家详情、战绩列表、英雄池分析、胜率趋势、玩家对比 |
| **比赛接口** | 比赛详情、比赛统计、比赛时间线、队伍数据 |
| **英雄接口** | 英雄列表、英雄详情、英雄统计、胜率趋势、克制关系、最佳搭档 |
| **赛事接口** | 赛事列表、赛事详情、赛事赛程、积分榜、比赛结果、奖金池 |
| **战队接口** | 战队列表、战队详情、队员名单、战队战绩、战队统计、战队排行 |
| **新闻接口** | 新闻列表、新闻详情、热门新闻、推荐新闻、新闻分类、CRUD管理 |
| **榜单接口** | 玩家排行、英雄排行、战队排行、排行榜汇总 |
| **分析接口** | 代理到 Python 服务：玩家分析、英雄推荐、阵容分析、版本分析 |
| **用户管理** | 个人资料、收藏管理（玩家/战队/英雄）、阅读历史、搜索历史、偏好设置、活动日志 |
| **缓存系统** | Redis 缓存、缓存过期、缓存清理、性能优化 |

### 分析服务 (Python)

| 模块 | 功能描述 |
|------|----------|
| **玩家分析** | 综合表现评分、KDA数据分析、英雄池深度评级、趋势分析、改进建议、玩家对比 |
| **英雄分析** | 英雄统计数据、胜率趋势、英雄排行、克制关系分析、配合关系分析、多位置表现 |
| **战队分析** | 战队统计、表现趋势、选手统计、战队排行、战队对比、赛事表现 |
| **推荐系统** | 英雄推荐（考虑克制/配合）、阵容分析、个性化推荐、热门阵容趋势、克制英雄查询、最佳搭档查询 |
| **数据统计** | 整体统计、位置分布、游戏时长统计、首控目标统计、胜率时段统计、段位分布统计 |
| **版本分析** | 版本列表、版本深度分析、英雄改动（增强/削弱/调整）、生态变化分析、胜率变化、梯度表、装备改动、版本对比、推荐策略 |

## 🚀 快速开始

### 前置要求

- Node.js >= 16.0.0
- Python >= 3.9
- Redis (可选，用于缓存)
- MongoDB (可选，用于数据持久化)

### 安装依赖

```bash
# 安装根项目依赖
npm install

# 安装前端依赖
cd client
npm install
cd ..

# 安装后端依赖
cd server
npm install
cd ..

# 安装 Python 依赖
cd python-service
pip install -r requirements.txt
cd ..
```

### 环境配置

1. **配置 Node.js 后端** (`server/.env`):

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/gaming_platform
REDIS_HOST=localhost
REDIS_PORT=6379
JWT_SECRET=your_jwt_secret_key_here
JWT_EXPIRES_IN=7d
PYTHON_SERVICE_URL=http://localhost:8000
```

2. **配置 Python 服务** (`python-service/.env`):

```env
PORT=8000
HOST=0.0.0.0
DEBUG=True
REDIS_HOST=localhost
REDIS_PORT=6379
NODE_SERVICE_URL=http://localhost:5000
ANALYSIS_CACHE_TTL=3600
RECOMMENDATION_CACHE_TTL=1800
```

### 启动服务

```bash
# 方式一：分别启动

# 启动 Python 分析服务
cd python-service
uvicorn main:app --reload --host 0.0.0.0 --port 8000
# 或
python main.py

# 启动 Node.js 后端服务
cd server
npm run dev

# 启动 React 前端
cd client
npm start

# 方式二：使用 concurrently 同时启动
npm run dev
```

### 访问地址

| 服务 | 地址 | 说明 |
|------|------|------|
| React 前端 | http://localhost:3000 | 主页面 |
| Node.js 后端 | http://localhost:5000 | API 服务 |
| Python 服务 | http://localhost:8000 | 分析服务 |
| Python API 文档 | http://localhost:8000/docs | Swagger UI |

## 🔗 系统架构

### 数据流

```
┌─────────────┐     HTTP请求      ┌─────────────┐     HTTP请求      ┌───────────────┐
│   React     │ ────────────────> │  Node.js    │ ────────────────> │   Python      │
│   前端      │                   │   后端      │                   │   分析服务     │
└─────────────┘                   └─────────────┘                   └───────────────┘
       │                                 │                                      │
       │                                 │                                      │
       │                      ┌─────────────┴─────────────┐                    │
       │                      │                           │                    │
       ▼                      ▼                           ▼                    ▼
   用户交互              Redis缓存                   MongoDB数据          数据计算/机器学习
   页面渲染              数据缓存                    数据持久化          推荐算法
   数据可视化            性能优化                    用户/内容管理       统计分析
```

### 战绩查询链路

```
1. 用户在前端输入玩家名称和地区
   │
   ▼
2. React 调用 Node.js API (POST /api/player/search)
   │
   ▼
3. Node.js 检查 Redis 缓存
   ├─ 命中缓存 → 直接返回
   └─ 未命中 → 调用外部游戏数据API / 数据库查询
   │
   ▼
4. 返回玩家列表给前端
   │
   ▼
5. 用户选择某个玩家
   │
   ▼
6. React 调用 Node.js 多个接口:
   ├─ GET /api/player/{id}          → 玩家详情
   ├─ GET /api/player/{id}/matches  → 战绩列表
   ├─ GET /api/player/{id}/hero-pool → 英雄池分析
   └─ GET /api/player/{id}/win-rate-trend → 胜率趋势
   │
   ▼
7. 如需深度分析 → 调用 Python 服务:
   ├─ POST /api/analysis/player       → 玩家综合分析
   └─ POST /api/analysis/recommend-heroes → 推荐英雄
```

### 推荐算法流程

```
1. 收集用户数据
   ├─ 英雄池使用记录
   ├─ 历史战绩数据
   ├─ 收藏偏好
   ├─ 浏览历史
   └─ 搜索记录
   │
   ▼
2. 特征工程
   ├─ 英雄使用频率
   ├─ 位置偏好
   ├─ KDA 特征
   ├─ 胜率趋势
   └─ 合作/克制关系
   │
   ▼
3. 推荐算法
   ├─ 基于内容过滤 → 相似英雄推荐
   ├─ 协同过滤 → 相似玩家偏好
   ├─ 规则引擎 → 克制/配合关系
   └─ 机器学习模型 → 综合评分
   │
   ▼
4. 结果排序
   ├─ 推荐分数计算
   ├─ 多样性保证
   ├─ 实时性调整
   └─ 个性化权重
   │
   ▼
5. 返回推荐结果
   ├─ 英雄推荐列表
   ├─ 阵容分析建议
   ├─ 改进方向
   └─ 相关新闻
```

## 🛠️ 核心技术点

### React 前端

- **React 18**: 使用最新特性
- **React Router 6**: 路由管理
- **Ant Design**: UI 组件库
- **Recharts**: 数据可视化
- **Axios**: HTTP 客户端
- **状态管理**: Context API (可扩展为 Redux)

### Node.js 后端

- **Express**: Web 框架
- **JWT**: 认证机制
- **bcryptjs**: 密码加密
- **Redis**: 缓存层
- **Mongoose**: MongoDB ODM (可选)
- **Helmet**: 安全中间件
- **CORS**: 跨域处理
- **express-rate-limit**: 请求限流

### Python 分析服务

- **FastAPI**: 高性能异步 Web 框架
- **Pydantic**: 数据验证
- **Pandas**: 数据处理
- **NumPy**: 数值计算
- **Scikit-learn**: 机器学习
- **Redis**: 缓存
- **HTTPX**: 异步 HTTP 客户端

## 📊 数据模型

### 核心实体关系

```
┌──────────┐       ┌──────────┐       ┌──────────┐
│   User   │──────>│ Favorite │<──────│  Player  │
└──────────┘       └──────────┘       └──────────┘
     │                  │
     │                  │
     ▼                  ▼
┌──────────┐       ┌──────────┐
│   News   │       │   Team   │
└──────────┘       └──────────┘

┌──────────┐       ┌──────────┐       ┌──────────┐
│  Match   │──────>│HeroPlayer│<──────│   Hero   │
└──────────┘       └──────────┘       └──────────┘
     │
     │
     ▼
┌──────────┐
│Tournament│
└──────────┘
```

## 🔧 扩展建议

### 功能扩展

- [ ] 接入真实游戏数据 API (如 Riot API, Steam API)
- [ ] 添加实时比赛直播功能
- [ ] 实现社交功能（关注、评论、分享）
- [ ] 添加数据导出功能
- [ ] 实现多语言国际化
- [ ] 添加深色/浅色主题切换
- [ ] 实现消息推送系统

### 性能优化

- [ ] 添加数据库连接池
- [ ] 实现 API 响应缓存
- [ ] 添加 CDN 静态资源加速
- [ ] 实现图片懒加载
- [ ] 添加分页和无限滚动优化
- [ ] 实现 GraphQL 替代 REST API

### 安全增强

- [ ] 添加 HTTPS 支持
- [ ] 实现 CSRF 保护
- [ ] 添加请求签名验证
- [ ] 实现敏感数据脱敏
- [ ] 添加 SQL 注入防护
- [ ] 实现接口限流和防刷

## 📝 开发说明

### 代码规范

- **前端**: ESLint + Prettier
- **后端**: 遵循 RESTful API 规范
- **Python**: PEP 8 规范

### 提交规范

- `feat`: 新功能
- `fix`: 修复 bug
- `docs`: 文档更新
- `style`: 代码格式
- `refactor`: 重构
- `test`: 测试
- `chore`: 构建/工具

## 📄 许可证

MIT License

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

---

**注意**: 当前版本使用模拟数据。如需接入真实游戏数据，请配置相应的 API 密钥并修改服务层代码。
