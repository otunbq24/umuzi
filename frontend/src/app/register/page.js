'use client';
import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { FiActivity, FiUserPlus } from 'react-icons/fi';

export default function RegisterPage() {
  const { register } = useAuth();
  const router = useRouter();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.password !== form.confirmPassword) {
      return setError('Passwords do not match');
    }
    if (form.password.length < 6) {
      return setError('Password must be at least 6 characters');
    }

    setLoading(true);
    try {
      await register(form.name, form.email, form.password);
      router.push('/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 sm:px-6 py-20">
      <div className="text-center mb-8">
        <FiActivity className="w-8 h-8 text-[#2196A4] mx-auto mb-3" />
        <h1 className="heading-serif text-3xl text-[#1B3A4B] mb-1">Create your account</h1>
        <p className="text-sm text-[#6F767E]">Start measuring and reducing your carbon footprint</p>
      </div>

      <div className="card p-8">
        {error && (
          <div className="bg-[#c0392b]/10 text-[#c0392b] border border-[#c0392b]/20 px-4 py-2.5 rounded text-sm mb-5">{error}</div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs font-semibold text-[#6F767E] uppercase tracking-wider mb-1.5">Name</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full border border-[#e5e7e3] rounded px-3 py-2.5 text-sm focus:ring-2 focus:ring-[#2196A4]/30 focus:border-[#2196A4] outline-none transition"
              placeholder="Your name"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#6F767E] uppercase tracking-wider mb-1.5">Email</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full border border-[#e5e7e3] rounded px-3 py-2.5 text-sm focus:ring-2 focus:ring-[#2196A4]/30 focus:border-[#2196A4] outline-none transition"
              placeholder="you@example.com"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#6F767E] uppercase tracking-wider mb-1.5">Password</label>
            <input
              type="password"
              required
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="w-full border border-[#e5e7e3] rounded px-3 py-2.5 text-sm focus:ring-2 focus:ring-[#2196A4]/30 focus:border-[#2196A4] outline-none transition"
              placeholder="At least 6 characters"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#6F767E] uppercase tracking-wider mb-1.5">Confirm Password</label>
            <input
              type="password"
              required
              value={form.confirmPassword}
              onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
              className="w-full border border-[#e5e7e3] rounded px-3 py-2.5 text-sm focus:ring-2 focus:ring-[#2196A4]/30 focus:border-[#2196A4] outline-none transition"
              placeholder="Repeat password"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#0D6E4F] text-white py-2.5 rounded font-medium text-sm hover:bg-[#0b5e43] transition disabled:opacity-50 flex items-center justify-center gap-2"
          >
            <FiUserPlus className="w-4 h-4" />
            {loading ? 'Creating account...' : 'Create Account'}
          </button>
        </form>

        <p className="text-center text-sm text-[#6F767E] mt-5 pt-5 border-t border-[#e5e7e3]">
          Already have an account?{' '}
          <Link href="/login" className="text-[#2196A4] font-medium hover:underline">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
