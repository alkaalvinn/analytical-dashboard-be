const express = require('express');
const router = express.Router();
const usersController = require('../controllers/users/usersController');
const auth = require('../middleware/auth');

// Get all users (admin only)
router.get('/', auth, usersController.getAllUsers);

// Get user by ID
router.get('/:id', auth, usersController.getUserById);

// Update user profile
router.put('/profile', auth, usersController.updateProfile);

// Update user (admin only)
router.put('/:id', auth, usersController.updateUser);

// Delete user (admin only)
router.delete('/:id', auth, usersController.deleteUser);

// Get user statistics
router.get('/stats/overview', auth, usersController.getUserStats);

// Update user preferences
router.put('/preferences', auth, usersController.updatePreferences);

module.exports = router;