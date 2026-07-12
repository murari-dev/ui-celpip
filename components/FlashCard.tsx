'use client';

import { useState } from 'react';
import { FlashcardCard, JournalEntry, Meaning, Register } from '@/types';
import { Eye, RotateCcw } from 'lucide-react';

interface Props {
  card: FlashcardCard;
  journalEntry?: JournalEntry | null;
  onKnown: () => void;
  onUnknown: () => void;
  current: number;
  total: number;
}

const meaningLabel: Record<Meaning, string> = { POSITIVE: '+', NEUTRAL: 'N', NEGATIVE: '-' };
const meaningColor: Record<Meaning, string> = {
  POSITIVE: 'text-emerald-600 bg-emerald-50',
  NEUTRAL: 'text-slate-500 bg-slate-100',
  NEGATIVE: 'text-rose-600 bg-rose-50',
};
const registerLabel: Record<Register, string> = {
  MORE_FORMAL: 'More Formal',
  ALL_SITUATIONS: 'All Situations',
  LESS_FORMAL: 'Less Formal',
};

export default function FlashCard({ card, journalEntry, onKnown, onUnknown, current, total }: Props) {
  const [flipped, setFlipped] = useState(false);

  const handleFlip = () => setFlipped(f => !f);

  const handleKnown = () => {
    setFlipped(false);
    setTimeout(onKnown, 50);
  };

  const handleUnknown = () => {
    setFlipped(false);
    setTimeout(onUnknown, 50);
  };

  return (
    <div className="flex flex-col items-center gap-6 w-full max-w-xl mx-auto">
      <div className="text-sm text-slate-500 font-medium">{current} / {total}</div>

      <div
        className="card-flip-container w-full cursor-pointer select-none"
        style={{ height: 380 }}
        onClick={handleFlip}
      >
        <div className={`card-flip ${flipped ? 'flipped' : ''}`}>
          {/* Front */}
          <div className="card-face bg-gradient-to-br from-indigo-600 to-indigo-800 rounded-2xl shadow-xl flex flex-col items-center justify-center p-8 text-center">
            <div className="text-xs font-semibold text-indigo-300 uppercase tracking-widest mb-4">Word</div>
            <h2 className="text-3xl font-bold text-white leading-tight">{card.word}</h2>
            <div className="mt-6 flex items-center gap-2 text-indigo-300 text-sm">
              <Eye className="w-4 h-4" />
              <span>Tap to reveal definition</span>
            </div>
          </div>

          {/* Back */}
          <div className="card-face card-back bg-white rounded-2xl shadow-xl flex flex-col p-5 overflow-y-auto">
            <div className="flex items-start justify-between gap-2 mb-2">
              <h3 className="text-xl font-bold text-slate-800">{card.word}</h3>
              <div className="flex items-center gap-1.5 flex-wrap justify-end shrink-0">
                {(journalEntry?.meaning) && (
                  <span className={`text-xs font-bold px-1.5 py-0.5 rounded ${meaningColor[journalEntry.meaning]}`}>
                    {meaningLabel[journalEntry.meaning]}
                  </span>
                )}
                {(journalEntry?.register) && (
                  <span className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">
                    {registerLabel[journalEntry.register]}
                  </span>
                )}
              </div>
            </div>

            {(journalEntry?.partOfSpeech || card.partOfSpeech) && (
              <span className="inline-block bg-indigo-100 text-indigo-700 text-xs font-medium px-2 py-0.5 rounded-full mb-2 w-fit">
                {journalEntry?.partOfSpeech || card.partOfSpeech}
              </span>
            )}

            <p className="text-slate-700 text-sm leading-relaxed mb-2">
              {journalEntry?.definition || card.definition}
            </p>

            <div className="space-y-1 text-sm">
              {(journalEntry?.exampleSentence) && (
                <div>
                  <span className="font-semibold text-slate-500">Example: </span>
                  <em className="text-slate-600">{journalEntry.exampleSentence}</em>
                </div>
              )}
              {(journalEntry?.synonyms || card.synonyms) && (
                <div>
                  <span className="font-semibold text-slate-500">Synonyms: </span>
                  <span className="text-slate-600">{journalEntry?.synonyms || card.synonyms}</span>
                </div>
              )}
              {(journalEntry?.antonyms || card.antonyms) && (
                <div>
                  <span className="font-semibold text-slate-500">Antonyms: </span>
                  <span className="text-slate-600">{journalEntry?.antonyms || card.antonyms}</span>
                </div>
              )}
              {journalEntry?.collocations && (
                <div>
                  <span className="font-semibold text-slate-500">Collocations: </span>
                  <span className="text-slate-600">{journalEntry.collocations}</span>
                </div>
              )}
              {journalEntry?.notes && (
                <div className="bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1.5 mt-1">
                  <span className="font-medium text-amber-700">Notes: </span>
                  <span className="text-amber-800">{journalEntry.notes}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-4 w-full">
        <button
          onClick={handleUnknown}
          className="flex-1 py-3 rounded-xl bg-rose-100 text-rose-700 font-semibold text-sm hover:bg-rose-200 active:scale-95 transition-all border border-rose-200"
        >
          Still Learning
        </button>
        <button
          onClick={handleFlip}
          className="p-3 rounded-xl bg-slate-100 text-slate-500 hover:bg-slate-200 active:scale-95 transition-all border border-slate-200"
          title="Flip card"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
        <button
          onClick={handleKnown}
          className="flex-1 py-3 rounded-xl bg-emerald-100 text-emerald-700 font-semibold text-sm hover:bg-emerald-200 active:scale-95 transition-all border border-emerald-200"
        >
          Got It!
        </button>
      </div>
    </div>
  );
}
