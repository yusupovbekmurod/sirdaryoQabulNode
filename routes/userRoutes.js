const express = require('express');
const router = express.Router();
const {
  getUsers,
  getUser,
  updateUser,
  deleteUser
} = require('../controllers/userController');
const { protect, authorize } = require('../middleware/auth');

// Barcha routelar himoyalangan
router.use(protect);

router.route('/')
  .get(authorize('admin', 'superadmin'), getUsers);

router.route('/:id')
  .get(getUser)
  .put(updateUser)
  .delete(authorize('admin', 'superadmin'), deleteUser);

module.exports = router;
