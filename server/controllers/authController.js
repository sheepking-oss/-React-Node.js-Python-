const bcrypt = require('bcryptjs');
const { generateToken } = require('../middleware/auth');
const { 
  AuthenticationError, 
  ConflictError, 
  ValidationError,
  NotFoundError 
} = require('../middleware/errorHandler');

// 模拟用户数据库
const users = new Map();
const refreshTokens = new Map();
const passwordResetTokens = new Map();
const emailVerificationTokens = new Map();

// 用户注册
const register = async (req, res, next) => {
  try {
    const { email, password, username } = req.body;
    
    // 检查邮箱是否已注册
    for (const user of users.values()) {
      if (user.email === email) {
        throw new ConflictError('该邮箱已被注册');
      }
    }
    
    // 检查用户名是否已存在
    for (const user of users.values()) {
      if (user.username === username) {
        throw new ConflictError('该用户名已被使用');
      }
    }
    
    // 密码加密
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);
    
    // 创建用户
    const userId = `user_${Date.now()}`;
    const user = {
      id: userId,
      email,
      username,
      password: hashedPassword,
      avatar: null,
      bio: '',
      emailVerified: false,
      role: 'user',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    
    users.set(userId, user);
    
    // 生成 JWT Token
    const token = generateToken(user);
    
    // 生成刷新令牌
    const refreshToken = `refresh_${Date.now()}_${Math.random().toString(36).substr(2)}`;
    refreshTokens.set(refreshToken, {
      userId,
      createdAt: new Date(),
      expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30天过期
    });
    
    // 生成邮箱验证令牌
    const verificationToken = `verify_${Date.now()}_${Math.random().toString(36).substr(2)}`;
    emailVerificationTokens.set(verificationToken, {
      userId,
      createdAt: new Date(),
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24小时过期
    });
    
    res.status(201).json({
      success: true,
      message: '注册成功',
      data: {
        token,
        refreshToken,
        user: {
          id: user.id,
          email: user.email,
          username: user.username,
          avatar: user.avatar,
          emailVerified: user.emailVerified,
        },
        verificationToken: process.env.NODE_ENV === 'development' ? verificationToken : undefined,
      },
    });
    
  } catch (error) {
    next(error);
  }
};

// 用户登录
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    
    // 查找用户
    let foundUser = null;
    for (const user of users.values()) {
      if (user.email === email) {
        foundUser = user;
        break;
      }
    }
    
    if (!foundUser) {
      throw new AuthenticationError('邮箱或密码错误');
    }
    
    // 验证密码
    const isPasswordValid = await bcrypt.compare(password, foundUser.password);
    
    if (!isPasswordValid) {
      throw new AuthenticationError('邮箱或密码错误');
    }
    
    // 生成 JWT Token
    const token = generateToken(foundUser);
    
    // 生成刷新令牌
    const refreshToken = `refresh_${Date.now()}_${Math.random().toString(36).substr(2)}`;
    refreshTokens.set(refreshToken, {
      userId: foundUser.id,
      createdAt: new Date(),
      expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    });
    
    res.json({
      success: true,
      message: '登录成功',
      data: {
        token,
        refreshToken,
        user: {
          id: foundUser.id,
          email: foundUser.email,
          username: foundUser.username,
          avatar: foundUser.avatar,
          emailVerified: foundUser.emailVerified,
          role: foundUser.role,
        },
      },
    });
    
  } catch (error) {
    next(error);
  }
};

// 刷新 Token
const refreshToken = async (req, res, next) => {
  try {
    const { refreshToken: token } = req.body;
    
    const tokenData = refreshTokens.get(token);
    
    if (!tokenData) {
      throw new AuthenticationError('无效的刷新令牌');
    }
    
    // 检查是否过期
    if (new Date() > tokenData.expiresAt) {
      refreshTokens.delete(token);
      throw new AuthenticationError('刷新令牌已过期');
    }
    
    // 查找用户
    const user = users.get(tokenData.userId);
    
    if (!user) {
      throw new AuthenticationError('用户不存在');
    }
    
    // 生成新的访问令牌
    const newAccessToken = generateToken(user);
    
    // 生成新的刷新令牌（轮换令牌）
    const newRefreshToken = `refresh_${Date.now()}_${Math.random().toString(36).substr(2)}`;
    refreshTokens.set(newRefreshToken, {
      userId: user.id,
      createdAt: new Date(),
      expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    });
    
    // 删除旧的刷新令牌
    refreshTokens.delete(token);
    
    res.json({
      success: true,
      data: {
        token: newAccessToken,
        refreshToken: newRefreshToken,
      },
    });
    
  } catch (error) {
    next(error);
  }
};

// 登出
const logout = async (req, res, next) => {
  try {
    // 在实际应用中，应该将当前令牌加入黑名单
    // 这里简单返回成功
    
    res.json({
      success: true,
      message: '登出成功',
    });
    
  } catch (error) {
    next(error);
  }
};

// 获取当前用户信息
const getCurrentUser = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const user = users.get(userId);
    
    if (!user) {
      throw new NotFoundError('用户不存在');
    }
    
    res.json({
      success: true,
      data: {
        id: user.id,
        email: user.email,
        username: user.username,
        avatar: user.avatar,
        bio: user.bio,
        emailVerified: user.emailVerified,
        role: user.role,
        createdAt: user.createdAt,
      },
    });
    
  } catch (error) {
    next(error);
  }
};

// 更改密码
const changePassword = async (req, res, next) => {
  try {
    const { oldPassword, newPassword } = req.body;
    const userId = req.user.id;
    
    const user = users.get(userId);
    
    if (!user) {
      throw new NotFoundError('用户不存在');
    }
    
    // 验证旧密码
    const isOldPasswordValid = await bcrypt.compare(oldPassword, user.password);
    
    if (!isOldPasswordValid) {
      throw new ValidationError('旧密码不正确');
    }
    
    // 检查新密码是否与旧密码相同
    const isSamePassword = await bcrypt.compare(newPassword, user.password);
    
    if (isSamePassword) {
      throw new ValidationError('新密码不能与旧密码相同');
    }
    
    // 加密新密码
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(newPassword, saltRounds);
    
    // 更新用户密码
    user.password = hashedPassword;
    user.updatedAt = new Date().toISOString();
    
    users.set(userId, user);
    
    res.json({
      success: true,
      message: '密码修改成功',
    });
    
  } catch (error) {
    next(error);
  }
};

// 忘记密码
const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    
    // 查找用户
    let user = null;
    let userId = null;
    for (const [id, u] of users.entries()) {
      if (u.email === email) {
        user = u;
        userId = id;
        break;
      }
    }
    
    // 即使用户不存在，也返回相同的消息，防止邮箱枚举攻击
    if (!user) {
      return res.json({
        success: true,
        message: '如果该邮箱已注册，您将收到重置密码的邮件',
      });
    }
    
    // 生成密码重置令牌
    const resetToken = `reset_${Date.now()}_${Math.random().toString(36).substr(2)}`;
    passwordResetTokens.set(resetToken, {
      userId,
      createdAt: new Date(),
      expiresAt: new Date(Date.now() + 1 * 60 * 60 * 1000), // 1小时过期
    });
    
    // 在实际应用中，应该发送邮件
    // 这里返回令牌用于开发测试
    
    res.json({
      success: true,
      message: '如果该邮箱已注册，您将收到重置密码的邮件',
      data: process.env.NODE_ENV === 'development' ? {
        resetToken,
      } : undefined,
    });
    
  } catch (error) {
    next(error);
  }
};

// 重置密码
const resetPassword = async (req, res, next) => {
  try {
    const { token, newPassword } = req.body;
    
    const tokenData = passwordResetTokens.get(token);
    
    if (!tokenData) {
      throw new ValidationError('无效或已过期的重置令牌');
    }
    
    // 检查是否过期
    if (new Date() > tokenData.expiresAt) {
      passwordResetTokens.delete(token);
      throw new ValidationError('重置令牌已过期');
    }
    
    const user = users.get(tokenData.userId);
    
    if (!user) {
      throw new NotFoundError('用户不存在');
    }
    
    // 加密新密码
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(newPassword, saltRounds);
    
    // 更新用户密码
    user.password = hashedPassword;
    user.updatedAt = new Date().toISOString();
    
    users.set(tokenData.userId, user);
    
    // 删除使用过的令牌
    passwordResetTokens.delete(token);
    
    res.json({
      success: true,
      message: '密码重置成功',
    });
    
  } catch (error) {
    next(error);
  }
};

// 验证邮箱
const verifyEmail = async (req, res, next) => {
  try {
    const { token } = req.body;
    
    const tokenData = emailVerificationTokens.get(token);
    
    if (!tokenData) {
      throw new ValidationError('无效或已过期的验证令牌');
    }
    
    // 检查是否过期
    if (new Date() > tokenData.expiresAt) {
      emailVerificationTokens.delete(token);
      throw new ValidationError('验证令牌已过期');
    }
    
    const user = users.get(tokenData.userId);
    
    if (!user) {
      throw new NotFoundError('用户不存在');
    }
    
    // 更新邮箱验证状态
    user.emailVerified = true;
    user.updatedAt = new Date().toISOString();
    
    users.set(tokenData.userId, user);
    
    // 删除使用过的令牌
    emailVerificationTokens.delete(token);
    
    res.json({
      success: true,
      message: '邮箱验证成功',
    });
    
  } catch (error) {
    next(error);
  }
};

// 重新发送验证邮件
const resendVerificationEmail = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const user = users.get(userId);
    
    if (!user) {
      throw new NotFoundError('用户不存在');
    }
    
    if (user.emailVerified) {
      return res.json({
        success: true,
        message: '邮箱已经验证',
      });
    }
    
    // 生成新的验证令牌
    const verificationToken = `verify_${Date.now()}_${Math.random().toString(36).substr(2)}`;
    emailVerificationTokens.set(verificationToken, {
      userId,
      createdAt: new Date(),
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
    });
    
    // 在实际应用中，应该发送邮件
    
    res.json({
      success: true,
      message: '验证邮件已重新发送',
      data: process.env.NODE_ENV === 'development' ? {
        verificationToken,
      } : undefined,
    });
    
  } catch (error) {
    next(error);
  }
};

module.exports = {
  register,
  login,
  refreshToken,
  logout,
  getCurrentUser,
  changePassword,
  forgotPassword,
  resetPassword,
  verifyEmail,
  resendVerificationEmail,
};
