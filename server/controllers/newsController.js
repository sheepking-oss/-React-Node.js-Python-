/**
 * 新闻控制器
 * 特性：
 * 1. 分层缓存（基础数据 + 页面展示 + 聚合数据）
 * 2. 内容变更时主动清除关联缓存
 * 3. 支持热门新闻、推荐新闻等聚合查询
 */

const { NotFoundError, ValidationError } = require('../middleware/errorHandler');
const {
  CACHE_NAMESPACES,
  dataCache,
  viewCache,
  aggregateCache,
} = require('../config/redis');
const { cacheEventManager } = require('../utils/cacheEventManager');

// 模拟新闻数据库
const newsDatabase = new Map();
let newsIdCounter = 1000;

// 初始化测试数据
const initMockNews = () => {
  const testNews = [
    {
      id: 'news_001',
      title: '2024全球总决赛即将开幕，各战队蓄势待发',
      summary: '一年一度的全球总决赛即将在上海举办，来自全球的顶尖战队将争夺最高荣誉。',
      content: '详细内容...',
      category: 'tournament',
      author: '官方编辑',
      coverImage: null,
      isFeatured: true,
      isHot: true,
      viewCount: 15680,
      likeCount: 3420,
      commentCount: 568,
      publishTime: '2024-04-20T10:00:00Z',
      status: 'published',
      tags: ['全球总决赛', '赛事', '2024'],
    },
    {
      id: 'news_002',
      title: '转会期重磅：多位明星选手合同即将到期',
      summary: '转会窗口即将开启，多位知名选手的合同情况成为粉丝关注焦点。',
      content: '详细内容...',
      category: 'transfer',
      author: '转会专栏',
      coverImage: null,
      isFeatured: false,
      isHot: true,
      viewCount: 12350,
      likeCount: 2890,
      commentCount: 856,
      publishTime: '2024-04-19T14:30:00Z',
      status: 'published',
      tags: ['转会', '选手', '合同'],
    },
    {
      id: 'news_003',
      title: '版本更新解析：新英雄机制深度解读',
      summary: '最新版本带来了全新英雄，本文将深入解析其技能机制和打法思路。',
      content: '详细内容...',
      category: 'patch',
      author: '版本分析',
      coverImage: null,
      isFeatured: true,
      isHot: false,
      viewCount: 8920,
      likeCount: 1560,
      commentCount: 234,
      publishTime: '2024-04-18T09:00:00Z',
      status: 'published',
      tags: ['版本更新', '新英雄', '解析'],
    },
    {
      id: 'news_004',
      title: '上分指南：当前版本强势英雄推荐',
      summary: '为各位玩家整理了当前版本各位置的强势英雄，助你轻松上分。',
      content: '详细内容...',
      category: 'guide',
      author: '攻略达人',
      coverImage: null,
      isFeatured: false,
      isHot: false,
      viewCount: 6780,
      likeCount: 980,
      commentCount: 156,
      publishTime: '2024-04-17T16:00:00Z',
      status: 'published',
      tags: ['攻略', '上分', '英雄推荐'],
    },
    {
      id: 'news_005',
      title: '选手专访：传奇ADC谈职业生涯心路历程',
      summary: '我们有幸采访到了传奇ADC选手，听听他讲述职业生涯中的故事。',
      content: '详细内容...',
      category: 'interview',
      author: '专访记者',
      coverImage: null,
      isFeatured: false,
      isHot: true,
      viewCount: 23450,
      likeCount: 5670,
      commentCount: 1230,
      publishTime: '2024-04-15T11:00:00Z',
      status: 'published',
      tags: ['选手专访', '职业生涯', 'ADC'],
    },
  ];
  
  for (const news of testNews) {
    newsDatabase.set(news.id, news);
  }
  
  console.log(`[新闻模块] 已初始化 ${testNews.length} 条测试新闻`);
};

initMockNews();

// 新闻分类
const NEWS_CATEGORIES = [
  { value: 'tournament', label: '赛事', description: '赛事相关新闻' },
  { value: 'transfer', label: '转会', description: '转会期动态' },
  { value: 'patch', label: '版本', description: '版本更新解析' },
  { value: 'guide', label: '攻略', description: '游戏攻略指南' },
  { value: 'interview', label: '专访', description: '选手专访' },
];

/**
 * 获取新闻列表
 * 支持分类筛选、分页
 * 使用页面展示缓存
 */
const getNewsList = async (req, res, next) => {
  try {
    const { category = 'all', page = 1, limit = 20, sortBy = 'publishTime' } = req.query;
    
    // 构建缓存参数
    const cacheParams = { category, page, limit, sortBy };
    
    // 尝试从缓存获取
    const cachedData = await viewCache.get(CACHE_NAMESPACES.VIEW.NEWS_LIST, cacheParams);
    if (cachedData) {
      console.log(`[新闻列表] 缓存命中: category=${category}, page=${page}`);
      return res.json(cachedData);
    }
    
    // 从数据库获取
    let newsList = Array.from(newsDatabase.values());
    
    // 分类筛选
    if (category !== 'all') {
      newsList = newsList.filter(n => n.category === category);
    }
    
    // 状态筛选（只显示已发布）
    newsList = newsList.filter(n => n.status === 'published');
    
    // 排序
    newsList.sort((a, b) => {
      switch (sortBy) {
        case 'viewCount':
          return b.viewCount - a.viewCount;
        case 'likeCount':
          return b.likeCount - a.likeCount;
        case 'publishTime':
        default:
          return new Date(b.publishTime) - new Date(a.publishTime);
      }
    });
    
    // 分页
    const total = newsList.length;
    const startIndex = (page - 1) * limit;
    const paginatedList = newsList.slice(startIndex, startIndex + parseInt(limit));
    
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
        category,
        sortBy,
      },
    };
    
    // 写入缓存
    await viewCache.set(CACHE_NAMESPACES.VIEW.NEWS_LIST, cacheParams, result);
    
    res.json(result);
    
  } catch (error) {
    next(error);
  }
};

/**
 * 获取新闻详情
 * 使用基础数据缓存
 */
const getNewsDetail = async (req, res, next) => {
  try {
    const { newsId } = req.params;
    
    // 尝试从缓存获取
    let news = await dataCache.get(CACHE_NAMESPACES.DATA.NEWS, newsId);
    
    if (!news) {
      // 从数据库获取
      news = newsDatabase.get(newsId);
      
      if (!news) {
        throw new NotFoundError('新闻不存在');
      }
      
      // 检查是否已发布
      if (news.status !== 'published') {
        throw new NotFoundError('新闻不存在或未发布');
      }
      
      // 写入缓存
      await dataCache.set(CACHE_NAMESPACES.DATA.NEWS, newsId, news);
      console.log(`[新闻详情] 数据缓存: ${newsId}`);
    } else {
      console.log(`[新闻详情] 缓存命中: ${newsId}`);
    }
    
    // 增加浏览量（实际应该异步处理）
    if (newsDatabase.has(newsId)) {
      const updated = { ...news, viewCount: news.viewCount + 1 };
      newsDatabase.set(newsId, updated);
    }
    
    res.json({
      success: true,
      data: news,
    });
    
  } catch (error) {
    next(error);
  }
};

/**
 * 获取热门新闻
 * 使用聚合数据缓存
 */
const getHotNews = async (req, res, next) => {
  try {
    const { limit = 10 } = req.query;
    
    // 尝试从缓存获取
    const cachedData = await aggregateCache.get(CACHE_NAMESPACES.VIEW.NEWS_HOT);
    if (cachedData) {
      console.log('[热门新闻] 缓存命中');
      return res.json(cachedData);
    }
    
    // 从数据库获取
    let newsList = Array.from(newsDatabase.values())
      .filter(n => n.status === 'published' && n.isHot)
      .sort((a, b) => b.viewCount - a.viewCount)
      .slice(0, parseInt(limit));
    
    const result = {
      success: true,
      data: newsList,
      total: newsList.length,
    };
    
    // 写入缓存
    await aggregateCache.set(CACHE_NAMESPACES.VIEW.NEWS_HOT, result);
    
    res.json(result);
    
  } catch (error) {
    next(error);
  }
};

/**
 * 获取推荐新闻
 * 实际开发中应该调用 Python 推荐服务
 * 使用聚合数据缓存
 */
const getRecommendedNews = async (req, res, next) => {
  try {
    const { limit = 10, userId = null } = req.query;
    
    // 构建缓存参数
    const cacheParams = { userId, limit };
    
    // 尝试从缓存获取
    const cachedData = await viewCache.get(CACHE_NAMESPACES.VIEW.NEWS_RECOMMENDED, cacheParams);
    if (cachedData) {
      console.log('[推荐新闻] 缓存命中');
      return res.json(cachedData);
    }
    
    // 模拟推荐逻辑（实际应该调用 Python 服务）
    let newsList = Array.from(newsDatabase.values())
      .filter(n => n.status === 'published')
      .sort((a, b) => {
        // 综合评分：浏览量 + 点赞数 + 发布时间
        const scoreA = a.viewCount * 0.5 + a.likeCount * 0.3 + (new Date(a.publishTime).getTime() / 100000000000) * 0.2;
        const scoreB = b.viewCount * 0.5 + b.likeCount * 0.3 + (new Date(b.publishTime).getTime() / 100000000000) * 0.2;
        return scoreB - scoreA;
      })
      .slice(0, parseInt(limit));
    
    const result = {
      success: true,
      data: newsList,
      recommendationSource: userId ? 'personalized' : 'popular',
      total: newsList.length,
    };
    
    // 写入缓存
    await viewCache.set(CACHE_NAMESPACES.VIEW.NEWS_RECOMMENDED, cacheParams, result);
    
    res.json(result);
    
  } catch (error) {
    next(error);
  }
};

/**
 * 获取新闻分类列表
 * 缓存时间较长
 */
const getNewsCategories = async (req, res, next) => {
  try {
    res.json({
      success: true,
      data: NEWS_CATEGORIES,
      total: NEWS_CATEGORIES.length,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * 创建新闻（管理员）
 * 发布后主动清除关联缓存
 */
const createNews = async (req, res, next) => {
  try {
    const { title, summary, content, category, coverImage, tags = [], isFeatured = false, isHot = false } = req.body;
    
    // 验证必填字段
    if (!title || !title.trim()) {
      throw new ValidationError('标题不能为空');
    }
    if (!content || !content.trim()) {
      throw new ValidationError('内容不能为空');
    }
    
    // 验证分类
    if (!NEWS_CATEGORIES.find(c => c.value === category)) {
      throw new ValidationError('无效的新闻分类');
    }
    
    // 生成ID
    newsIdCounter++;
    const newsId = `news_${newsIdCounter}`;
    
    const news = {
      id: newsId,
      title: title.trim(),
      summary: summary?.trim() || title.substring(0, 150),
      content: content.trim(),
      category,
      author: req.user?.username || '管理员',
      coverImage: coverImage || null,
      isFeatured: !!isFeatured,
      isHot: !!isHot,
      viewCount: 0,
      likeCount: 0,
      commentCount: 0,
      publishTime: new Date().toISOString(),
      status: 'published',
      tags: tags,
      createdBy: req.user?.id,
      updatedAt: new Date().toISOString(),
    };
    
    // 保存到数据库
    newsDatabase.set(newsId, news);
    
    // 发布缓存事件 - 自动清除关联缓存
    cacheEventManager.emitNewsCreated(newsId, news);
    
    console.log(`[新闻创建] 已创建新闻: ${newsId}，并触发缓存清理`);
    
    res.status(201).json({
      success: true,
      message: '新闻创建成功',
      data: {
        id: newsId,
        title: news.title,
        category: news.category,
        publishTime: news.publishTime,
      },
      cacheCleared: true,
    });
    
  } catch (error) {
    next(error);
  }
};

/**
 * 更新新闻（管理员）
 * 更新后主动清除关联缓存
 */
const updateNews = async (req, res, next) => {
  try {
    const { newsId } = req.params;
    const { title, summary, content, category, coverImage, tags, isFeatured, isHot, status } = req.body;
    
    // 检查新闻是否存在
    const existingNews = newsDatabase.get(newsId);
    if (!existingNews) {
      throw new NotFoundError('新闻不存在');
    }
    
    // 验证分类（如果有修改）
    if (category && !NEWS_CATEGORIES.find(c => c.value === category)) {
      throw new ValidationError('无效的新闻分类');
    }
    
    // 构建更新数据
    const updatedNews = {
      ...existingNews,
      updatedAt: new Date().toISOString(),
      updatedBy: req.user?.id,
    };
    
    // 应用更新
    if (title !== undefined) updatedNews.title = title.trim();
    if (summary !== undefined) updatedNews.summary = summary?.trim();
    if (content !== undefined) updatedNews.content = content.trim();
    if (category !== undefined) updatedNews.category = category;
    if (coverImage !== undefined) updatedNews.coverImage = coverImage;
    if (tags !== undefined) updatedNews.tags = tags;
    if (isFeatured !== undefined) updatedNews.isFeatured = !!isFeatured;
    if (isHot !== undefined) updatedNews.isHot = !!isHot;
    if (status !== undefined) updatedNews.status = status;
    
    // 保存到数据库
    newsDatabase.set(newsId, updatedNews);
    
    // 发布缓存事件 - 自动清除关联缓存
    cacheEventManager.emitNewsUpdated(newsId, updatedNews);
    
    console.log(`[新闻更新] 已更新新闻: ${newsId}，并触发缓存清理`);
    
    res.json({
      success: true,
      message: '新闻更新成功',
      data: {
        id: newsId,
        title: updatedNews.title,
        updatedAt: updatedNews.updatedAt,
      },
      cacheCleared: true,
      affectedCaches: [
        '基础数据缓存',
        '新闻列表缓存',
        '热门新闻缓存',
        '推荐新闻缓存',
        '首页推荐缓存',
      ],
    });
    
  } catch (error) {
    next(error);
  }
};

/**
 * 删除新闻（管理员）
 * 删除后主动清除关联缓存
 */
const deleteNews = async (req, res, next) => {
  try {
    const { newsId } = req.params;
    
    // 检查新闻是否存在
    if (!newsDatabase.has(newsId)) {
      throw new NotFoundError('新闻不存在');
    }
    
    // 获取新闻信息（用于日志）
    const news = newsDatabase.get(newsId);
    
    // 从数据库删除
    newsDatabase.delete(newsId);
    
    // 发布缓存事件 - 自动清除关联缓存
    cacheEventManager.emitNewsDeleted(newsId);
    
    console.log(`[新闻删除] 已删除新闻: ${newsId} (${news.title})，并触发缓存清理`);
    
    res.json({
      success: true,
      message: '新闻删除成功',
      data: {
        id: newsId,
        deletedTitle: news.title,
      },
      cacheCleared: true,
    });
    
  } catch (error) {
    next(error);
  }
};

/**
 * 获取缓存状态（管理用）
 */
const getCacheStatus = async (req, res, next) => {
  try {
    res.json({
      success: true,
      data: {
        cacheNamespaces: CACHE_NAMESPACES,
        auditLogs: cacheEventManager.getAuditLogs(20),
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getNewsList,
  getNewsDetail,
  getHotNews,
  getRecommendedNews,
  getNewsCategories,
  createNews,
  updateNews,
  deleteNews,
  getCacheStatus,
  
  // 导出供测试使用
  _newsDatabase: newsDatabase,
};
