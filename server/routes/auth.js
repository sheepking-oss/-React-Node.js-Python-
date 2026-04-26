const express = require('express');
const { body } = require('express-validator');
const router = express.Router();

const authController = require('../controllers/authController');
const { validate } = require('../middleware/validator');
const { authenticateToken } = require('../middleware/auth');

// 用户注册
router.post('/register',
  [
    body('email').isEmail().withMessage('请输入有效的邮箱地址').normalizeEmail(),
    body('password').isLength({ min: 6 }).withMessage('密码至少需要6个字符'),
    body('username').isLength({ min: 3, max: 20 }).withMessage('用户名需要3-20个字符'),
  ],
  validate,
  authController.register
);

// 用户登录
router.post('/login',
  [
    body('email').isEmail().withMessage('请输入有效的邮箱地址').normalizeEmail(),
    body('password').notEmpty().withMessage('密码不能为空'),
  ],
  validate,
  authController.login
);

// 刷新 Token
router.post('/refresh',
  [
    body('refreshToken').notEmpty().withMessage('刷新令牌不能为空'),
  ],
  validate,
  authController.refreshToken
);

// 登出
router.post('/logout',
  authenticateToken,
  authController.logout
);

// 获取当前用户信息
router.get('/me',
  authenticateToken,
  authController.getCurrentUser
);

// 更改密码
router.post('/change-password',
  authenticateToken,
  [
    body('oldPassword').notEmpty().withMessage('旧密码不能为空'),
    body('newPassword').isLength({ min: 6 }).withMessage('新密码至少需要6个字符'),
  ],
  validate,
  authController.changePassword
);

// 忘记密码
router.post('/forgot-password',
  [
    body('email').isEmail().withMessage('请输入有效的邮箱地址').normalizeEmail(),
  ],
  validate,
  authController.forgotPassword
);

// 重置密码
router.post('/reset-password',
  [
    body('token').notEmpty().withMessage('重置令牌不能为空'),
    body('newPassword').isLength({ min: 6 }).withMessage('新密码至少需要6个字符'),
  ],
  validate,
  authController.resetPassword
);

// 验证邮箱
router.post('/verify-email',
  [
    body('token').notEmpty().withMessage('验证令牌不能为空'),
  ],
  validate,
  authController.verifyEmail
);

// 重新发送验证邮件
router.post('/resend-verification',
  authenticateToken,
  authController.resendVerificationEmail
);

module.exports = router;
