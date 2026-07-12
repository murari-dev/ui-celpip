'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';
import { FlashcardStats } from '@/types';
import { CreditCard, List, BookMarked, TrendingUp, Check, X, Sparkles } from 'lucide-react';

export default function Dashboard() {
  const [stats, setStats] = useState<FlashcardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.flashcards.getStats().then(setStats).finally(() => setLoading(false));
  }, []);

  const pct = (n: number) => stats ? Math.round((n / stats.total) * 100) : 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Dashboard</h1>
        <p className="text-slate-500 text-sm mt-1">Track your vocabulary progress</p>
      </div>

      {loading ? (
        <div className="text-slate-400 text-sm">Loading stats...</div>
      ) : stats && (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <StatCard icon={<Sparkles className="w-5 h-5 text-indigo-500" />} label="Total Words" value={stats.total} color="bg-indigo-50 border-indigo-200" />
            <StatCard icon={<Check className="w-5 h-5 text-emerald-500" />} label="Known" value={stats.known} color="bg-emerald-50 border-emerald-200" />
            <StatCard icon={<X className="w-5 h-5 text-rose-500" />} label="To Review" value={stats.unknown} color="bg-rose-50 border-rose-200" />
            <StatCard icon={<TrendingUp className="w-5 h-5 text-amber-500" />} label="New" value={stats.newCount} color="bg-amber-50 border-amber-200" />
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
            <div className="flex justify-between text-sm text-slate-600 mb-2">
              <span>Progress</span>
              <span>{pct(stats.known)}% mastered</span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden">
              <div
                className="h-3 rounded-full bg-gradient-to-r from-indigo-500 to-emerald-400 transition-all duration-700"
                style={{ width: `${pct(stats.known)}%` }}
              />
            </div>
            <div className="flex gap-4 mt-3 text-xs text-slate-500">
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" /> Known</span>
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-rose-400 inline-block" /> Review</span>
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-slate-300 inline-block" /> New</span>
            </div>
          </div>
        </>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <QuickLink href="/flashcards" icon={<CreditCard className="w-6 h-6 text-indigo-500" />} label="Study Flashcards" desc="Flip cards to learn new words" />
        <QuickLink href="/words" icon={<List className="w-6 h-6 text-emerald-500" />} label="Browse Words" desc="Search and explore all vocabulary" />
        <QuickLink href="/journal" icon={<BookMarked className="w-6 h-6 text-amber-500" />} label="Vocabulary Journal" desc="Record and review word details" />
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, color }: { icon: React.ReactNode; label: string; value: number; color: string }) {
  return (
    <div className={`rounded-xl border p-4 shadow-sm ${color} bg-white`}>
      <div className="flex items-center gap-2 mb-1">{icon}<span className="text-xs font-medium text-slate-500">{label}</span></div>
      <div className="text-2xl font-bold text-slate-800">{value}</div>
    </div>
  );
}

function QuickLink({ href, icon, label, desc }: { href: string; icon: React.ReactNode; label: string; desc: string }) {
  return (
    <Link href={href} className="block bg-white rounded-xl border border-slate-200 p-4 shadow-sm hover:border-indigo-300 hover:shadow-md transition-all group">
      <div className="flex items-center gap-3 mb-1">
        {icon}
        <span className="font-semibold text-slate-700 group-hover:text-indigo-600 transition-colors">{label}</span>
      </div>
      <p className="text-sm text-slate-500">{desc}</p>
    </Link>
  );
}
