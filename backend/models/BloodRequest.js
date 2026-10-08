const mongoose = require('mongoose');

const bloodRequestSchema = new mongoose.Schema(
  {
    requesterId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Requester ID is required'],
    },
    bloodGroup: {
      type: String,
      required: [true, 'Blood group is required'],
      enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'],
    },
    unitsRequired: {
      type: Number,
      required: [true, 'Number of units required is mandatory'],
      min: [1, 'At least 1 unit is required'],
    },
    hospitalName: {
      type: String,
      required: [true, 'Hospital name is required'],
      trim: true,
    },
    location: {
      type: String,
      required: [true, 'Location is required'],
      trim: true,
    },
    urgency: {
      type: String,
      enum: ['Normal', 'Urgent', 'Emergency'],
      default: 'Normal',
    },
    requiredDate: {
      type: Date,
      required: [true, 'Required date is mandatory'],
    },
    contactNumber: {
      type: String,
      required: [true, 'Contact number is required'],
      trim: true,
    },
    reason: {
      type: String,
      required: [true, 'Reason or medical diagnosis is required'],
      trim: true,
    },
    status: {
      type: String,
      enum: ['Pending', 'Approved', 'Fulfilled', 'Cancelled', 'Rejected'],
      default: 'Pending',
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
bloodRequestSchema.index({ bloodGroup: 1, location: 1 });
bloodRequestSchema.index({ status: 1, urgency: 1 });
bloodRequestSchema.index({ requesterId: 1, createdAt: -1 });

module.exports = mongoose.model('BloodRequest', bloodRequestSchema);
