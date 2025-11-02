const Soha = require('../models/Soha');

// @desc    Barcha sohalarni olish
// @route   GET /api/sohalar
// @access  Public
exports.getSohalar = async (req, res) => {
  try {
    const sohalar = await Soha.find().sort('-createdAt');

    res.status(200).json({
      success: true,
      count: sohalar.length,
      data: sohalar
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server xatosi',
      error: error.message
    });
  }
};

// @desc    Bitta sohani olish
// @route   GET /api/sohalar/:id
// @access  Public
exports.getSoha = async (req, res) => {
  try {
    const soha = await Soha.findById(req.params.id);

    if (!soha) {
      return res.status(404).json({
        success: false,
        message: 'Soha topilmadi'
      });
    }

    res.status(200).json({
      success: true,
      data: soha
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server xatosi',
      error: error.message
    });
  }
};

// @desc    Yangi soha yaratish
// @route   POST /api/sohalar
// @access  Private/Admin
exports.createSoha = async (req, res) => {
  try {
    const { soha_nomi, soha_username } = req.body;

    if (!soha_nomi || !soha_username) {
      return res.status(400).json({
        success: false,
        message: 'Soha nomi va username kiritish shart'
      });
    }

    // Soha mavjudligini tekshirish
    const sohaExists = await Soha.findOne({ 
      $or: [{ soha_nomi }, { soha_username }] 
    });

    if (sohaExists) {
      return res.status(400).json({
        success: false,
        message: 'Bu soha nomi yoki username allaqachon mavjud'
      });
    }

    const soha = await Soha.create({
      soha_nomi,
      soha_username
    });

    res.status(201).json({
      success: true,
      message: 'Soha muvaffaqiyatli yaratildi',
      data: soha
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server xatosi',
      error: error.message
    });
  }
};

// @desc    Sohani yangilash
// @route   PUT /api/sohalar/:id
// @access  Private/Admin
exports.updateSoha = async (req, res) => {
  try {
    const { soha_nomi, soha_username } = req.body;

    const soha = await Soha.findById(req.params.id);

    if (!soha) {
      return res.status(404).json({
        success: false,
        message: 'Soha topilmadi'
      });
    }

    const updatedSoha = await Soha.findByIdAndUpdate(
      req.params.id,
      { soha_nomi, soha_username },
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      message: 'Soha muvaffaqiyatli yangilandi',
      data: updatedSoha
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server xatosi',
      error: error.message
    });
  }
};

// @desc    Sohani o'chirish
// @route   DELETE /api/sohalar/:id
// @access  Private/Admin
exports.deleteSoha = async (req, res) => {
  try {
    const soha = await Soha.findById(req.params.id);

    if (!soha) {
      return res.status(404).json({
        success: false,
        message: 'Soha topilmadi'
      });
    }

    await Soha.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Soha muvaffaqiyatli o\'chirildi',
      data: {}
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server xatosi',
      error: error.message
    });
  }
};
