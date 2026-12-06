import { Router } from 'express';
import {
  login, register, refreshToken, logout, getCurrentUser, updatePreferences, completeOnboarding,
} from '../controllers/authController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.post('/login', login);
router.post('/register', register);
router.post('/refresh', refreshToken);
router.post('/logout', requireAuth, logout);
router.put('/preferences', requireAuth, updatePreferences);
router.put('/onboarding', requireAuth, completeOnboarding);
router.get('/me', requireAuth, getCurrentUser);
export default router;
