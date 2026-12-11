const mongoose = require('mongoose');

const userAchievementSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    achievementId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Achievement',
      required: true
    },
    unlockedAt: {
      type: Date
    },
    progress: {
      type: Number,
      min: 0,
      max: 100,
      default: 0,
      required: true
    },
    status: {
      type: String,
      enum: ['locked', 'unlocked'],
      default: 'locked',
      required: true
    }
  },
  {
    timestamps: true,
    strict: true
  }
);

userAchievementSchema.index({ userId: 1, achievementId: 1 }, { unique: true });

module.exports = mongoose.model('UserAchievement', userAchievementSchema);
