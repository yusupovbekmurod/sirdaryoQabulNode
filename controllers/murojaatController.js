const Murojaat = require("../models/Murojaat");
// @desc    Murojaatlarni olish (status bo'yicha filter va 1talik paginatsiya bilan)
// @route   GET /api/murojaatlar?status=pending&page=2
// @access  Private
exports.getMurojaatlar = async (req, res) => {
  try {
    const { status, page = 1 } = req.query; // ?status=pending&page=2
    const limit = 1; // faqat 1ta murojaat qaytaradi (bot uchun qulay)
    const skip = (page - 1) * limit;

    let filter = {};

    // Foydalanuvchi roli bo‘yicha filter
    if (req.user.role === "user") {
      filter.user_id = req.user.id;
    }

    // Status bo‘yicha filter (ixtiyoriy)
    if (status) {
      filter.status = status;
    }

    // So‘rov
    const murojaatlar = await Murojaat.find(filter)
      .populate("user_id", "username phone")
      .sort("-createdAt")
      .skip(skip)
      .limit(limit);

    // Umumiy sonini hisoblash (paginatsiya uchun)
    const total = await Murojaat.countDocuments(filter);
    const totalPages = Math.ceil(total / limit);

    res.status(200).json({
      success: true,
      page: Number(page),
      totalPages,
      count: murojaatlar.length,
      data: murojaatlar,
      hasNext: page < totalPages,
      hasPrev: page > 1,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Server xatosi",
      error: error.message,
    });
  }
};

// @desc    Bitta murojaatni olish
// @route   GET /api/murojaatlar/:id
// @access  Private
exports.getMurojaat = async (req, res) => {
  try {
    const murojaat = await Murojaat.findById(req.params.id).populate(
      "user_id",
      "username phone"
    );

    if (!murojaat) {
      return res.status(404).json({
        success: false,
        message: "Murojaat topilmadi",
      });
    }

    // Foydalanuvchi faqat o'z murojaatini ko'rishi mumkin
    if (
      murojaat.user_id._id.toString() !== req.user.id &&
      req.user.role === "user"
    ) {
      return res.status(403).json({
        success: false,
        message: "Bu murojaatni ko'rish uchun ruxsat yo'q",
      });
    }

    res.status(200).json({
      success: true,
      data: murojaat,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server xatosi",
      error: error.message,
    });
  }
};

// @desc    Yangi murojaat yaratish
// @route   POST /api/murojaatlar
// @access  Private
exports.createMurojaat = async (req, res) => {
  try {
    const { murojaat } = req.body;

    if (!murojaat) {
      return res.status(400).json({
        success: false,
        message: "Murojaat matni kiritish shart",
      });
    }

    const newMurojaat = await Murojaat.create({
      murojaat,
      user_id: req.user.id,
      status: "pending",
    });

    const populatedMurojaat = await Murojaat.findById(newMurojaat._id).populate(
      "user_id",
      "username phone"
    );

    res.status(201).json({
      success: true,
      message: "Murojaat muvaffaqiyatli yaratildi",
      data: populatedMurojaat,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server xatosi",
      error: error.message,
    });
  }
};

// @desc    Murojaatni yangilash
// @route   PUT /api/murojaatlar/:id
// @access  Private
exports.updateMurojaat = async (req, res) => {
  try {
    const { murojaat, status } = req.body;

    let murojaatDoc = await Murojaat.findById(req.params.id);

    if (!murojaatDoc) {
      return res.status(404).json({
        success: false,
        message: "Murojaat topilmadi",
      });
    }

    // User faqat o'z murojaatini va faqat murojaat matnini o'zgartirishi mumkin
    if (req.user.role === "user") {
      if (murojaatDoc.user_id.toString() !== req.user.id) {
        return res.status(403).json({
          success: false,
          message: "Bu murojaatni tahrirlash uchun ruxsat yo'q",
        });
      }

      // User status o'zgartira olmaydi
      if (status) {
        return res.status(403).json({
          success: false,
          message: "Status o'zgartirish uchun ruxsat yo'q",
        });
      }
    }

    const updateData = {};
    if (murojaat) updateData.murojaat = murojaat;
    if (status && ["admin", "superadmin"].includes(req.user.role)) {
      updateData.status = status;
    }

    const updatedMurojaat = await Murojaat.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    ).populate("user_id", "username phone");

    res.status(200).json({
      success: true,
      message: "Murojaat muvaffaqiyatli yangilandi",
      data: updatedMurojaat,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server xatosi",
      error: error.message,
    });
  }
};

// @desc    Murojaatni o'chirish
// @route   DELETE /api/murojaatlar/:id
// @access  Private
exports.deleteMurojaat = async (req, res) => {
  try {
    const murojaat = await Murojaat.findById(req.params.id);

    if (!murojaat) {
      return res.status(404).json({
        success: false,
        message: "Murojaat topilmadi",
      });
    }

    // User faqat o'z murojaatini o'chirishi mumkin
    if (
      murojaat.user_id.toString() !== req.user.id &&
      req.user.role === "user"
    ) {
      return res.status(403).json({
        success: false,
        message: "Bu murojaatni o'chirish uchun ruxsat yo'q",
      });
    }

    await Murojaat.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: "Murojaat muvaffaqiyatli o'chirildi",
      data: {},
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server xatosi",
      error: error.message,
    });
  }
};
