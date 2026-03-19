'use client';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { FiBarChart2, FiTarget, FiTrendingDown, FiArrowRight, FiCheckCircle } from 'react-icons/fi';
import { HiOutlineGlobeAlt } from 'react-icons/hi';

export default function Homepage() {
  const { user } = useAuth();

  return (
    <div>
      {/* Hero */}
      <section className="relative bg-[#1B3A4B] text-white overflow-hidden">
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'url("https://climateactiontracker.org/media/images/CAT_2025-11_Thermometer-Homepage-AboutUs-Trans.width-445.svg")', backgroundRepeat: 'no-repeat', backgroundPosition: 'right -40px bottom -20px', backgroundSize: '380px' }} />
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-20 md:py-28 relative z-10">
          <div className="max-w-2xl">
            <p className="text-[#2196A4] text-sm font-semibold uppercase tracking-wider mb-4">Carbon Footprint Tracker</p>
            <h1 className="heading-serif text-4xl md:text-5xl lg:text-[3.5rem] leading-tight mb-6">
              Understand your impact.
              <br />
              <span className="text-[#2196A4]">Reduce your emissions.</span>
            </h1>
            <p className="text-white/70 text-lg leading-relaxed mb-8 max-w-lg">
              Log daily activities across transport, food, and energy — see your CO₂ footprint in real time, track trends, and get science-backed tips to lower your impact.
            </p>
            <div className="flex flex-wrap gap-3">
              {user ? (
                <>
                  <Link href="/log" className="inline-flex items-center gap-2 bg-[#0D6E4F] hover:bg-[#0b5c42] text-white px-6 py-3 rounded font-medium transition text-sm">
                    Log an Activity <FiArrowRight className="w-4 h-4" />
                  </Link>
                  <Link href="/dashboard" className="inline-flex items-center gap-2 border border-white/30 hover:bg-white/10 text-white px-6 py-3 rounded font-medium transition text-sm">
                    View Dashboard
                  </Link>
                </>
              ) : (
                <>
                  <Link href="/register" className="inline-flex items-center gap-2 bg-[#0D6E4F] hover:bg-[#0b5c42] text-white px-6 py-3 rounded font-medium transition text-sm">
                    Get Started — Free <FiArrowRight className="w-4 h-4" />
                  </Link>
                  <Link href="/log" className="inline-flex items-center gap-2 border border-white/30 hover:bg-white/10 text-white px-6 py-3 rounded font-medium transition text-sm">
                    Try Without Account
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Stats ribbon */}
      <section className="bg-white border-b border-[#e5e7e3]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 grid grid-cols-3 divide-x divide-[#e5e7e3] text-center">
          <div>
            <p className="heading-serif text-2xl md:text-3xl text-[#1B3A4B]">3</p>
            <p className="text-[#6F767E] text-xs mt-1">Emission Categories</p>
          </div>
          <div>
            <p className="heading-serif text-2xl md:text-3xl text-[#1B3A4B]">14</p>
            <p className="text-[#6F767E] text-xs mt-1">Tracked Activities</p>
          </div>
          <div>
            <p className="heading-serif text-2xl md:text-3xl text-[#1B3A4B]">Real-time</p>
            <p className="text-[#6F767E] text-xs mt-1">CO₂ Calculations</p>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-16 md:py-20">
        <div className="text-center mb-12">
          <p className="text-[#2196A4] text-sm font-semibold uppercase tracking-wider mb-2">Platform Features</p>
          <h2 className="heading-serif text-3xl md:text-4xl text-[#1B3A4B]">
            Everything you need to track and reduce emissions
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          <FeatureCard
            icon={<FiBarChart2 className="w-6 h-6" />}
            title="Activity Logging"
            description="Select from 14 activity types across transport, food, and energy. Each entry is automatically converted to CO₂ equivalent using verified emission factors."
            color="#2196A4"
          />
          <FeatureCard
            icon={<FiTarget className="w-6 h-6" />}
            title="Visual Dashboard"
            description="Track your emissions with interactive charts — daily bar graphs, category breakdowns, running totals, streaks, and optional community-level comparisons."
            color="#0D6E4F"
          />
          <FeatureCard
            icon={<FiTrendingDown className="w-6 h-6" />}
            title="Insight Engine"
            description="Receive personalised tips based on your highest-emission behaviours. Set weekly reduction goals and monitor your progress toward a lower-carbon lifestyle."
            color="#D4A03C"
          />
        </div>
      </section>

      {/* How it works */}
      <section className="bg-white border-y border-[#e5e7e3]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16 md:py-20">
          <div className="text-center mb-12">
            <p className="text-[#2196A4] text-sm font-semibold uppercase tracking-wider mb-2">How It Works</p>
            <h2 className="heading-serif text-3xl md:text-4xl text-[#1B3A4B]">
              Four steps to a lower footprint
            </h2>
          </div>

          <div className="grid md:grid-cols-4 gap-8">
            {[
              { num: '01', title: 'Log activities', desc: 'Select your daily transport, food, or energy activities and enter quantities.' },
              { num: '02', title: 'See emissions', desc: 'Your CO₂ impact is calculated instantly using verified emission factors.' },
              { num: '03', title: 'Track trends', desc: 'View weekly totals, category breakdowns, and multi-day streaks on your dashboard.' },
              { num: '04', title: 'Reduce impact', desc: 'Follow actionable tips targeting your highest-emission behaviours each week.' },
            ].map((step) => (
              <div key={step.num} className="text-center">
                <div className="text-[#2196A4] heading-serif text-3xl mb-3">{step.num}</div>
                <h4 className="font-semibold text-[#1B3A4B] mb-2">{step.title}</h4>
                <p className="text-[#6F767E] text-sm leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-16 md:py-20">
        <div className="bg-[#1B3A4B] rounded-2xl p-8 md:p-12 flex flex-col md:flex-row items-center gap-8">
          <div className="flex-1 text-white">
            <h2 className="heading-serif text-2xl md:text-3xl mb-3">Ready to understand your carbon footprint?</h2>
            <p className="text-white/60 text-sm mb-6 max-w-md">
              Join a growing community of people who track daily emissions and take real steps to reduce their environmental impact.
            </p>
            <ul className="space-y-2 text-sm text-white/70 mb-6">
              {['Free to use — no credit card needed', 'Works offline with localStorage', 'Personalised weekly reduction goals'].map((item) => (
                <li key={item} className="flex items-center gap-2">
                  <FiCheckCircle className="w-4 h-4 text-[#2196A4] shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
            <Link href={user ? '/log' : '/register'} className="inline-flex items-center gap-2 bg-[#0D6E4F] hover:bg-[#0b5c42] text-white px-6 py-3 rounded font-medium transition text-sm">
              {user ? 'Log an Activity' : 'Create Free Account'} <FiArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="hidden md:block">
            <img
              src="https://climateactiontracker.org/media/images/CAT_2025-11_Thermometer-Homepage-AboutUs-Trans.width-445.svg"
              alt="Climate thermometer"
              className="h-64 opacity-70"
            />
          </div>
        </div>
      </section>
    </div>
  );
}

function FeatureCard({ icon, title, description, color }) {
  return (
    <div className="card p-6 hover:shadow-md transition group">
      <div
        className="w-11 h-11 rounded-lg flex items-center justify-center mb-4 text-white"
        style={{ backgroundColor: color }}
      >
        {icon}
      </div>
      <h3 className="text-[#1B3A4B] font-semibold mb-2">{title}</h3>
      <p className="text-[#6F767E] text-sm leading-relaxed">{description}</p>
    </div>
  );
}