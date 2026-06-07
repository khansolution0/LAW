import express from 'express';
import { signUp, signIn, getMe, forgotPassword, verifyOtp, getUsers, googleLogin } from '../controllers/authController.js';
import { protect, admin } from '../config/auth.js';

const router = express.Router();

router.post('/signup', signUp);
router.post('/signin', signIn);
router.post('/google-login', googleLogin);
router.post('/forgot-password', forgotPassword);
router.post('/verify-otp', verifyOtp);
router.get('/me', protect, getMe);
router.get('/users', protect, admin, getUsers);

export default router;
