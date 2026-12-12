const mongoose = require('mongoose');

const habitSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    name: {
      type: String,
      required: true,
      trim: true
    },
    description: {
      type: String,
      trim: true
    },
    category: {
      type: String,
      enum: [
        'Health',
        'Fitness',
        'Learning',
        'Productivity',
        'Personal Development',
        'Mindfulness',
        'Lifestyle',
        'Other'
      ],
      required: true
    },
    frequency: {
      type: String,
      enum: ['daily', 'weekly', 'selectedDays'],
      required: true
    },
    scheduledDays: {
      type: [Number],
      enum: [0, 1, 2, 3, 4, 5, 6],
      default: []
    },
    target: {
      type: Number,
      min: 0
    },
    targetUnit: {
      type: String,
      trim: true
    },
    startDate: {
      type: Date,
      required: true
    },
    status: {
      type: String,
      enum: ['active', 'paused', 'archived'],
      default: 'active',
      required: true
    }
  },
  {
    timestamps: true,
    strict: true
  }
);

habitSchema.index({ userId: 1, status: 1 });
habitSchema.index({ userId: 1, startDate: 1 });

module.exports = mongoose.model('Habit', habitSchema);
