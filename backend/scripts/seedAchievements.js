const mongoose = require('mongoose');
const connectDatabase = require('../src/config/database');
const Achievement = require('../src/models/Achievement');

const achievements = [
  {
    code: 'FIRST_STEP',
    name: 'First Step',
    description: 'Complete your first habit check-in.',
    category: 'milestone',
    icon: 'check-circle',
    criteria: { type: 'completions', threshold: 1 },
    points: 10,
    isActive: true
  },
  {
    code: 'GETTING_STARTED',
    name: 'Getting Started',
    description: 'Complete five total habit check-ins.',
    category: 'milestone',
    icon: 'flag',
    criteria: { type: 'completions', threshold: 5 },
    points: 25,
    isActive: true
  },
  {
    code: 'SEVEN_DAY_WARRIOR',
    name: '7-Day Warrior',
    description: 'Reach a seven-day current or longest streak.',
    category: 'streak',
    icon: 'flame',
    criteria: { type: 'streak', threshold: 7 },
    points: 50,
    isActive: true
  },
  {
    code: 'CONSISTENCY_PRO',
    name: 'Consistency Pro',
    description: 'Reach a thirty-day current or longest streak.',
    category: 'streak',
    icon: 'award',
    criteria: { type: 'streak', threshold: 30 },
    points: 100,
    isActive: true
  },
  {
    code: 'PERFECT_WEEK',
    name: 'Perfect Week',
    description: 'Complete every scheduled habit for one complete calendar week.',
    category: 'consistency',
    icon: 'calendar-check',
    criteria: { type: 'perfectWeek', threshold: 1 },
    points: 75,
    isActive: true
  },
  {
    code: 'GOAL_CRUSHER',
    name: 'Goal Crusher',
    description: 'Reach 100 total habit completions.',
    category: 'milestone',
    icon: 'target',
    criteria: { type: 'completions', threshold: 100 },
    points: 150,
    isActive: true
  },
  {
    code: 'HABIT_MASTER',
    name: 'Habit Master',
    description: 'Reach 250 total habit completions.',
    category: 'milestone',
    icon: 'trophy',
    criteria: { type: 'completions', threshold: 250 },
    points: 250,
    isActive: true
  }
];

async function seedAchievements() {
  await connectDatabase();

  try {
    const operations = achievements.map((achievement) => ({
      updateOne: {
        filter: { code: achievement.code },
        update: { $set: achievement },
        upsert: true
      }
    }));

    await Achievement.bulkWrite(operations);
    console.log(`Seeded ${achievements.length} achievement definitions.`);
  } finally {
    await mongoose.disconnect();
  }
}

seedAchievements().catch((error) => {
  console.error('Failed to seed achievements.', error);
  process.exitCode = 1;
});
