const mongoose = require('mongoose');

const inventorySchema = new mongoose.Schema(
  {
    bloodGroup: {
      type: String,
      required: [true, 'Blood group is required'],
      enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'],
    },
    availableUnits: {
      type: Number,
      required: [true, 'Available units count is required'],
      default: 0,
      min: [0, 'Available units cannot be negative'],
    },
    location: {
      type: String,
      required: [true, 'Location or Blood Bank name is required'],
      trim: true,
    },
    lastUpdated: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

inventorySchema.index({ bloodGroup: 1, location: 1 }, { unique: true });
inventorySchema.index({ bloodGroup: 1 });
inventorySchema.index({ location: 1 });

module.exports = mongoose.model('Inventory', inventorySchema);
