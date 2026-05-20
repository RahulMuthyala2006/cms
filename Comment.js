const mongoose = require('mongoose');

const commentSchema = new mongoose.Schema(
  {
    complaintId: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      'Complaint',
      required: [true, 'Complaint ID is required']
    },
    postedBy: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      'User',
      required: [true, 'User is required']
    },
    message: {
      type:     String,
      required: [true, 'Message cannot be empty'],
      trim:     true
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Comment', commentSchema);