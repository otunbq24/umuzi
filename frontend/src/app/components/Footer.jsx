'use client';
import Link from 'next/link';
import { FiActivity } from 'react-icons/fi';

export default function Footer() {
  return (
    <footer className="bg-[#1B3A4B] text-white/70 mt-auto">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 text-white font-semibold mb-3">
              <FiActivity className="w-4 h-4 text-[#2196A4]" />
              Footprint Logger
            </div>
            <p className="text-sm leading-relaxed">
              An open tool for tracking personal carbon emissions. Understand your impact and take meaningful action toward a lower-carbon lifestyle.
            </p>
          </div>

          {/* Links */}
          <div>
            <h4 className="text-white text-xs font-semibold uppercase tracking-wider mb-3">Platform</h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="/log" className="hover:text-white transition">Log Activity</Link></li>
              <li><Link href="/dashboard" className="hover:text-white transition">Dashboard</Link></li>
              <li><Link href="/insights" className="hover:text-white transition">Insights</Link></li>
            </ul>
          </div>

          {/* Reference */}
          <div>
            <h4 className="text-white text-xs font-semibold uppercase tracking-wider mb-3">Resources</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <a href="https://climateactiontracker.org/" target="_blank" rel="noopener noreferrer" className="hover:text-white transition">
                  Climate Action Tracker
                </a>
              </li>
              <li>
                <a href="https://climateactiontracker.org/methodology/" target="_blank" rel="noopener noreferrer" className="hover:text-white transition">
                  CAT Methodology
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/10 mt-8 pt-6 flex flex-col sm:flex-row justify-between items-center gap-2 text-xs">
          <p>&copy; {new Date().getFullYear()} Footprint Logger. Built for environmental awareness.</p>
          <p className="text-white/40">
            Emission data inspired by{' '}
            <a href="https://climateactiontracker.org/" target="_blank" rel="noopener noreferrer" className="underline hover:text-white/60">
              Climate Action Tracker
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
