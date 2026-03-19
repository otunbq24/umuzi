'use client';
import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import { getLocalActivities } from '@/lib/localStorage';
import { CATEGORY_LABELS, CATEGORY_COLORS, formatCO2 } from '@/lib/emissionFactors';
import { FiTarget, FiTrendingDown, FiTrendingUp, FiAlertTriangle, FiCheckCircle } from 'react-icons/fi';
import { HiOutlineLightBulb } from 'react-icons/hi';

export default function InsightsPage() {
  const { user, updateUser } = useAuth();
  const [insights, setInsights] = useState(null);
  const [loading, setLoading] = useState(true);
  const [goalInput, setGoalInput] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        if (user) {
          const data = await api.getInsights();
          setInsights(data);
          setGoalInput(data.goalProgress?.goal?.toString() || '50');
        } else {
          const activities = getLocalActivities();
          setInsights(generateLocalInsights(activities));
        }
      } catch { /* ignore */ }
      finally { setLoading(false); }
    }
    load();
  }, [user]);

  const handleGoalUpdate = async () => {
    const goal = parseFloat(goalInput);
    if (!goal || goal <= 0) return;
    setSaving(true);
    try {
      await api.updateWeeklyGoal(goal);
      updateUser({ weeklyGoal: goal });
      const data = await api.getInsights();
      setInsights(data);
    } catch { /* ignore */ }
    finally { setSaving(false); }
  };

  if (loading) {
    return <div className="max-w-4xl mx-auto px-4 sm:px-6 py-16 text-center text-[#9A9FA5] text-sm">Loading insights...</div>;
  }

  if (!insights || (!insights.highestCategory && insights.tips?.length <= 1)) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-20 text-center">
        <p className="text-[#2196A4] text-xs font-semibold uppercase tracking-wider mb-1">Insights</p>
        <h1 className="heading-serif text-3xl text-[#1B3A4B] mb-3">No data yet</h1>
        <p className="text-[#6F767E] text-sm">Log some activities first to unlock personalised insights and tips.</p>
      </div>
    );
  }

  const goalPct = insights.goalProgress ? Math.min(insights.goalProgress.percentage, 100) : 0;
  const onTrack = insights.goalProgress?.onTrack;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
      <div className="mb-8">
        <p className="text-[#2196A4] text-xs font-semibold uppercase tracking-wider mb-1">Insight Engine</p>
        <h1 className="heading-serif text-3xl text-[#1B3A4B]">Personalised insights & tips</h1>
      </div>

      {!user && (
        <div className="flex items-center gap-2 text-sm text-[#D4A03C] bg-[#D4A03C]/10 border border-[#D4A03C]/20 px-4 py-2.5 rounded mb-6">
          <FiAlertTriangle className="w-4 h-4 shrink-0" />
          <span><a href="/register" className="underline font-medium">Sign up</a> to set weekly goals and track progress over time.</span>
        </div>
      )}

      {/* Weekly goal */}
      {insights.goalProgress && (
        <div className="card p-6 mb-6">
          <div className="flex items-center gap-2 mb-4">
            <FiTarget className="w-4 h-4 text-[#2196A4]" />
            <h2 className="font-semibold text-[#1B3A4B]">Weekly Goal Progress</h2>
          </div>

          <div className="mb-3">
            <div className="flex justify-between text-xs text-[#9A9FA5] mb-1.5">
              <span>{formatCO2(insights.goalProgress.current)} used</span>
              <span>{formatCO2(insights.goalProgress.goal)} goal</span>
            </div>
            <div className="w-full bg-[#e5e7e3] rounded-full h-3">
              <div
                className="h-3 rounded-full transition-all"
                style={{
                  width: `${goalPct}%`,
                  backgroundColor: onTrack ? '#0D6E4F' : '#c0392b',
                }}
              />
            </div>
            <p className="text-xs text-[#6F767E] mt-2 flex items-center gap-1.5">
              {onTrack
                ? <><FiCheckCircle className="w-3.5 h-3.5 text-[#0D6E4F]" /> On track — {insights.goalProgress.percentage.toFixed(0)}% of weekly budget used</>
                : <><FiAlertTriangle className="w-3.5 h-3.5 text-[#c0392b]" /> Over goal by {formatCO2(insights.goalProgress.current - insights.goalProgress.goal)}</>}
            </p>
          </div>

          {user && (
            <div className="flex items-center gap-2 pt-4 border-t border-[#e5e7e3]">
              <label className="text-xs text-[#6F767E]">Weekly goal (kg CO₂):</label>
              <input
                type="number"
                min="1"
                value={goalInput}
                onChange={(e) => setGoalInput(e.target.value)}
                className="w-20 border border-[#e5e7e3] rounded px-2 py-1 text-sm focus:ring-2 focus:ring-[#2196A4]/30 focus:border-[#2196A4] outline-none"
              />
              <button
                onClick={handleGoalUpdate}
                disabled={saving}
                className="bg-[#1B3A4B] text-white px-3 py-1 rounded text-xs font-medium hover:bg-[#15303f] transition disabled:opacity-50"
              >
                {saving ? '...' : 'Update'}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Highest emission category */}
      {insights.highestCategory && (
        <div className="card p-6 mb-6">
          <h2 className="font-semibold text-[#1B3A4B] mb-4">Highest Impact Area</h2>
          <div className="flex items-center gap-4">
            <div
              className="w-14 h-14 rounded-lg flex items-center justify-center text-white text-xl"
              style={{ backgroundColor: CATEGORY_COLORS[insights.highestCategory.name] || '#6b7280' }}
            >
              {insights.highestCategory.name === 'transport' ? <FiTrendingUp /> :
               insights.highestCategory.name === 'food' ? <HiOutlineLightBulb /> : <FiTarget />}
            </div>
            <div>
              <p className="text-lg font-semibold text-[#1B3A4B]">{CATEGORY_LABELS[insights.highestCategory.name]}</p>
              <p className="text-sm text-[#6F767E]">{formatCO2(insights.highestCategory.total)} total emissions</p>
            </div>
          </div>
        </div>
      )}

      {/* Weekly comparison */}
      {insights.weeklyChange !== null && insights.weeklyChange !== undefined && (
        <div className="card p-6 mb-6">
          <h2 className="font-semibold text-[#1B3A4B] mb-4">Week-over-Week</h2>
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div className="text-center p-4 bg-[#F5F7F4] rounded-lg border border-[#e5e7e3]">
              <p className="text-xs text-[#9A9FA5] uppercase tracking-wider mb-1">Last Week</p>
              <p className="heading-serif text-xl text-[#1B3A4B]">{formatCO2(insights.lastWeekTotal)}</p>
            </div>
            <div className="text-center p-4 bg-[#F5F7F4] rounded-lg border border-[#e5e7e3]">
              <p className="text-xs text-[#9A9FA5] uppercase tracking-wider mb-1">This Week</p>
              <p className="heading-serif text-xl text-[#1B3A4B]">{formatCO2(insights.thisWeekTotal)}</p>
            </div>
          </div>
          <p className={`text-sm text-center font-medium flex items-center justify-center gap-1.5 ${
            insights.weeklyChange <= 0 ? 'text-[#0D6E4F]' : 'text-[#c0392b]'
          }`}>
            {insights.weeklyChange <= 0
              ? <><FiTrendingDown className="w-4 h-4" /> {Math.abs(insights.weeklyChange)}% decrease — great progress</>
              : <><FiTrendingUp className="w-4 h-4" /> {insights.weeklyChange}% increase — consider adjusting habits</>}
          </p>
        </div>
      )}

      {/* Tips */}
      <div className="card p-6">
        <div className="flex items-center gap-2 mb-5">
          <HiOutlineLightBulb className="w-4 h-4 text-[#D4A03C]" />
          <h2 className="font-semibold text-[#1B3A4B]">Actionable Tips</h2>
        </div>
        <div className="space-y-3">
          {insights.tips.map((tip, i) => (
            <div key={i} className="flex items-start gap-3 p-4 bg-[#F5F7F4] border border-[#e5e7e3] rounded-lg">
              <span className="text-base shrink-0 mt-0.5">{tip.charAt(0)}</span>
              <p className="text-sm text-[#1A1D1F] leading-relaxed">{tip.slice(2).trim()}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function generateLocalInsights(activities) {
  if (activities.length === 0) return { tips: ['Start logging!'], highestCategory: null };

  const byCategory = {};
  activities.forEach((a) => {
    byCategory[a.category] = (byCategory[a.category] || 0) + a.co2Amount;
  });

  const sorted = Object.entries(byCategory).sort(([, a], [, b]) => b - a);
  const highest = sorted[0];

  const weekAgo = new Date();
  weekAgo.setDate(weekAgo.getDate() - 7);
  const thisWeek = activities.filter((a) => new Date(a.date) >= weekAgo);
  const thisWeekTotal = thisWeek.reduce((sum, a) => sum + a.co2Amount, 0);

  const tips = [];
  if (highest[0] === 'transport') {
    tips.push('🚌 Try public transport or carpooling to cut transport emissions.');
    tips.push('🚲 For short trips, cycling produces zero emissions.');
  } else if (highest[0] === 'food') {
    tips.push('🥦 Replacing beef with plant protein can reduce food emissions by up to 90%.');
    tips.push('🐄 Try having one meat-free day per week.');
  } else {
    tips.push('💡 Switch to LED bulbs and turn off unused devices.');
    tips.push('☀️ Consider renewable energy options.');
  }

  return {
    highestCategory: { name: highest[0], total: parseFloat(highest[1].toFixed(2)) },
    weeklyChange: null,
    thisWeekTotal: parseFloat(thisWeekTotal.toFixed(2)),
    lastWeekTotal: 0,
    goalProgress: {
      goal: 50,
      current: parseFloat(thisWeekTotal.toFixed(2)),
      percentage: parseFloat(((thisWeekTotal / 50) * 100).toFixed(1)),
      onTrack: thisWeekTotal <= 50,
    },
    tips,
  };
}
