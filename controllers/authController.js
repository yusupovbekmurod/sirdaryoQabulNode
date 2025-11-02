const jwt = require('jsonwebtoken');
const User = require('../models/User');

// JWT token yaratish
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE
  });
};

// @desc    Register yangi foydalanuvchi
// @route   POST /api/auth/register
// @access  Public
exports.register = async (req, res) => {
  try {
    const { username, phone, password, telegramId } = req.body;

    // Validatsiya
    if (!username || !phone || !password) {
      return res.status(400).json({
        success: false,
        message: 'Iltimos barcha maydonlarni to\'ldiring'
      });
    }

    // Foydalanuvchi mavjudligini tekshirish
    const userExists = await User.findOne({ $or: [{ username }, { phone }] });
    
    if (userExists) {
   return res.status(400).json({
        success: false,
        message: 'Bu username yoki telefon raqam allaqachon mavjud'
      });
    }

    // Yangi foydalanuvchi yaratish
    const userData = {
      username,
      phone,
      password
    };

    if (telegramId) {
      userData.telegramId = telegramId;
    }

    const user = await User.create(userData);

   
    // Token yaratish
    const token = generateToken(user._id);

    res.status(201).json({
      success: true,
      message: 'Foydalanuvchi muvaffaqiyatli ro\'yxatdan o\'tdi',
      data: {
        _id: user._id,
        username: user.username,
        phone: user.phone,
        role: user.role,
        telegramId: user.telegramId,
        token
      }
    });
  } catch (error) {
    console.error('❌ Register xatosi:', error);
    res.status(500).json({
      success: false,
      message: 'Server xatosi',
      error: error.message
    });
  }
};

// @desc    Login foydalanuvchi
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res) => {
  try {
    const { phone, password } = req.body;

    // Validatsiya
    if (!phone || !password) {
      return res.status(400).json({
        success: false,
        message: 'Telefon raqam va parolni kiriting'
      });
    }

    // Foydalanuvchini topish (parol bilan birga)
    const user = await User.findOne({ phone }).select('+password');

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Telefon raqam yoki parol noto\'g\'ri'
      });
    }

    // Parolni tekshirish
    const isPasswordMatch = await user.matchPassword(password);

    if (!isPasswordMatch) {
      return res.status(401).json({
        success: false,
        message: 'Telefon raqam yoki parol noto\'g\'ri'
      });
    }

    // Token yaratish (6 oylik)
    const token = generateToken(user._id);

    res.status(200).json({
      success: true,
      message: 'Tizimga muvaffaqiyatli kirildi',
      data: {
        _id: user._id,
        username: user.username,
        phone: user.phone,
        role: user.role,
        token
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server xatosi',
      error: error.message
    });
  }
};

// @desc    Hozirgi foydalanuvchi ma'lumotlarini olish
// @route   GET /api/auth/me
// @access  Private
exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    res.status(200).json({
      success: true,
      data: user
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server xatosi',
      error: error.message
    });
  }
};
