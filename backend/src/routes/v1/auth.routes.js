const express = require('express');
const router = express.Router();
const authController = require('../../controllers/auth.controller');
const { validate } = require('../../middleware/validate');
const { authenticate } = require('../../middleware/auth');
const { authLimiter } = require('../../middleware/rateLimiter');
const {
  registerSchema,
  loginSchema,
  refreshSchema,
} = require('../../validations/auth.validation');
const { authorize } = require('../../middleware/auth');

router.post('/register', authLimiter, validate(registerSchema), authController.register);
router.post('/login', authLimiter, validate(loginSchema), authController.login);
router.post('/refresh', validate(refreshSchema), authController.refresh);

router.post('/logout', authenticate, authController.logout);
router.get('/me', authenticate, authController.getMe);

router.get('/users', authenticate, authorize('ADMIN'), authController.getAllUsers);
router.patch('/users/:id/role', authenticate, authorize('ADMIN'), authController.updateUserRole);

module.exports = router;
