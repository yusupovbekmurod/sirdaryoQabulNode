const express = require('express');
const router = express.Router();
const {
  getSohalar,
  getSoha,
  createSoha,
  updateSoha,
  deleteSoha
} = require('../controllers/sohaController');
const { protect, authorize } = require('../middleware/auth');

// Public routes
router.route('/')
  .get(getSohalar);

router.route('/:id')
  .get(getSoha);

// Protected routes - faqat admin va superadmin
router.use(protect);
router.use(authorize('admin', 'superadmin'));

router.route('/')
  .post(createSoha);

router.route('/:id')
  .put(updateSoha)
  .delete(deleteSoha);

module.exports = router;
