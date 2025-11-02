const Murojaat = require('../models/Murojaat');
const ExcelJS = require('exceljs');

// @desc    Murojaatlar statistikasi
// @route   GET /api/statistika/murojaatlar
// @access  Private/Admin
exports.getMurojaatStatistika = async (req, res) => {
  try {
    // Umumiy murojaatlar soni
    const totalMurojaatlar = await Murojaat.countDocuments();

    // Statuslar bo'yicha murojaatlar soni
    const pendingCount = await Murojaat.countDocuments({ status: 'pending' });
    const rejectedCount = await Murojaat.countDocuments({ status: 'rejected' });
    const acceptedCount = await Murojaat.countDocuments({ status: 'accepted' });
    const answeredCount = await Murojaat.countDocuments({ status: 'answered' });

    // Foizlar hisoblash
    const calculatePercentage = (count, total) => {
      return total > 0 ? ((count / total) * 100).toFixed(2) : 0;
    };

    // Oxirgi 7 kun statistikasi
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const last7DaysCount = await Murojaat.countDocuments({
      createdAt: { $gte: sevenDaysAgo }
    });

    // Oxirgi 30 kun statistikasi
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const last30DaysCount = await Murojaat.countDocuments({
      createdAt: { $gte: thirtyDaysAgo }
    });

    // Bugungi murojaatlar
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayCount = await Murojaat.countDocuments({
      createdAt: { $gte: today }
    });

    const statistika = {
      umumiy: {
        jami: totalMurojaatlar,
        bugun: todayCount,
        oxirgi_7_kun: last7DaysCount,
        oxirgi_30_kun: last30DaysCount
      },
      statuslar: {
        kutilmoqda: {
          soni: pendingCount,
          foizi: calculatePercentage(pendingCount, totalMurojaatlar) + '%'
        },
        rad_etildi: {
          soni: rejectedCount,
          foizi: calculatePercentage(rejectedCount, totalMurojaatlar) + '%'
        },
        qabul_qilindi: {
          soni: acceptedCount,
          foizi: calculatePercentage(acceptedCount, totalMurojaatlar) + '%'
        },
        javob_berildi: {
          soni: answeredCount,
          foizi: calculatePercentage(answeredCount, totalMurojaatlar) + '%'
        }
      }
    };

    res.status(200).json({
      success: true,
      data: statistika
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server xatosi',
      error: error.message
    });
  }
};

// @desc    Barcha murojaatlarni Excel formatida yuklab olish
// @route   GET /api/statistika/export/all
// @access  Private/Admin
exports.exportAllMurojaatlar = async (req, res) => {
  try {
    const murojaatlar = await Murojaat.find()
      .populate('user_id', 'username phone')
      .sort('-createdAt');

    // Excel fayl yaratish
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Barcha Murojaatlar');

    // Ustun sarlavhalari
    worksheet.columns = [
      { header: '№', key: 'number', width: 5 },
      { header: 'Foydalanuvchi', key: 'username', width: 20 },
      { header: 'Telefon', key: 'phone', width: 15 },
      { header: 'Murojaat', key: 'murojaat', width: 50 },
      { header: 'Status', key: 'status', width: 15 },
      { header: 'Yaratilgan sana', key: 'createdAt', width: 20 },
      { header: 'Yangilangan sana', key: 'updatedAt', width: 20 }
    ];

    // Sarlavhani formatlash
    worksheet.getRow(1).font = { bold: true, size: 12 };
    worksheet.getRow(1).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF4472C4' }
    };
    worksheet.getRow(1).alignment = { vertical: 'middle', horizontal: 'center' };

    // Ma'lumotlarni qo'shish
    murojaatlar.forEach((murojaat, index) => {
      const row = worksheet.addRow({
        number: index + 1,
        username: murojaat.user_id?.username || 'N/A',
        phone: murojaat.user_id?.phone || 'N/A',
        murojaat: murojaat.murojaat,
        status: getStatusUzbek(murojaat.status),
        createdAt: new Date(murojaat.createdAt).toLocaleString('uz-UZ'),
        updatedAt: new Date(murojaat.updatedAt).toLocaleString('uz-UZ')
      });

      // Status bo'yicha rang berish
      const statusCell = row.getCell('status');
      switch (murojaat.status) {
        case 'pending':
          statusCell.fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: 'FFFFC000' }
          };
          break;
        case 'rejected':
          statusCell.fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: 'FFFF0000' }
          };
          statusCell.font = { color: { argb: 'FFFFFFFF' } };
          break;
        case 'accepted':
          statusCell.fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: 'FF92D050' }
          };
          break;
        case 'answered':
          statusCell.fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: 'FF00B050' }
          };
          statusCell.font = { color: { argb: 'FFFFFFFF' } };
          break;
      }
    });

    // Faylni buffer ga o'zgartirish
    const buffer = await workbook.xlsx.writeBuffer();

    // Response header
    const fileName = `Barcha_Murojaatlar_${new Date().toISOString().split('T')[0]}.xlsx`;
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);

    res.send(buffer);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Excel fayl yaratishda xatolik',
      error: error.message
    });
  }
};

// @desc    Status bo'yicha murojaatlarni Excel formatida yuklab olish
// @route   GET /api/statistika/export/:status
// @access  Private/Admin
exports.exportMurojaatByStatus = async (req, res) => {
  try {
    const { status } = req.params;

    // Status validatsiyasi
    const validStatuses = ['pending', 'rejected', 'accepted', 'answered'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Noto\'g\'ri status. pending, rejected, accepted yoki answered bo\'lishi kerak'
      });
    }

    const murojaatlar = await Murojaat.find({ status })
      .populate('user_id', 'username phone')
      .sort('-createdAt');

    if (murojaatlar.length === 0) {
      return res.status(404).json({
        success: false,
        message: `${getStatusUzbek(status)} statusida murojaatlar topilmadi`
      });
    }

    // Excel fayl yaratish
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet(`${getStatusUzbek(status)} Murojaatlar`);

    // Ustun sarlavhalari
    worksheet.columns = [
      { header: '№', key: 'number', width: 5 },
      { header: 'Foydalanuvchi', key: 'username', width: 20 },
      { header: 'Telefon', key: 'phone', width: 15 },
      { header: 'Murojaat', key: 'murojaat', width: 50 },
      { header: 'Yaratilgan sana', key: 'createdAt', width: 20 },
      { header: 'Yangilangan sana', key: 'updatedAt', width: 20 }
    ];

    // Sarlavhani formatlash
    worksheet.getRow(1).font = { bold: true, size: 12 };
    
    // Status bo'yicha sarlavha rangini belgilash
    let headerColor;
    switch (status) {
      case 'pending':
        headerColor = 'FFFFC000'; // Sariq
        break;
      case 'rejected':
        headerColor = 'FFFF0000'; // Qizil
        break;
      case 'accepted':
        headerColor = 'FF92D050'; // Yashil
        break;
      case 'answered':
        headerColor = 'FF00B050'; // To'q yashil
        break;
    }

    worksheet.getRow(1).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: headerColor }
    };
    
    if (status === 'rejected' || status === 'answered') {
      worksheet.getRow(1).font = { bold: true, size: 12, color: { argb: 'FFFFFFFF' } };
    }

    worksheet.getRow(1).alignment = { vertical: 'middle', horizontal: 'center' };

    // Ma'lumotlarni qo'shish
    murojaatlar.forEach((murojaat, index) => {
      worksheet.addRow({
        number: index + 1,
        username: murojaat.user_id?.username || 'N/A',
        phone: murojaat.user_id?.phone || 'N/A',
        murojaat: murojaat.murojaat,
        createdAt: new Date(murojaat.createdAt).toLocaleString('uz-UZ'),
        updatedAt: new Date(murojaat.updatedAt).toLocaleString('uz-UZ')
      });
    });

    // Statistika qo'shish (pastki qism)
    worksheet.addRow([]);
    const statsRow = worksheet.addRow(['STATISTIKA', '', '', '', '', '']);
    statsRow.font = { bold: true, size: 11 };
    statsRow.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFD9D9D9' }
    };

    worksheet.addRow(['Jami murojaatlar:', murojaatlar.length, '', '', '', '']);

    // Faylni buffer ga o'zgartirish
    const buffer = await workbook.xlsx.writeBuffer();

    // Response header
    const fileName = `${getStatusUzbek(status)}_Murojaatlar_${new Date().toISOString().split('T')[0]}.xlsx`;
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);

    res.send(buffer);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Excel fayl yaratishda xatolik',
      error: error.message
    });
  }
};

// Helper funksiya - Status o'zbekchaga
const getStatusUzbek = (status) => {
  const statusMap = {
    pending: 'Kutilmoqda',
    rejected: 'Rad etildi',
    accepted: 'Qabul qilindi',
    answered: 'Javob berildi'
  };
  return statusMap[status] || status;
};
