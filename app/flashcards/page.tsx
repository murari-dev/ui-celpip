'use client';

import { useEffect, useState, useCallback } from 'react';
import { api } from '@/lib/api';
import { FlashcardCard, FlashcardStats, JournalEntry } from '@/types';
import FlashCard from '@/components/FlashCard';
import { RefreshCw, Trophy, Check, X, Sparkles } from 'lucide-react';

export default function FlashcardsPage() {
  const [cards, setCards] = useState<FlashcardCard[]>([]);
  const [stats, setStats] = useState<FlashcardStats | null>(null);
  const [journalEntries, setJournalEntries] = useState<JournalEntry[]>([]);
  const [index, setIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [sessionDone, setSessionDone] = useState(false);
  const [sessionStats, setSessionStats] = useState({ known: 0, unknown: 0 });
  const [count, setCount] = useState(10);

  const loadSession = useCallback(async (n: number) => {
    setLoading(true);
    setSessionDone(false);
    setIndex(0);
    setSessionStats({ known: 0, unknown: 0 });
    try {
      const [session, entries] = await Promise.all([
        api.flashcards.getSession(n),
        api.journal.getAll(),
      ]);
      setCards(session.cards);
      setStats(session.stats);
      setJournalEntries(entries);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadSession(count); }, []);

  const advance = () => {
    if (index + 1 >= cards.length) {
      setSessionDone(true);
      api.flashcards.getStats().then(setStats);
    } else {
      setIndex(i => i + 1);
    }
  };

  const handleKnown = async () => {
    await api.flashcards.markKnown(cards[index].wordId);
    setSessionStats(s => ({ ...s, known: s.known + 1 }));
    advance();
  };

  const handleUnknown = async () => {
    await api.flashcards.markUnknown(cards[index].wordId);
    setSessionStats(s => ({ ...s, unknown: s.unknown + 1 }));
    advance();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64 text-slate-400">
        Loading flashcards...
      </div>
    );
  }

  if (cards.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-4">
        <Trophy className="w-12 h-12 text-amber-400" />
        <h2 className="text-xl font-bold text-slate-700">No cards to review!</h2>
        <p className="text-slate-500 text-sm">All words have been reviewed. Great work!</p>
        <button onClick={() => loadSession(count)} className="btn-primary">
          Start New Session
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Flashcards</h1>
          <p className="text-slate-500 text-sm mt-0.5">Tap card to reveal definition</p>
        </div>
        <div className="flex items-center gap-2">
          <select
            value={count}
            onChange={e => setCount(Number(e.target.value))}
            className="text-sm border border-slate-200 rounded-lg px-2 py-1.5 bg-white text-slate-600"
          >
            {[5, 10, 15, 20, 30].map(n => (
              <option key={n} value={n}>{n} cards</option>
            ))}
          </select>
          <button
            onClick={() => loadSession(count)}
            className="flex items-center gap-1.5 text-sm bg-indigo-600 text-white px-3 py-1.5 rounded-lg hover:bg-indigo-700 active:scale-95 transition-all"
          >
            <RefreshCw className="w-4 h-4" />
            New Session
          </button>
        </div>
      </div>

      {stats && (
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-white rounded-xl border border-slate-200 p-3 text-center shadow-sm">
            <div className="text-lg font-bold text-emerald-600">{stats.known}</div>
            <div className="text-xs text-slate-500 flex items-center justify-center gap-1"><Check className="w-3 h-3" /> Known</div>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 p-3 text-center shadow-sm">
            <div className="text-lg font-bold text-rose-500">{stats.unknown}</div>
            <div className="text-xs text-slate-500 flex items-center justify-center gap-1"><X className="w-3 h-3" /> Review</div>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 p-3 text-center shadow-sm">
            <div className="text-lg font-bold text-amber-500">{stats.newCount}</div>
            <div className="text-xs text-slate-500 flex items-center justify-center gap-1"><Sparkles className="w-3 h-3" /> New</div>
          </div>
        </div>
      )}

      {sessionDone ? (
        <div className="flex flex-col items-center gap-6 py-12">
          <Trophy className="w-16 h-16 text-amber-400" />
          <div className="text-center">
            <h2 className="text-2xl font-bold text-slate-800">Session Complete!</h2>
            <p className="text-slate-500 mt-1">You reviewed {cards.length} words</p>
          </div>
          <div className="flex gap-6">
            <div className="text-center">
              <div className="text-3xl font-bold text-emerald-600">{sessionStats.known}</div>
              <div className="text-sm text-slate-500">Got It</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-rose-500">{sessionStats.unknown}</div>
              <div className="text-sm text-slate-500">Still Learning</div>
            </div>
          </div>
          <button
            onClick={() => loadSession(count)}
            className="bg-indigo-600 text-white px-6 py-2.5 rounded-xl font-semibold hover:bg-indigo-700 active:scale-95 transition-all"
          >
            Study Again
          </button>
        </div>
      ) : (
        <FlashCard
          card={cards[index]}
          journalEntry={journalEntries.find(e => e.word?.id === cards[index].wordId) ?? null}
          onKnown={handleKnown}
          onUnknown={handleUnknown}
          current={index + 1}
          total={cards.length}
        />
      )}
    </div>
  );
}
