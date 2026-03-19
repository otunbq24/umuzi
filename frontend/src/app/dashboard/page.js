'use client';
import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import { getLocalSummary } from '@/lib/localStorage';
import { CATEGORY_LABELS, CATEGORY_COLORS, EMISSION_FACTORS, formatCO2 } from '@/lib/emissionFactors';
import { FiActivity, FiCalendar, FiHash, FiZap, FiUsers, FiAlertTriangle } from 'react-icons/fi';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell,
} from 'recharts';

export default function DashboardPage() {
  const { user } = useAuth();
  const [summary, setSummary] = useState(null);
  const [communityAvg, setCommunityAvg] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        if (user) {
          const [s, c] = await Promise.all([api.getSummary(), api.getCommunityAverage()]);
          setSummary(s);
          setCommunityAvg(c);
        } else {
          setSummary(getLocalSummary());
        }
      } catch { /* ignore */ }
      finally { setLoading(false); }
    }
    load();
  }, [user]);

  if (loading) {
    return <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16 text-center text-[#9A9FA5] text-sm">Loading dashboard...</div>;
  }

  if (!summary || summary.activityCount === 0) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-20 text-center">
        <p className="text-[#2196A4] text-xs font-semibold uppercase tracking-wider mb-1">Dashboard</p>
        <h1 className="heading-serif text-3xl text-[#1B3A4B] mb-3">No data yet</h1>
        <p className="text-[#6F767E] text-sm">Start logging activities to see your emissions dashboard here.</p>
      </div>
    );
  }

  const pieData = Object.entries(summary.byCategory).map(([key, value]) => ({
    name: CATEGORY_LABELS[key] || key,
    value: parseFloat(value.toFixed(2)),
    color: CATEGORY_COLORS[key] || '#6b7280',
  }));

  const barData = Object.entries(summary.dailyTotals)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, total]) => ({ date: date.slice(5), co2: parseFloat(total.toFixed(2)) }));

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
      <div className="mb-8">
        <p className="text-[#2196A4] text-xs font-semibold uppercase tracking-wider mb-1">Dashboard</p>
        <h1 className="heading-serif text-3xl text-[#1B3A4B]">Your emissions overview</h1>
      </div>

      {!user && (
        <div className="flex items-center gap-2 text-sm text-[#D4A03C] bg-[#D4A03C]/10 border border-[#D4A03C]/20 px-4 py-2.5 rounded mb-6">
          <FiAlertTriangle className="w-4 h-4 shrink-0" />
          <span>Viewing local data. <a href="/register" className="underline font-medium">Sign up</a> for full features.</span>
        </div>
      )}

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard icon={<FiActivity />} label="Total CO₂" value={formatCO2(summary.totalCo2)} accent="#0D6E4F" />
        <StatCard icon={<FiCalendar />} label="This Week" value={formatCO2(summary.weeklyTotal)} accent="#2196A4" />
        <StatCard icon={<FiHash />} label="Activities" value={summary.activityCount.toString()} accent="#1B3A4B" />
        <StatCard icon={<FiZap />} label="Streak" value={`${summary.streak} day${summary.streak !== 1 ? 's' : ''}`} accent="#D4A03C" />
      </div>

      {/* Community comparison */}
      {communityAvg && communityAvg.userCount > 1 && (
        <div className="card p-6 mb-8">
          <div className="flex items-center gap-2 mb-4">
            <FiUsers className="w-4 h-4 text-[#2196A4]" />
            <h2 className="font-semibold text-[#1B3A4B]">Community Comparison</h2>
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="text-center p-5 bg-[#F5F7F4] rounded-lg border border-[#e5e7e3]">
              <p className="text-xs text-[#9A9FA5] uppercase tracking-wider mb-1">Your Total</p>
              <p className="heading-serif text-2xl text-[#0D6E4F]">{formatCO2(summary.totalCo2)}</p>
            </div>
            <div className="text-center p-5 bg-[#F5F7F4] rounded-lg border border-[#e5e7e3]">
              <p className="text-xs text-[#9A9FA5] uppercase tracking-wider mb-1">Community Average</p>
              <p className="heading-serif text-2xl text-[#2196A4]">{formatCO2(communityAvg.average)}</p>
              <p className="text-xs text-[#9A9FA5] mt-1">{communityAvg.userCount} users</p>
            </div>
          </div>
          <p className="text-sm text-center mt-4 text-[#6F767E]">
            {summary.totalCo2 <= communityAvg.average
              ? 'You\'re below the community average — keep it up.'
              : 'You\'re above the community average. Visit Insights for reduction tips.'}
          </p>
        </div>
      )}

      {/* Charts */}
      <div className="grid md:grid-cols-2 gap-6 mb-8">
        <div className="card p-6">
          <h2 className="font-semibold text-[#1B3A4B] mb-4">Emissions by Category</h2>
          {pieData.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={95}
                  paddingAngle={4}
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  labelLine={{ stroke: '#9A9FA5', strokeWidth: 1 }}
                  style={{ fontSize: '12px' }}
                >
                  {pieData.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(val) => `${val} kg CO₂`} contentStyle={{ borderRadius: '8px', border: '1px solid #e5e7e3', fontSize: '13px' }} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-[#9A9FA5] text-center py-12 text-sm">Not enough data</p>
          )}
        </div>

        <div className="card p-6">
          <h2 className="font-semibold text-[#1B3A4B] mb-4">Daily Emissions — 30 Days</h2>
          {barData.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={barData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7e3" />
                <XAxis dataKey="date" fontSize={11} tick={{ fill: '#9A9FA5' }} />
                <YAxis fontSize={11} tick={{ fill: '#9A9FA5' }} />
                <Tooltip formatter={(val) => `${val} kg CO₂`} contentStyle={{ borderRadius: '8px', border: '1px solid #e5e7e3', fontSize: '13px' }} />
                <Bar dataKey="co2" fill="#2196A4" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-[#9A9FA5] text-center py-12 text-sm">Not enough data</p>
          )}
        </div>
      </div>

      {/* Top emitters */}
      {summary.topEmitters?.length > 0 && (
        <div className="card p-6">
          <h2 className="font-semibold text-[#1B3A4B] mb-5">Top Emission Sources</h2>
          <div className="space-y-4">
            {summary.topEmitters.map((item, i) => {
              const maxVal = summary.topEmitters[0].total;
              const pct = maxVal > 0 ? (item.total / maxVal) * 100 : 0;
              return (
                <div key={i}>
                  <div className="flex justify-between text-sm mb-1.5">
                    <span className="text-[#1A1D1F] font-medium">
                      {EMISSION_FACTORS[item.category]?.[item.activityType]?.label || item.activityType}
                      <span className="text-[#9A9FA5] font-normal ml-1.5">{CATEGORY_LABELS[item.category]}</span>
                    </span>
                    <span className="font-semibold text-[#1B3A4B] tabular-nums">{formatCO2(item.total)}</span>
                  </div>
                  <div className="w-full bg-[#e5e7e3] rounded-full h-1.5">
                    <div
                      className="h-1.5 rounded-full transition-all"
                      style={{ width: `${pct}%`, backgroundColor: CATEGORY_COLORS[item.category] || '#6b7280' }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({ icon, label, value, accent }) {
  return (
    <div className="card p-4 flex items-start gap-3">
      <div className="w-9 h-9 rounded-lg flex items-center justify-center text-white shrink-0" style={{ backgroundColor: accent }}>
        {icon}
      </div>
      <div>
        <p className="text-xs text-[#9A9FA5] uppercase tracking-wider">{label}</p>
        <p className="text-lg font-semibold text-[#1A1D1F] tabular-nums leading-tight mt-0.5">{value}</p>
      </div>
    </div>
  );
}
