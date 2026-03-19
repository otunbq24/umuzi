const express = require('express');
const Activity = require('../models/Activity');
const User = require('../models/User');
const auth = require('../middleware/auth');

const router = express.Router();

// Community average emissions
router.get('/average', auth, async (req, res) => {
  try {
    const userCount = await User.countDocuments();
    if (userCount === 0) return res.json({ average: 0, userCount: 0 });

    const result = await Activity.aggregate([
      { $group: { _id: '$userId', total: { $sum: '$co2Amount' } } },
    ]);

    const totalAll = result.reduce((sum, r) => sum + r.total, 0);
    const average = parseFloat((totalAll / userCount).toFixed(2));

    res.json({ average, userCount });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get personalized insights & tips
router.get('/insights', auth, async (req, res) => {
  try {
    const activities = await Activity.find({ userId: req.userId });

    if (activities.length === 0) {
      return res.json({
        tips: ['Start logging your daily activities to get personalized insights!'],
        highestCategory: null,
        weeklyProgress: null,
      });
    }

    // Find highest emission category
    const byCategory = {};
    activities.forEach((a) => {
      byCategory[a.category] = (byCategory[a.category] || 0) + a.co2Amount;
    });
    const highestCategory = Object.entries(byCategory).sort(([, a], [, b]) => b - a)[0];

    // Weekly progress
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    const twoWeeksAgo = new Date();
    twoWeeksAgo.setDate(twoWeeksAgo.getDate() - 14);

    const thisWeek = activities.filter((a) => a.date >= weekAgo);
    const lastWeek = activities.filter((a) => a.date >= twoWeeksAgo && a.date < weekAgo);

    const thisWeekTotal = thisWeek.reduce((sum, a) => sum + a.co2Amount, 0);
    const lastWeekTotal = lastWeek.reduce((sum, a) => sum + a.co2Amount, 0);

    const weeklyChange = lastWeekTotal > 0
      ? parseFloat((((thisWeekTotal - lastWeekTotal) / lastWeekTotal) * 100).toFixed(1))
      : null;

    // Generate tips based on activity patterns
    const tips = generateTips(byCategory, activities);

    // Weekly goal progress
    const user = await User.findById(req.userId);
    const goalProgress = {
      goal: user.weeklyGoal,
      current: parseFloat(thisWeekTotal.toFixed(2)),
      percentage: parseFloat(((thisWeekTotal / user.weeklyGoal) * 100).toFixed(1)),
      onTrack: thisWeekTotal <= user.weeklyGoal,
    };

    res.json({
      highestCategory: { name: highestCategory[0], total: parseFloat(highestCategory[1].toFixed(2)) },
      weeklyChange,
      thisWeekTotal: parseFloat(thisWeekTotal.toFixed(2)),
      lastWeekTotal: parseFloat(lastWeekTotal.toFixed(2)),
      goalProgress,
      tips,
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

function generateTips(byCategory, activities) {
  const tips = [];

  const sorted = Object.entries(byCategory).sort(([, a], [, b]) => b - a);
  const highest = sorted[0]?.[0];

  if (highest === 'transport') {
    tips.push('🚌 Try public transport or carpooling to cut transport emissions by up to 75%.');
    tips.push('🚲 For short trips under 5km, cycling or walking produces zero emissions.');
    const hasFlights = activities.some((a) => a.activityType === 'flight');
    if (hasFlights) tips.push('✈️ One fewer flight per year can save over 1,000 kg of CO₂.');
  }

  if (highest === 'food') {
    tips.push('🥦 Replacing beef with plant-based protein can reduce food emissions by up to 90%.');
    tips.push('🍗 Switching from beef to chicken cuts CO₂ by about 75% per meal.');
    const hasBeef = activities.some((a) => a.activityType === 'beef');
    if (hasBeef) tips.push('🐄 Try having one meat-free day per week to start reducing your footprint.');
  }

  if (highest === 'energy') {
    tips.push('💡 Switching to LED bulbs and turning off unused devices can cut energy use by 20%.');
    tips.push('🌡️ Lowering your thermostat by 1°C can save up to 300 kg CO₂ per year.');
    tips.push('☀️ Consider renewable energy options for your home electricity.');
  }

  if (tips.length === 0) {
    tips.push('🌱 Great start! Keep logging activities to get more personalized tips.');
  }

  return tips;
}

module.exports = router;
