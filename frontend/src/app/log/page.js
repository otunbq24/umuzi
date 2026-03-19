'use client';
import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/context/AuthContext';
import { EMISSION_FACTORS, CATEGORY_LABELS, CATEGORY_COLORS, calculateCO2, formatCO2 } from '@/lib/emissionFactors';
import { api } from '@/lib/api';
import { saveLocalActivity, getLocalActivities, deleteLocalActivity } from '@/lib/localStorage';
import { FiPlus, FiTrash2, FiFilter, FiAlertTriangle } from 'react-icons/fi';
import { HiOutlineLightningBolt } from 'react-icons/hi';

export default function LogPage() {
  const { user } = useAuth();
  const [category, setCategory] = useState('transport');
  const [activityType, setActivityType] = useState('car_travel');
  const [quantity, setQuantity] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [activities, setActivities] = useState([]);
  const [filterCategory, setFilterCategory] = useState('all');
  const [runningTotal, setRunningTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    const types = Object.keys(EMISSION_FACTORS[category]);
    setActivityType(types[0]);
  }, [category]);

  const loadActivities = useCallback(async () => {
    try {
      if (user) {
        const params = {};
        if (filterCategory !== 'all') params.category = filterCategory;
        const data = await api.getActivities(params);
        setActivities(data);
        const total = data.reduce((sum, a) => sum + a.co2Amount, 0);
        setRunningTotal(parseFloat(total.toFixed(2)));
      } else {
        let data = getLocalActivities();
        if (filterCategory !== 'all') {
          data = data.filter((a) => a.category === filterCategory);
        }
        setActivities(data);
        const total = data.reduce((sum, a) => sum + a.co2Amount, 0);
        setRunningTotal(parseFloat(total.toFixed(2)));
      }
    } catch {
      /* ignore */
    }
  }, [user, filterCategory]);

  useEffect(() => {
    loadActivities();
  }, [loadActivities]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!quantity || parseFloat(quantity) <= 0) return;
    setLoading(true);
    setMessage('');

    try {
      const activityData = { category, activityType, quantity: parseFloat(quantity), date };
      if (user) {
        await api.createActivity(activityData);
      } else {
        saveLocalActivity(activityData);
      }
      setQuantity('');
      setMessage('Activity logged!');
      setTimeout(() => setMessage(''), 2000);
      await loadActivities();
    } catch (err) {
      setMessage(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      if (user) { await api.deleteActivity(id); } else { deleteLocalActivity(id); }
      await loadActivities();
    } catch { /* ignore */ }
  };

  const currentFactor = EMISSION_FACTORS[category]?.[activityType];
  const preview = quantity && currentFactor ? calculateCO2(category, activityType, parseFloat(quantity)) : 0;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
      {/* Page header */}
      <div className="mb-8">
        <p className="text-[#2196A4] text-xs font-semibold uppercase tracking-wider mb-1">Activity Logger</p>
        <h1 className="heading-serif text-3xl text-[#1B3A4B]">Log your daily emissions</h1>
      </div>

      {!user && (
        <div className="flex items-center gap-2 text-sm text-[#D4A03C] bg-[#D4A03C]/10 border border-[#D4A03C]/20 px-4 py-2.5 rounded mb-6">
          <FiAlertTriangle className="w-4 h-4 shrink-0" />
          <span>Using local storage. <a href="/register" className="underline font-medium">Sign up</a> to save permanently.</span>
        </div>
      )}

      {/* Running total */}
      <div className="bg-[#1B3A4B] rounded-xl p-6 mb-6 flex items-center justify-between">
        <div>
          <p className="text-white/50 text-xs uppercase tracking-wider mb-1">Running Total CO₂</p>
          <p className="text-white heading-serif text-4xl">{formatCO2(runningTotal)}</p>
        </div>
        <HiOutlineLightningBolt className="w-10 h-10 text-[#2196A4] opacity-40" />
      </div>

      {/* Form */}
      <div className="card p-6 mb-6">
        {message && (
          <div className={`px-4 py-2.5 rounded text-sm mb-4 ${message.includes('!') ? 'bg-[#0D6E4F]/10 text-[#0D6E4F] border border-[#0D6E4F]/20' : 'bg-red-50 text-red-700 border border-red-200'}`}>
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#6F767E] uppercase tracking-wider mb-1.5">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full border border-[#e5e7e3] rounded px-3 py-2.5 focus:ring-2 focus:ring-[#2196A4]/30 focus:border-[#2196A4] outline-none bg-white"
              >
                {Object.entries(CATEGORY_LABELS).map(([key, label]) => (
                  <option key={key} value={key}>{label}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#6F767E] uppercase tracking-wider mb-1.5">Activity</label>
              <select
                value={activityType}
                onChange={(e) => setActivityType(e.target.value)}
                className="w-full border border-[#e5e7e3] rounded px-3 py-2.5 focus:ring-2 focus:ring-[#2196A4]/30 focus:border-[#2196A4] outline-none bg-white"
              >
                {Object.entries(EMISSION_FACTORS[category]).map(([key, info]) => (
                  <option key={key} value={key}>{info.label} — {info.factor} kg/{info.unit}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#6F767E] uppercase tracking-wider mb-1.5">
                Quantity ({currentFactor?.unit || ''})
              </label>
              <input
                type="number"
                min="0"
                step="any"
                required
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className="w-full border border-[#e5e7e3] rounded px-3 py-2.5 focus:ring-2 focus:ring-[#2196A4]/30 focus:border-[#2196A4] outline-none"
                placeholder={`Enter ${currentFactor?.unit || 'amount'}`}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#6F767E] uppercase tracking-wider mb-1.5">Date</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full border border-[#e5e7e3] rounded px-3 py-2.5 focus:ring-2 focus:ring-[#2196A4]/30 focus:border-[#2196A4] outline-none"
              />
            </div>
          </div>

          {preview > 0 && (
            <div className="bg-[#F5F7F4] border border-[#e5e7e3] rounded px-4 py-3 text-sm flex items-center justify-between">
              <span className="text-[#6F767E]">Estimated CO₂</span>
              <span className="font-semibold text-[#1B3A4B]">{formatCO2(preview)}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#0D6E4F] hover:bg-[#0b5c42] text-white py-2.5 rounded font-medium transition disabled:opacity-50 flex items-center justify-center gap-2 text-sm"
          >
            <FiPlus className="w-4 h-4" />
            {loading ? 'Logging...' : 'Log Activity'}
          </button>
        </form>
      </div>

      {/* Activity list */}
      <div className="card p-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-semibold text-[#1B3A4B]">Recent Activities</h2>
          <div className="flex items-center gap-2 text-sm">
            <FiFilter className="w-3.5 h-3.5 text-[#9A9FA5]" />
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="border border-[#e5e7e3] rounded px-2 py-1 text-xs focus:ring-2 focus:ring-[#2196A4]/30 focus:border-[#2196A4] outline-none bg-white"
            >
              <option value="all">All</option>
              {Object.entries(CATEGORY_LABELS).map(([key, label]) => (
                <option key={key} value={key}>{label}</option>
              ))}
            </select>
          </div>
        </div>

        {activities.length === 0 ? (
          <p className="text-[#9A9FA5] text-center py-10 text-sm">No activities yet. Log your first one above.</p>
        ) : (
          <div className="space-y-0 max-h-[420px] overflow-y-auto">
            {activities.slice(0, 50).map((a) => (
              <div key={a._id} className="flex items-center justify-between py-3 border-b border-[#e5e7e3] last:border-0 group">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-8 rounded-full" style={{ backgroundColor: CATEGORY_COLORS[a.category] }} />
                  <div>
                    <p className="text-sm font-medium text-[#1A1D1F]">
                      {EMISSION_FACTORS[a.category]?.[a.activityType]?.label || a.activityType}
                    </p>
                    <p className="text-xs text-[#9A9FA5]">
                      {a.quantity} {a.unit} · {new Date(a.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-semibold text-[#1B3A4B] tabular-nums">{formatCO2(a.co2Amount)}</span>
                  <button
                    onClick={() => handleDelete(a._id)}
                    className="text-[#9A9FA5] hover:text-red-500 opacity-0 group-hover:opacity-100 transition"
                    title="Delete"
                  >
                    <FiTrash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
