/**
 * 玩家精准唯一匹配工具类
 * 实现：
 * 1. 游戏ID标准化处理（空格过滤、特殊字符标准化）
 * 2. 相似度计算与阈值控制（禁止同名/相似名误关联）
 * 3. 唯一ID双重校验机制
 * 4. 安全边界检查
 */

const crypto = require('crypto');

/**
 * 游戏ID标准化配置
 */
const NORMALIZATION_CONFIG = {
  // 需要移除的特殊字符（但保留游戏ID中合法的字符）
  unsafeChars: /[<>{}[\]\\|^`~]/g,
  
  // 需要替换为标准格式的字符
  replacementMap: {
    '＂': '"',
    '＂': '"',
    '＇': "'",
    '＇': "'",
    '（': '(',
    '）': ')',
    '［': '[',
    '］': ']',
    '｛': '{',
    '｝': '}',
    '－': '-',
    '＋': '+',
    '＝': '=',
    '＠': '@',
    '＃': '#',
    '＄': '$',
    '％': '%',
    '＆': '&',
    '＊': '*',
    '＿': '_',
  },
  
  // 全角字符转半角映射
  fullWidthToHalfWidth: (str) => {
    return str.replace(/[\uFF01-\uFF5E]/g, (char) => {
      return String.fromCharCode(char.charCodeAt(0) - 0xFEE0);
    });
  },
};

/**
 * 相似度算法配置
 */
const SIMILARITY_CONFIG = {
  // 完全匹配阈值（100%相同）
  EXACT_MATCH_THRESHOLD: 0.999,
  
  // 高度相似阈值（可能误匹配）
  HIGH_SIMILARITY_THRESHOLD: 0.85,
  
  // 警告阈值（需要二次验证）
  WARNING_THRESHOLD: 0.7,
  
  // 最大允许的编辑距离（基于字符串长度）
  maxAllowedEdits: (length) => {
    if (length <= 3) return 0;
    if (length <= 6) return 1;
    if (length <= 10) return 2;
    return Math.floor(length * 0.2);
  },
};

/**
 * 玩家匹配结果类型
 */
const MATCH_RESULT = {
  EXACT_MATCH: 'exact_match',           // 完全匹配
  POTENTIAL_MATCH: 'potential_match',   // 潜在匹配（需要二次验证）
  NO_MATCH: 'no_match',                 // 不匹配
  AMBIGUOUS: 'ambiguous',               // 模糊匹配（可能多个结果，需要用户选择）
  SUSPICIOUS: 'suspicious',             // 可疑匹配（相似度高但不完全相同，可能误关联）
};

/**
 * 字符串标准化处理
 * @param {string} input - 原始输入
 * @returns {Object} 标准化结果
 */
function normalizeGameId(input) {
  if (!input || typeof input !== 'string') {
    return {
      success: false,
      error: '无效的输入格式',
      normalized: null,
      original: input,
    };
  }

  let normalized = input.trim();
  
  // 移除多余空格（中间多个空格合并为一个）
  normalized = normalized.replace(/\s+/g, ' ');
  
  // 全角转半角
  normalized = NORMALIZATION_CONFIG.fullWidthToHalfWidth(normalized);
  
  // 特殊字符替换
  for (const [from, to] of Object.entries(NORMALIZATION_CONFIG.replacementMap)) {
    normalized = normalized.split(from).join(to);
  }
  
  // 移除非法字符
  normalized = normalized.replace(NORMALIZATION_CONFIG.unsafeChars, '');
  
  // 再次trim（防止处理后产生首尾空格）
  normalized = normalized.trim();
  
  // 检查是否为空
  if (!normalized) {
    return {
      success: false,
      error: '标准化后结果为空',
      normalized: null,
      original: input,
    };
  }
  
  // 生成标准化哈希（用于快速比较）
  const normalizedHash = crypto
    .createHash('sha256')
    .update(normalized.toLowerCase())
    .digest('hex');
  
  // 生成不区分大小写的版本
  const normalizedLower = normalized.toLowerCase();
  
  // 生成大小写敏感版本的哈希
  const caseSensitiveHash = crypto
    .createHash('sha256')
    .update(normalized)
    .digest('hex');

  return {
    success: true,
    normalized,
    normalizedLower,
    normalizedHash,
    caseSensitiveHash,
    original: input,
    length: normalized.length,
    trimmed: input.length !== normalized.length,
    hasSpecialChars: input !== normalized,
  };
}

/**
 * 计算两个字符串的编辑距离（Levenshtein距离）
 * @param {string} a - 字符串A
 * @param {string} b - 字符串B
 * @returns {number} 编辑距离
 */
function levenshteinDistance(a, b) {
  const matrix = [];
  
  // 初始化矩阵
  for (let i = 0; i <= b.length; i++) {
    matrix[i] = [i];
  }
  for (let j = 0; j <= a.length; j++) {
    matrix[0][j] = j;
  }
  
  // 填充矩阵
  for (let i = 1; i <= b.length; i++) {
    for (let j = 1; j <= a.length; j++) {
      if (b.charAt(i - 1) === a.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1, // 替换
          matrix[i][j - 1] + 1,     // 插入
          matrix[i - 1][j] + 1      // 删除
        );
      }
    }
  }
  
  return matrix[b.length][a.length];
}

/**
 * 计算两个字符串的相似度（0-1）
 * @param {string} a - 字符串A
 * @param {string} b - 字符串B
 * @param {boolean} caseSensitive - 是否区分大小写
 * @returns {number} 相似度分数
 */
function calculateSimilarity(a, b, caseSensitive = false) {
  if (!a || !b) return 0;
  
  let strA = caseSensitive ? a : a.toLowerCase();
  let strB = caseSensitive ? b : b.toLowerCase();
  
  // 完全相同
  if (strA === strB) return 1;
  
  // 计算编辑距离
  const distance = levenshteinDistance(strA, strB);
  const maxLength = Math.max(strA.length, strB.length);
  
  // 计算相似度
  const similarity = 1 - (distance / maxLength);
  
  return Math.max(0, Math.min(1, similarity));
}

/**
 * 检查是否为可疑匹配（可能误关联）
 * @param {string} searchName - 搜索名称
 * @param {string} targetName - 目标名称
 * @param {Object} searchNormalized - 搜索名称标准化结果
 * @param {Object} targetNormalized - 目标名称标准化结果
 * @returns {Object} 匹配分析结果
 */
function analyzeMatch(searchName, targetName, searchNormalized, targetNormalized) {
  // 1. 完全匹配检查（区分大小写）
  if (searchNormalized.caseSensitiveHash === targetNormalized.caseSensitiveHash) {
    return {
      result: MATCH_RESULT.EXACT_MATCH,
      similarity: 1,
      isExactMatch: true,
      needsVerification: false,
      message: '完全匹配',
      confidence: 100,
    };
  }
  
  // 2. 不区分大小写的完全匹配
  if (searchNormalized.normalizedHash === targetNormalized.normalizedHash) {
    return {
      result: MATCH_RESULT.POTENTIAL_MATCH,
      similarity: 0.95,
      isExactMatch: false,
      needsVerification: true,
      message: '大小写不同，需要验证',
      confidence: 90,
      warning: '注意：大小写存在差异',
    };
  }
  
  // 3. 计算相似度
  const similarity = calculateSimilarity(
    searchNormalized.normalizedLower,
    targetNormalized.normalizedLower
  );
  
  const distance = levenshteinDistance(
    searchNormalized.normalizedLower,
    targetNormalized.normalizedLower
  );
  
  const maxEdits = SIMILARITY_CONFIG.maxAllowedEdits(searchNormalized.length);
  
  // 4. 高度相似（可能误匹配）
  if (similarity >= SIMILARITY_CONFIG.HIGH_SIMILARITY_THRESHOLD) {
    // 检查编辑距离
    if (distance <= maxEdits) {
      return {
        result: MATCH_RESULT.SUSPICIOUS,
        similarity,
        editDistance: distance,
        maxAllowedEdits: maxEdits,
        isExactMatch: false,
        needsVerification: true,
        message: '高度相似，存在误关联风险',
        confidence: 50,
        warning: '⚠️ 警告：与搜索词高度相似但不完全相同，可能导致误关联',
        riskLevel: 'HIGH',
      };
    }
  }
  
  // 5. 中等相似度（需要用户确认）
  if (similarity >= SIMILARITY_CONFIG.WARNING_THRESHOLD) {
    return {
      result: MATCH_RESULT.AMBIGUOUS,
      similarity,
      editDistance: distance,
      isExactMatch: false,
      needsVerification: true,
      message: '存在多个相似结果，请选择',
      confidence: 30,
      riskLevel: 'MEDIUM',
    };
  }
  
  // 6. 不匹配
  return {
    result: MATCH_RESULT.NO_MATCH,
    similarity,
    editDistance: distance,
    isExactMatch: false,
    needsVerification: false,
    message: '不匹配',
    confidence: 0,
  };
}

/**
 * 双重校验机制
 * 结合唯一ID和名称进行双重验证
 * @param {string} playerId - 玩家唯一ID
 * @param {string} playerName - 玩家名称
 * @param {Object} storedData - 存储的玩家数据
 * @returns {Object} 校验结果
 */
function dualVerification(playerId, playerName, storedData) {
  if (!storedData) {
    return {
      success: false,
      error: '玩家数据不存在',
      isVerified: false,
    };
  }
  
  const nameNormalized = normalizeGameId(playerName);
  const storedNameNormalized = normalizeGameId(storedData.name);
  
  // 1. ID校验
  const idMatch = playerId === storedData.id || playerId === storedData.puuid;
  
  if (!idMatch) {
    return {
      success: false,
      error: '玩家ID不匹配',
      isVerified: false,
      idMatch: false,
      nameMatch: null,
    };
  }
  
  // 2. 名称校验（作为二次验证）
  const nameMatchAnalysis = analyzeMatch(
    playerName,
    storedData.name,
    nameNormalized,
    storedNameNormalized
  );
  
  // 3. 综合判定
  // 如果ID匹配但名称高度相似但不完全相同，需要警告
  if (nameMatchAnalysis.result === MATCH_RESULT.SUSPICIOUS) {
    return {
      success: true,
      isVerified: true,
      idMatch: true,
      nameMatchAnalysis,
      warning: '⚠️ ID匹配但名称存在差异，可能是账号改名或数据异常',
      confidence: 70,
    };
  }
  
  // 如果ID匹配但名称完全不匹配，这是严重问题
  if (nameMatchAnalysis.result === MATCH_RESULT.NO_MATCH && 
      nameMatchAnalysis.similarity < 0.3) {
    return {
      success: false,
      error: 'ID匹配但名称严重不匹配，可能存在数据异常',
      isVerified: false,
      idMatch: true,
      nameMatchAnalysis,
      riskLevel: 'CRITICAL',
    };
  }
  
  return {
    success: true,
    isVerified: true,
    idMatch: true,
    nameMatchAnalysis,
    confidence: 100,
  };
}

/**
 * 搜索结果过滤与校验
 * 禁止相似名误关联
 * @param {Array} candidates - 候选玩家列表
 * @param {string} searchQuery - 搜索查询
 * @param {Object} searchNormalized - 标准化的搜索查询
 * @returns {Object} 过滤后的结果
 */
function filterAndValidateSearchResults(candidates, searchQuery, searchNormalized) {
  const exactMatches = [];
  const potentialMatches = [];
  const suspiciousMatches = [];
  const rejected = [];
  
  for (const candidate of candidates) {
    const candidateNormalized = normalizeGameId(candidate.name);
    
    if (!candidateNormalized.success) {
      rejected.push({
        ...candidate,
        rejectReason: '名称标准化失败',
      });
      continue;
    }
    
    const analysis = analyzeMatch(
      searchQuery,
      candidate.name,
      searchNormalized,
      candidateNormalized
    );
    
    const candidateWithAnalysis = {
      ...candidate,
      matchAnalysis: analysis,
      searchNormalized: searchNormalized.normalized,
      candidateNormalized: candidateNormalized.normalized,
    };
    
    switch (analysis.result) {
      case MATCH_RESULT.EXACT_MATCH:
        exactMatches.push(candidateWithAnalysis);
        break;
        
      case MATCH_RESULT.POTENTIAL_MATCH:
        potentialMatches.push(candidateWithAnalysis);
        break;
        
      case MATCH_RESULT.SUSPICIOUS:
        suspiciousMatches.push(candidateWithAnalysis);
        break;
        
      default:
        rejected.push({
          ...candidateWithAnalysis,
          rejectReason: '相似度不足',
        });
    }
  }
  
  // 构建结果
  let result = {
    success: true,
    exactMatches,
    potentialMatches,
    suspiciousMatches,
    rejected,
    timestamp: new Date().toISOString(),
  };
  
  // 1. 如果有完全匹配，只返回完全匹配
  if (exactMatches.length > 0) {
    result = {
      ...result,
      finalMatches: exactMatches,
      matchType: 'EXACT',
      message: '找到精确匹配',
      hasRisk: false,
    };
  }
  // 2. 如果只有潜在匹配（大小写不同），返回但标记需要验证
  else if (potentialMatches.length > 0) {
    result = {
      ...result,
      finalMatches: potentialMatches,
      matchType: 'POTENTIAL',
      message: '找到相似匹配，请注意确认',
      hasRisk: true,
      warning: '⚠️ 注意：存在大小写差异，请确认是否为目标玩家',
    };
  }
  // 3. 如果有可疑匹配（高度相似但不同），警告并禁止自动关联
  else if (suspiciousMatches.length > 0) {
    result = {
      ...result,
      finalMatches: [], // 不返回可疑匹配，防止误关联
      matchType: 'SUSPICIOUS',
      message: '找到高度相似的玩家，但存在误关联风险',
      hasRisk: true,
      warning: '⚠️ 警告：存在与搜索词高度相似但不完全相同的玩家。为防止误关联，请提供更精确的信息或使用唯一ID搜索。',
      suspiciousMatches, // 仅供参考，不用于自动选择
    };
  }
  // 4. 没有匹配
  else {
    result = {
      ...result,
      finalMatches: [],
      matchType: 'NO_MATCH',
      message: '未找到匹配的玩家',
      hasRisk: false,
    };
  }
  
  return result;
}

/**
 * 安全边界检查
 * 防止越权访问（IDOR漏洞）
 * @param {string} requestPlayerId - 请求中的玩家ID
 * @param {string} authenticatedUserId - 认证用户ID（如果是查询自己）
 * @param {Object} playerData - 玩家数据
 * @returns {Object} 安全检查结果
 */
function securityBoundaryCheck(requestPlayerId, authenticatedUserId, playerData) {
  // 1. 检查玩家数据是否存在
  if (!playerData) {
    return {
      success: false,
      error: '玩家数据不存在',
      isAllowed: false,
      reason: 'NOT_FOUND',
    };
  }
  
  // 2. 检查ID格式（防止注入）
  const idPattern = /^[a-zA-Z0-9_\-]+$/;
  if (!idPattern.test(requestPlayerId)) {
    return {
      success: false,
      error: '无效的玩家ID格式',
      isAllowed: false,
      reason: 'INVALID_FORMAT',
    };
  }
  
  // 3. 检查数据中的ID是否匹配
  if (playerData.id !== requestPlayerId && playerData.puuid !== requestPlayerId) {
    return {
      success: false,
      error: '玩家ID不匹配',
      isAllowed: false,
      reason: 'ID_MISMATCH',
    };
  }
  
  // 4. 检查隐私数据访问权限
  // 如果是查询自己的数据，允许所有访问
  // 如果是查询他人数据，只允许访问公开数据
  const isSelf = authenticatedUserId && 
    (authenticatedUserId === playerData.id || 
     authenticatedUserId === playerData.userId);
  
  return {
    success: true,
    isAllowed: true,
    isSelf,
    accessLevel: isSelf ? 'FULL' : 'PUBLIC',
    restrictedFields: isSelf ? [] : ['email', 'phone', 'privateNotes', 'paymentInfo'],
  };
}

/**
 * 生成搜索审计日志
 * @param {Object} requestInfo - 请求信息
 * @param {Object} searchResult - 搜索结果
 * @returns {Object} 审计日志
 */
function generateSearchAuditLog(requestInfo, searchResult) {
  return {
    timestamp: new Date().toISOString(),
    requestId: crypto.randomBytes(16).toString('hex'),
    clientIp: requestInfo.ip || 'unknown',
    userAgent: requestInfo.userAgent || 'unknown',
    authenticatedUserId: requestInfo.userId || null,
    searchQuery: requestInfo.query,
    searchRegion: requestInfo.region,
    resultType: searchResult.matchType,
    matchCount: searchResult.finalMatches?.length || 0,
    hasRisk: searchResult.hasRisk || false,
    warning: searchResult.warning || null,
    suspiciousCount: searchResult.suspiciousMatches?.length || 0,
    rejectedCount: searchResult.rejected?.length || 0,
  };
}

module.exports = {
  // 标准化
  normalizeGameId,
  NORMALIZATION_CONFIG,
  
  // 相似度计算
  calculateSimilarity,
  levenshteinDistance,
  SIMILARITY_CONFIG,
  
  // 匹配分析
  analyzeMatch,
  MATCH_RESULT,
  
  // 双重校验
  dualVerification,
  
  // 搜索结果过滤
  filterAndValidateSearchResults,
  
  // 安全检查
  securityBoundaryCheck,
  
  // 审计日志
  generateSearchAuditLog,
};
