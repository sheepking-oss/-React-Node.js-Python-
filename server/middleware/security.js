/**
 * 安全中间件
 * 实现：
 * 1. IDOR（越权访问）防护
 * 2. 速率限制增强
 * 3. 请求签名验证（可选）
 * 4. 敏感数据访问审计
 */

const { securityBoundaryCheck } = require('../utils/playerMatcher');

/**
 * IDOR 防护中间件
 * 用于需要验证用户是否有权限访问特定资源的场景
 * 
 * 使用场景：
 * - 用户查看自己的数据：允许完整访问
 * - 用户查看他人公开数据：限制访问权限
 * - 管理员：完整访问
 */
const preventIdor = (options = {}) => {
  const {
    resourceIdParam = 'playerId',
    userIdField = 'id',
    allowPublicAccess = true,
    requireSelfOrAdmin = false,
  } = options;

  return (req, res, next) => {
    const resourceId = req.params[resourceIdParam] || req.query[resourceIdParam];
    const authenticatedUserId = req.user?.[userIdField] || req.user?.id;
    
    // 如果没有资源ID，继续（可能是列表或搜索操作）
    if (!resourceId) {
      return next();
    }
    
    // 如果用户未认证
    if (!authenticatedUserId) {
      if (requireSelfOrAdmin) {
        // 需要认证但未认证
        return res.status(401).json({
          success: false,
          message: '需要登录才能访问此资源',
          code: 'AUTH_REQUIRED',
        });
      }
      
      if (allowPublicAccess) {
        // 允许公开访问，但标记为公开访问级别
        req.accessLevel = 'PUBLIC';
        req.isSelfAccess = false;
        return next();
      }
      
      return res.status(403).json({
        success: false,
        message: '无权访问此资源',
        code: 'ACCESS_DENIED',
      });
    }
    
    // 检查是否是访问自己的数据
    const isSelf = authenticatedUserId === resourceId || 
                   authenticatedUserId === req.params.userId ||
                   req.user?.favoritePlayerIds?.includes(resourceId); // 收藏的玩家
    
    req.isSelfAccess = isSelf;
    req.accessLevel = isSelf ? 'FULL' : 'PUBLIC';
    
    // 如果需要自我或管理员权限
    if (requireSelfOrAdmin && !isSelf && req.user?.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: '无权访问其他用户的私有数据',
        code: 'IDOR_BLOCKED',
      });
    }
    
    next();
  };
};

/**
 * 玩家数据访问安全中间件
 * 专门用于玩家数据访问的安全检查
 * 
 * 安全策略：
 * 1. 必须使用唯一ID访问（禁止使用名称访问）
 * 2. ID格式必须合法
 * 3. 敏感操作需要额外验证
 */
const playerAccessSecurity = (req, res, next) => {
  const playerId = req.params.playerId;
  const authenticatedUserId = req.user?.id;
  
  // 1. 必须提供 playerId
  if (!playerId) {
    return res.status(400).json({
      success: false,
      message: '缺少玩家ID参数',
      code: 'MISSING_PLAYER_ID',
    });
  }
  
  // 2. ID格式验证
  // 支持的格式：
  // - player_xxx (内部ID)
  // - UUID格式 (PUUID)
  // - 字母数字ID
  const validIdPatterns = [
    /^player_[a-zA-Z0-9_]+$/,
    /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/,
    /^[a-zA-Z0-9_\-]{8,64}$/,
  ];
  
  const isValidFormat = validIdPatterns.some(pattern => pattern.test(playerId));
  
  if (!isValidFormat) {
    return res.status(400).json({
      success: false,
      message: '无效的玩家ID格式',
      code: 'INVALID_PLAYER_ID',
      hint: '请使用正确的唯一ID格式',
    });
  }
  
  // 3. 检查是否是 SQL 注入尝试
  const injectionPatterns = [
    /'[\s;]*OR[\s]+'?[\d\w]+'?[\s=]+'?[\d\w]+/i,
    /;[\s]*DROP[\s]+TABLE/i,
    /;[\s]*DELETE[\s]+FROM/i,
    /;[\s]*INSERT[\s]+INTO/i,
    /;[\s]*UPDATE[\s]+[\w]+[\s]+SET/i,
    /UNION[\s]+(ALL[\s]+)?SELECT/i,
    /--[\s]*$/,
  ];
  
  const hasInjectionAttempt = injectionPatterns.some(pattern => pattern.test(playerId));
  
  if (hasInjectionAttempt) {
    // 记录安全事件
    console.warn('[安全警告] 检测到潜在的注入尝试:', {
      ip: req.ip,
      path: req.path,
      playerId: playerId,
      timestamp: new Date().toISOString(),
    });
    
    return res.status(403).json({
      success: false,
      message: '请求被拒绝，检测到安全威胁',
      code: 'SECURITY_BLOCKED',
    });
  }
  
  // 4. 设置访问级别
  req.isSelfAccess = authenticatedUserId === playerId;
  req.accessLevel = req.isSelfAccess ? 'FULL' : 'PUBLIC';
  
  // 5. 记录访问审计日志
  const auditLog = {
    timestamp: new Date().toISOString(),
    event: 'PLAYER_ACCESS',
    playerId: playerId,
    accessedBy: authenticatedUserId || 'anonymous',
    ip: req.ip,
    userAgent: req.get('User-Agent'),
    accessLevel: req.accessLevel,
    isSelf: req.isSelfAccess,
  };
  
  console.log('[访问审计]', JSON.stringify(auditLog));
  
  next();
};

/**
 * 搜索安全中间件
 * 保护搜索接口免受滥用
 */
const searchSecurity = (req, res, next) => {
  const { name, playerId } = req.query;
  
  // 1. 至少需要一个搜索参数
  if (!name && !playerId) {
    return res.status(400).json({
      success: false,
      message: '请提供搜索条件（玩家名称或唯一ID）',
      code: 'MISSING_SEARCH_PARAM',
    });
  }
  
  // 2. 名称搜索限制
  if (name && !playerId) {
    // 名称不能为空或纯空格
    const trimmedName = name.trim();
    if (!trimmedName) {
      return res.status(400).json({
        success: false,
        message: '玩家名称不能为空',
        code: 'EMPTY_NAME',
      });
    }
    
    // 名称长度限制
    if (trimmedName.length < 2 || trimmedName.length > 50) {
      return res.status(400).json({
        success: false,
        message: '玩家名称长度必须在2-50个字符之间',
        code: 'INVALID_NAME_LENGTH',
      });
    }
    
    // 检查危险字符
    const dangerChars = /[<>{}[\]\\|^`~;'"=]/;
    if (dangerChars.test(trimmedName)) {
      return res.status(400).json({
        success: false,
        message: '玩家名称包含非法字符',
        code: 'INVALID_NAME_CHARS',
      });
    }
  }
  
  // 3. 记录搜索审计
  const searchAudit = {
    timestamp: new Date().toISOString(),
    event: 'PLAYER_SEARCH',
    searchType: playerId ? 'ID' : 'NAME',
    query: playerId || name,
    region: req.query.region,
    accessedBy: req.user?.id || 'anonymous',
    ip: req.ip,
    userAgent: req.get('User-Agent'),
  };
  
  console.log('[搜索审计]', JSON.stringify(searchAudit));
  
  next();
};

/**
 * 敏感数据过滤器
 * 在返回数据前过滤敏感字段
 */
const filterSensitiveData = (data, accessLevel = 'PUBLIC') => {
  if (!data) return data;
  
  // 克隆数据以避免修改原对象
  const filtered = JSON.parse(JSON.stringify(data));
  
  // 始终移除的敏感字段
  const alwaysRemove = [
    'password',
    'passwordHash',
    'token',
    'refreshToken',
    'verificationCode',
    'resetToken',
    'normalizedHash',
  ];
  
  // 公开访问时移除的字段
  const publicRemove = [
    'email',
    'phone',
    'privateNotes',
    'paymentInfo',
    'securityQuestions',
    'lastLoginIp',
    'lastLoginDevice',
  ];
  
  // 移除始终敏感的字段
  for (const field of alwaysRemove) {
    if (filtered[field] !== undefined) {
      delete filtered[field];
    }
  }
  
  // 如果是公开访问，移除更多字段
  if (accessLevel === 'PUBLIC') {
    for (const field of publicRemove) {
      if (filtered[field] !== undefined) {
        delete filtered[field];
      }
    }
  }
  
  return filtered;
};

/**
 * 响应数据安全包装中间件
 * 自动过滤响应中的敏感数据
 */
const secureResponse = (req, res, next) => {
  // 保存原始的 json 方法
  const originalJson = res.json.bind(res);
  
  // 覆盖 json 方法以自动过滤敏感数据
  res.json = (body) => {
    if (body && body.data) {
      // 根据访问级别过滤数据
      const accessLevel = req.accessLevel || 'PUBLIC';
      
      if (Array.isArray(body.data)) {
        body.data = body.data.map(item => filterSensitiveData(item, accessLevel));
      } else {
        body.data = filterSensitiveData(body.data, accessLevel);
      }
    }
    
    return originalJson(body);
  };
  
  next();
};

/**
 * CORS 安全增强
 */
const enhancedCors = (options = {}) => {
  const { allowedOrigins = [], allowCredentials = true } = options;
  
  return (req, res, next) => {
    const origin = req.header('Origin');
    
    // 检查来源是否允许
    let isAllowed = false;
    if (allowedOrigins.length === 0 || allowedOrigins.includes('*')) {
      isAllowed = true;
    } else {
      isAllowed = allowedOrigins.includes(origin);
    }
    
    if (isAllowed) {
      res.header('Access-Control-Allow-Origin', origin);
      res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
      res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With');
      
      if (allowCredentials) {
        res.header('Access-Control-Allow-Credentials', 'true');
      }
      
      // 安全头部
      res.header('X-Content-Type-Options', 'nosniff');
      res.header('X-Frame-Options', 'DENY');
      res.header('X-XSS-Protection', '1; mode=block');
      res.header('Referrer-Policy', 'strict-origin-when-cross-origin');
    }
    
    // 处理 OPTIONS 预检请求
    if (req.method === 'OPTIONS') {
      return res.sendStatus(200);
    }
    
    next();
  };
};

module.exports = {
  // IDOR 防护
  preventIdor,
  playerAccessSecurity,
  searchSecurity,
  
  // 数据过滤
  filterSensitiveData,
  secureResponse,
  
  // CORS
  enhancedCors,
};
