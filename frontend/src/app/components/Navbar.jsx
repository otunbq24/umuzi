'use client';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { useState } from 'react';
import { HiOutlineMenu, HiOutlineX } from 'react-icons/hi';
import { FiActivity } from 'react-icons/fi';

export default function Navbar() {
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <nav className="bg-[#1B3A4B] text-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex justify-between items-center h-16">
          <Link href="/" className="flex items-center gap-2 text-lg font-semibold tracking-tight">
            <FiActivity className="w-5 h-5 text-[#2196A4]" />
            <span>Footprint Logger</span>
          </Link>

          {/* Desktop */}
          <div className="hidden md:flex items-center gap-8 text-sm">
            <Link href="/log" className="text-white/80 hover:text-white transition">Log</Link>
            <Link href="/dashboard" className="text-white/80 hover:text-white transition">Dashboard</Link>
            <Link href="/insights" className="text-white/80 hover:text-white transition">Insights</Link>
            <div className="w-px h-5 bg-white/20" />
            {user ? (
              <div className="flex items-center gap-4">
                <span className="text-white/60 text-xs">{user.name}</span>
                <button
                  onClick={logout}
                  className="text-xs border border-white/30 px-3 py-1.5 rounded hover:bg-white/10 transition"
                >
                  Log out
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Link href="/login" className="text-white/80 hover:text-white transition">Log in</Link>
                <Link href="/register" className="bg-[#0D6E4F] hover:bg-[#0b5c42] text-white text-xs px-4 py-1.5 rounded font-medium transition">
                  Sign up
                </Link>
              </div>
            )}
          </div>

          {/* Mobile toggle */}
          <button className="md:hidden text-white/80" onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? <HiOutlineX className="w-6 h-6" /> : <HiOutlineMenu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile menu */}
        {menuOpen && (
          <div className="md:hidden border-t border-white/10 pb-4 pt-2 space-y-1 text-sm">
            <Link href="/log" className="block py-2 text-white/80 hover:text-white" onClick={() => setMenuOpen(false)}>Log</Link>
            <Link href="/dashboard" className="block py-2 text-white/80 hover:text-white" onClick={() => setMenuOpen(false)}>Dashboard</Link>
            <Link href="/insights" className="block py-2 text-white/80 hover:text-white" onClick={() => setMenuOpen(false)}>Insights</Link>
            <div className="border-t border-white/10 my-2" />
            {user ? (
              <button onClick={() => { logout(); setMenuOpen(false); }} className="block py-2 text-white/80 hover:text-white">Log out</button>
            ) : (
              <>
                <Link href="/login" className="block py-2 text-white/80 hover:text-white" onClick={() => setMenuOpen(false)}>Log in</Link>
                <Link href="/register" className="block py-2 text-white/80 hover:text-white" onClick={() => setMenuOpen(false)}>Sign up</Link>
              </>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}
