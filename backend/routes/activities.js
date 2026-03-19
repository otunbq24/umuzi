const express = require('express');
const Activity = require('../models/Activity');
const auth = require('../middleware/auth');

const router = express.Router();

// Emission factors (kg CO2 per unit)
const EMISSION_FACTORS = {
  transport: {
    car_travel: { factor: 0.21, unit: 'km' },
    bus_travel: { factor: 0.089, unit: 'km' },
    train_travel: { factor: 0.041, unit: 'km' },
    flight: { factor: 0.255, unit: 'km' },
    cycling: { factor: 0, unit: 'km' },
  },
  food: {
    beef: { factor: 27, unit: 'kg' },
    chicken: { factor: 6.9, unit: 'kg' },
    fish: { factor: 6.1, unit: 'kg' },
    dairy: { factor: 3.2, unit: 'kg' },
    vegetables: { factor: 2, unit: 'kg' },
  },
  energy: {
    electricity: { factor: 0.5, unit: 'kWh' },
    natural_gas: { factor: 2.0, unit: 'm³' },
    water_heating: { factor: 0.15, unit: 'litres' },
    streaming: { factor: 0.036, unit: 'hours' },
  },
};

// Get emission factors
router.get('/emission-factors', (req, res) => {
  res.json(EMISSION_FACTORS);
});

// Create activity
router.post('/', auth, async (req, res) => {
  try {
    const { category, activityType, quantity, date } = req.body;

    if (!category || !activityType || quantity == null) {
      return res.status(400).json({ message: 'category, activityType and quantity are required' });
    }

    const factors = EMISSION_FACTORS[category];
    if (!factors || !factors[activityType]) {
      return res.status(400).json({ message: 'Invalid category or activity type' });
    }

    const { factor, unit } = factors[activityType];
    const co2Amount = parseFloat((quantity * factor).toFixed(2));

    const activity = new Activity({
      userId: req.userId,
      category,
      activityType,
      quantity,
      unit,
      co2Amount,
      date: date || new Date(),
    });
    await activity.save();

    res.status(201).json(activity);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get user activities (with optional category filter and date range)
router.get('/', auth, async (req, res) => {
  try {
    const { category, startDate, endDate } = req.query;
    const filter = { userId: req.userId };

    if (category) filter.category = category;
    if (startDate || endDate) {
      filter.date = {};
      if (startDate) filter.date.$gte = new Date(startDate);
      if (endDate) filter.date.$lte = new Date(endDate);
    }

    const activities = await Activity.find(filter).sort({ date: -1 });
    res.json(activities);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get summary stats
router.get('/summary', auth, async (req, res) => {
  try {
    const activities = await Activity.find({ userId: req.userId });

    const totalCo2 = activities.reduce((sum, a) => sum + a.co2Amount, 0);

    const byCategory = {};
    activities.forEach((a) => {
      byCategory[a.category] = (byCategory[a.category] || 0) + a.co2Amount;
    });

    // Weekly summary (last 7 days)
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    const weeklyActivities = activities.filter((a) => a.date >= weekAgo);
    const weeklyTotal = weeklyActivities.reduce((sum, a) => sum + a.co2Amount, 0);

    // Top emission activities
    const byType = {};
    activities.forEach((a) => {
      const key = `${a.category}:${a.activityType}`;
      byType[key] = (byType[key] || 0) + a.co2Amount;
    });
    const topEmitters = Object.entries(byType)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5)
      .map(([key, total]) => {
        const [category, activityType] = key.split(':');
        return { category, activityType, total: parseFloat(total.toFixed(2)) };
      });

    // Daily totals for chart (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const dailyTotals = {};
    activities
      .filter((a) => a.date >= thirtyDaysAgo)
      .forEach((a) => {
        const day = a.date.toISOString().split('T')[0];
        dailyTotals[day] = (dailyTotals[day] || 0) + a.co2Amount;
      });

    // Streak (consecutive days with logged activities)
    const activityDays = [...new Set(activities.map((a) => a.date.toISOString().split('T')[0]))].sort().reverse();
    let streak = 0;
    const today = new Date().toISOString().split('T')[0];
    let checkDate = new Date(today);
    for (const day of activityDays) {
      const expected = checkDate.toISOString().split('T')[0];
      if (day === expected) {
        streak++;
        checkDate.setDate(checkDate.getDate() - 1);
      } else {
        break;
      }
    }

    res.json({
      totalCo2: parseFloat(totalCo2.toFixed(2)),
      weeklyTotal: parseFloat(weeklyTotal.toFixed(2)),
      byCategory,
      topEmitters,
      dailyTotals,
      streak,
      activityCount: activities.length,
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete activity
router.delete('/:id', auth, async (req, res) => {
  try {
    const activity = await Activity.findOneAndDelete({ _id: req.params.id, userId: req.userId });
    if (!activity) return res.status(404).json({ message: 'Activity not found' });
    res.json({ message: 'Activity deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
