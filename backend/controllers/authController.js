const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const generateToken = (userId) => {
  const secret = process.env.JWT_SECRET || 'fallback_secret_for_development_purposes_only';
  return jwt.sign({ id: userId }, secret, { expiresIn: '7d' });
};

// @route   POST /auth/register
// @desc    Register a new user
exports.register = async (req, res) => {
  const { username, email, password } = req.body;

  // Simple validation
  if (!username || !email || !password) {
    return res.status(400).json({ success: false, message: 'Please enter all fields' });
  }

  try {
    // Check if user exists
    let user = await User.findOne({ email });
    if (user) {
      return res.status(400).json({ success: false, message: 'A user with this email already exists' });
    }

    user = await User.findOne({ username });
    if (user) {
      return res.status(400).json({ success: false, message: 'Username is already taken' });
    }

    // Encrypt password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create user
    const newUser = await User.create({
      username,
      email,
      password: hashedPassword
    });

    const token = generateToken(newUser.id || newUser._id);

    res.status(201).json({
      success: true,
      token,
      user: {
        id: newUser.id || newUser._id,
        username: newUser.username,
        email: newUser.email
      }
    });
  } catch (err) {
    console.error('Registration error:', err.message);
    res.status(500).json({ success: false, message: 'Server error during registration' });
  }
};

// @route   POST /auth/login
// @desc    Authenticate user & get token
exports.login = async (req, res) => {
  const { email, password } = req.body;

  // Simple validation
  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Please enter all fields' });
  }

  try {
    // Check user by email
    let user = await User.findOne({ email });
    
    // If not found by email, try searching by username
    if (!user) {
      user = await User.findOne({ username: email });
    }

    if (!user) {
      return res.status(400).json({ success: false, message: 'Invalid credentials' });
    }

    // Validate password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ success: false, message: 'Invalid credentials' });
    }

    const token = generateToken(user.id || user._id);

    res.json({
      success: true,
      token,
      user: {
        id: user.id || user._id,
        username: user.username,
        email: user.email
      }
    });
  } catch (err) {
    console.error('Login error:', err.message);
    res.status(500).json({ success: false, message: 'Server error during authentication' });
  }
};

// @route   GET /auth/me
// @desc    Get user info using current token
exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    res.json({
      success: true,
      user: {
        id: user.id || user._id,
        username: user.username,
        email: user.email
      }
    });
  } catch (err) {
    console.error('Get user info error:', err.message);
    res.status(500).json({ success: false, message: 'Server error fetching user details' });
  }
};
