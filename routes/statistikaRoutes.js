const express = require('express');
const router = express.Router();
const {
  getMurojaatStatistika,
  exportAllMurojaatlar,
  exportMurojaatByStatus
} = require('../controllers/statistikaController');
const { protect, authorize } = require('../middleware/auth');

// Barcha routelar himoyalangan va faqat admin/superadmin uchun
router.use(protect);
router.use(authorize('admin', 'superadmin'));

// Statistika
router.get('/murojaatlar', getMurojaatStatistika);

// Excel export
router.get('/export/all', exportAllMurojaatlar);
router.get('/export/:status', exportMurojaatByStatus);

module.exports = router;
