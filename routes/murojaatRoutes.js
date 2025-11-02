const express = require('express');
const router = express.Router();
const {
  getMurojaatlar,
  getMurojaat,
  createMurojaat,
  updateMurojaat,
  deleteMurojaat
} = require('../controllers/murojaatController');
const { protect } = require('../middleware/auth');

// Barcha routelar himoyalangan
router.use(protect);

router.route('/')
  .get(getMurojaatlar)
  .post(createMurojaat);

router.route('/:id')
  .get(getMurojaat)
  .put(updateMurojaat)
  .delete(deleteMurojaat);

module.exports = router;
