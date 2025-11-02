const mongoose = require('mongoose');

const murojaatSchema = new mongoose.Schema({
  murojaat: {
    type: String,
    required: [true, 'Murojaat matni kiritish shart'],
    trim: true,
    minlength: [10, 'Murojaat kamida 10 ta belgidan iborat bo\'lishi kerak']
  },
  user_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID kiritish shart']
  },
  status: {
    type: String,
    enum: ['pending', 'rejected', 'accepted', 'answered'],
    default: 'pending'
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Update vaqtida updatedAt ni yangilash
murojaatSchema.pre('findOneAndUpdate', function(next) {
  this.set({ updatedAt: Date.now() });
  next();
});

module.exports = mongoose.model('Murojaat', murojaatSchema);
