//complaintRoutes.js

const express = require('express');

const router = express.Router();

const complaintController = require('../controllers/complaintController');

const protect = require('../middleware/auth');

// 1. POST - Create a complaint

router.post('/', protect, complaintController.createComplaint);

// 2. GET - Specific user complaints

router.get('/my', protect, complaintController.getMyComplaints);

// 3. GET - All complaints

router.get('/', protect, complaintController.getComplaints);

// 4. GET - Single complaint by ID

router.get('/:id', protect, complaintController.getComplaintById);

module.exports = router;