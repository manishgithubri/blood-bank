const mongoose = require('mongoose');

const donationSchema = new mongoose.Schema(
  {
    donorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Donor',
      required: [true, 'Donor ID is required for a donation record'],
    },
    requestId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'BloodRequest',
      default: null,
    },
    bloodGroup: {
      type: String,
      required: [true, 'Blood group is required'],
      enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'],
    },
    units: {
      type: Number,
      default: 1,
      min: [1, 'Donation must be at least 1 unit'],
    },
    donationDate: {
      type: Date,
      default: Date.now,
    },
    hospitalName: {
      type: String,
      required: [true, 'Hospital / Blood Center name is required'],
      trim: true,
    },
    status: {
      type: String,
      enum: ['Scheduled', 'Completed', 'Cancelled'],
      default: 'Completed',
    },
  },
  {
    timestamps: true,
  }
);

donationSchema.index({ donorId: 1, donationDate: -1 });
donationSchema.index({ bloodGroup: 1, status: 1 });
donationSchema.index({ donationDate: -1 });

module.exports = mongoose.model('Donation', donationSchema);
