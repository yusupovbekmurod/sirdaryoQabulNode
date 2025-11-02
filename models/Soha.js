const mongoose = require('mongoose');

const sohaSchema = new mongoose.Schema({
  soha_nomi: {
    type: String,
    required: [true, 'Soha nomi kiritish shart'],
    unique: true,
    trim: true,
    minlength: [3, 'Soha nomi kamida 3 ta belgidan iborat bo\'lishi kerak']
  },
  soha_username: {
    type: String,
    required: [true, 'Soha username kiritish shart'],
    unique: true,
    trim: true,
    minlength: [3, 'Soha username kamida 3 ta belgidan iborat bo\'lishi kerak']
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Soha', sohaSchema);
