const mongoose = require('mongoose');

const habitLogSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    habitId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Habit',
      required: true
    },
    completionDate: {
      type: Date,
      required: true
    },
    completed: {
      type: Boolean,
      required: true
    },
    actualValue: {
      type: Number,
      min: 0
    },
    notes: {
      type: String,
      trim: true
    }
  },
  {
    timestamps: true,
    strict: true
  }
);

habitLogSchema.index({ habitId: 1, completionDate: 1 }, { unique: true });
habitLogSchema.index({ userId: 1, completionDate: 1 });
habitLogSchema.index({ habitId: 1, completed: 1 });

module.exports = mongoose.model('HabitLog', habitLogSchema);
