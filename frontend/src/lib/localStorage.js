import { calculateCO2 } from './emissionFactors';

const STORAGE_KEY = 'footprint_activities';

export function getLocalActivities() {
  if (typeof window === 'undefined') return [];
  const data = localStorage.getItem(STORAGE_KEY);
  return data ? JSON.parse(data) : [];
}

export function saveLocalActivity(activity) {
  const activities = getLocalActivities();
  const newActivity = {
    ...activity,
    _id: crypto.randomUUID(),
    co2Amount: calculateCO2(activity.category, activity.activityType, activity.quantity),
    date: activity.date || new Date().toISOString(),
    createdAt: new Date().toISOString(),
  };
  activities.unshift(newActivity);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(activities));
  return newActivity;
}

export function deleteLocalActivity(id) {
  const activities = getLocalActivities().filter((a) => a._id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(activities));
}

export function getLocalSummary() {
  const activities = getLocalActivities();
  const totalCo2 = activities.reduce((sum, a) => sum + a.co2Amount, 0);

  const byCategory = {};
  activities.forEach((a) => {
    byCategory[a.category] = (byCategory[a.category] || 0) + a.co2Amount;
  });

  const weekAgo = new Date();
  weekAgo.setDate(weekAgo.getDate() - 7);
  const weeklyActivities = activities.filter((a) => new Date(a.date) >= weekAgo);
  const weeklyTotal = weeklyActivities.reduce((sum, a) => sum + a.co2Amount, 0);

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

  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  const dailyTotals = {};
  activities
    .filter((a) => new Date(a.date) >= thirtyDaysAgo)
    .forEach((a) => {
      const day = new Date(a.date).toISOString().split('T')[0];
      dailyTotals[day] = (dailyTotals[day] || 0) + a.co2Amount;
    });

  return {
    totalCo2: parseFloat(totalCo2.toFixed(2)),
    weeklyTotal: parseFloat(weeklyTotal.toFixed(2)),
    byCategory,
    topEmitters,
    dailyTotals,
    streak: 0,
    activityCount: activities.length,
  };
}
