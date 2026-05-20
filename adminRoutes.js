const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const admin = require("../middleware/admin");

const {
  getAllComplaints,
  updateComplaintStatus
} = require("../controllers/adminController");

router.get("/complaints", auth, admin, getAllComplaints);
router.put("/complaints/:id/status", auth, admin, updateComplaintStatus);

module.exports = router;//adminRoutes.js