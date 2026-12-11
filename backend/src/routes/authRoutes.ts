import { Router } from 'express';
import { login, register, getMe, logout, getUsers, updateUserApproval } from '../controllers/authController';
import { protect, restrictTo } from '../middleware/authMiddleware';

const router = Router();

router.post('/register', register);
router.post('/login', login);
router.get('/me', protect, getMe);
router.post('/logout', protect, logout);
router.get('/users', protect, restrictTo('Admin'), getUsers);
router.put('/users/:id/approval', protect, restrictTo('Admin'), updateUserApproval);

export default router;
