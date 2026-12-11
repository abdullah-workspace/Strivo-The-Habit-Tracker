const mongoose = require('mongoose');

const achievementSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: true,
      uppercase: true,
      trim: true
    },
    name: {
      type: String,
      required: true,
      trim: true
    },
    description: {
      type: String,
      required: true,
      trim: true
    },
    category: {
      type: String,
      enum: ['milestone', 'streak', 'consistency'],
      required: true
    },
    icon: {
      type: String,
      required: true,
      trim: true
    },
    criteria: {
      type: mongoose.Schema.Types.Mixed,
      required: true
    },
    points: {
      type: Number,
      min: 0,
      required: true
    },
    isActive: {
      type: Boolean,
      default: true,
      required: true
    }
  },
  {
    timestamps: true,
    strict: true
  }
);

achievementSchema.index({ code: 1 }, { unique: true });

module.exports = mongoose.model('Achievement', achievementSchema);
