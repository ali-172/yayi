const express = require('express');
const router = express.Router();
const activityController = require('../controllers/activityController');
const { authenticate: auth } = require('../middleware/auth'); 

// Public routes (for mini program)
router.get('/', activityController.getActivityList);
router.get('/:id', activityController.getActivityDetail);

// Protected routes (for admin)
router.post('/', auth, activityController.createActivity);
router.put('/:id', auth, activityController.updateActivity);
router.delete('/:id', auth, activityController.deleteActivity);

module.exports = router;

