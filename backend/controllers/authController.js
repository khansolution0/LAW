import bcrypt from 'bcryptjs';
import { User } from '../models/index.js';
import { generateToken } from '../config/auth.js';

// Mock store for verification codes
const otpStore = new Map();

// @desc    Register a new user
// @route   POST /api/auth/signup
// @access  Public
export const signUp = async (req, res) => {
  const { name, email, password, cnic, mobile } = req.body;

  try {
    const userExists = await User.findOne({ email });

    if (userExists) {
      return res.status(400).json({ message: 'User already exists with this email' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      cnic,
      mobile,
      role: 'client', // Default is client
    });

    if (user) {
      res.status(201).json({
        _id: user._id,
        name: user.name,
        email: user.email,
        cnic: user.cnic,
        mobile: user.mobile,
        role: user.role,
        token: generateToken(user._id),
      });
    } else {
      res.status(400).json({ message: 'Invalid user data' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Auth user & get token
// @route   POST /api/auth/signin
// @access  Public
export const signIn = async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email });

    if (user && (await bcrypt.compare(password, user.password))) {
      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        cnic: user.cnic,
        mobile: user.mobile,
        role: user.role,
        token: generateToken(user._id),
      });
    } else {
      res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get user profile
// @route   GET /api/auth/me
// @access  Private
export const getMe = async (req, res) => {
  const user = await User.findById(req.user._id);

  if (user) {
    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      cnic: user.cnic,
      mobile: user.mobile,
      role: user.role,
    });
  } else {
    res.status(404).json({ message: 'User not found' });
  }
};

// @desc    Send Mock OTP for forgot password
// @route   POST /api/auth/forgot-password
// @access  Public
export const forgotPassword = async (req, res) => {
  const { email } = req.body;

  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: 'User not found with this email' });
    }

    // Generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    otpStore.set(email, otp);

    console.log(`[MOCK OTP] Verification code for ${email} is: ${otp}`);

    res.json({ message: 'Verification code sent to your registered email & mobile number.', mockOtp: otp });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Verify OTP and Reset Password
// @route   POST /api/auth/verify-otp
// @access  Public
export const verifyOtp = async (req, res) => {
  const { email, otp, newPassword } = req.body;

  try {
    const cachedOtp = otpStore.get(email);

    if (!cachedOtp || cachedOtp !== otp) {
      return res.status(400).json({ message: 'Invalid or expired OTP' });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    await User.findByIdAndUpdate(user._id, { password: hashedPassword });
    otpStore.delete(email);

    res.json({ message: 'Password has been reset successfully. You can now login.' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all users (Admin only)
// @route   GET /api/auth/users
// @access  Private/Admin
export const getUsers = async (req, res) => {
  try {
    const users = await User.find({});
    // Remove passwords before returning
    const safeUsers = users.map(user => {
      const { password, ...rest } = user.toObject ? user.toObject() : user;
      return rest;
    });
    res.json(safeUsers);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Google mock authentication
// @route   POST /api/auth/google-login
// @access  Public
export const googleLogin = async (req, res) => {
  const { name, email } = req.body;

  try {
    let user = await User.findOne({ email });

    if (!user) {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash('google_auth_123_dummy', salt);
      user = await User.create({
        name: name || 'Google User',
        email,
        password: hashedPassword,
        cnic: '00000-0000000-0',
        mobile: '0300-0000000',
        role: 'client'
      });
    }

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      cnic: user.cnic,
      mobile: user.mobile,
      role: user.role,
      token: generateToken(user._id),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
