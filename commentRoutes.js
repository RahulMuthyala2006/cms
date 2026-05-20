const express = require('express');
const router = express.Router();

const {
  createComplaint,
  getMyComplaints,
  getComplaintById,
  getAllComplaints,
  updateComplaintStatus
} = require('../controllers/complaintController');

const protect = require('../middleware/auth');
const admin = require('../middleware/admin');

// Create complaint
router.post('/', protect, createComplaint);

// Get logged-in user's complaints
router.get('/my', protect, getMyComplaints);

// Get all complaints (admin only)
router.get('/', protect, admin, getAllComplaints);

// Get one complaint by MongoDB ID
router.get('/:id', protect, getComplaintById);

// Update complaint status (admin only)
router.put('/:id/status', protect, admin, updateComplaintStatus);

module.exports = router;