const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: [true, 'Username kiritish shart'],
    unique: true,
    trim: true,
    minlength: [3, 'Username kamida 3 ta belgidan iborat bo\'lishi kerak']
  },
  phone: {
    type: String,
    required: [true, 'Telefon raqam kiritish shart'],
    unique: true,
    trim: true,
    match: [/^\+?[0-9]{9,15}$/, 'Telefon raqam formati noto\'g\'ri']
  },
  password: {
    type: String,
    required: [true, 'Parol kiritish shart'],
    minlength: [6, 'Parol kamida 6 ta belgidan iborat bo\'lishi kerak'],
    select: false
  },
  role: {
    type: String,
    enum: ['user', 'admin', 'superadmin'],
    default: 'user'
  },
  telegramId: {
    type: String,
    unique: true,
    sparse: true,
    index: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Parolni saqlashdan oldin hashlash
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) {
    return next();
  }
  
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Parolni tekshirish metodi
userSchema.methods.matchPassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
