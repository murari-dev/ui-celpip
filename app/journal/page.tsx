'use client';

import { useEffect, useState, useCallback } from 'react';
import { api } from '@/lib/api';
import { JournalEntry, JournalEntryDTO, Meaning, Register, Word } from '@/types';
import { Plus, Trash2, Edit2, X, Check, BookMarked, ChevronDown, ChevronUp, Sparkles } from 'lucide-react';

const EMPTY_FORM: JournalEntryDTO = {
  wordText: '', partOfSpeech: '', definition: '', exampleSentence: '',
  synonyms: '', antonyms: '', collocations: '', notes: '',
};

export default function JournalPage() {
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [words, setWords] = useState<Word[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<JournalEntry | null>(null);
  const [form, setForm] = useState<JournalEntryDTO>(EMPTY_FORM);
  const [expanded, setExpanded] = useState<number | null>(null);
  const [seeding, setSeeding] = useState(false);

  const handleSeedFromWords = async () => {
    if (!confirm('Generate journal entries for all words that don\'t have one yet?')) return;
    setSeeding(true);
    try {
      const { created } = await api.journal.seedFromDetailed();
      await load();
      alert(`Done — ${created} new entries created.`);
    } finally {
      setSeeding(false);
    }
  };

  const load = useCallback(async () => {
    const [ents, ws] = await Promise.all([api.journal.getAll(), api.words.getAll()]);
    setEntries(ents);
    setWords(ws);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, []);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setShowForm(true);
  };

  const openEdit = (e: JournalEntry) => {
    setEditing(e);
    setForm({
      wordId: e.word?.id,
      wordText: e.wordText || '',
      partOfSpeech: e.partOfSpeech || '',
      meaning: e.meaning,
      register: e.register,
      definition: e.definition || '',
      exampleSentence: e.exampleSentence || '',
      synonyms: e.synonyms || '',
      antonyms: e.antonyms || '',
      collocations: e.collocations || '',
      notes: e.notes || '',
    });
    setShowForm(true);
  };

  const handleSave = async () => {
    const dto: JournalEntryDTO = {
      ...form,
      wordText: form.wordText?.trim() || undefined,
    };
    if (editing) {
      const updated = await api.journal.update(editing.id, dto);
      setEntries(es => es.map(e => e.id === editing.id ? updated : e));
    } else {
      const created = await api.journal.create(dto);
      setEntries(es => [created, ...es]);
    }
    setShowForm(false);
    setEditing(null);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this journal entry?')) return;
    await api.journal.delete(id);
    setEntries(es => es.filter(e => e.id !== id));
  };

  const handleWordSelect = (wordId: string) => {
    const id = Number(wordId);
    const w = words.find(w => w.id === id);
    if (w) {
      setForm(f => ({
        ...f, wordId: id,
        wordText: w.word,
        definition: w.definition || f.definition || '',
        partOfSpeech: w.partOfSpeech || f.partOfSpeech || '',
        meaning: w.meaning || f.meaning,
        register: w.register || f.register,
        synonyms: w.synonyms || f.synonyms || '',
        antonyms: w.antonyms || f.antonyms || '',
        collocations: w.collocations || f.collocations || '',
        exampleSentence: w.exampleSentence || f.exampleSentence || '',
      }));
    } else {
      setForm(f => ({ ...f, wordId: undefined }));
    }
  };

  const setField = (key: keyof JournalEntryDTO, val: string) =>
    setForm(f => ({ ...f, [key]: val || undefined }));

  const meaningLabel: Record<Meaning, string> = { POSITIVE: '+', NEUTRAL: 'N', NEGATIVE: '-' };
  const registerLabel: Record<Register, string> = {
    MORE_FORMAL: 'More Formal', ALL_SITUATIONS: 'All Situations', LESS_FORMAL: 'Less Formal'
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Vocabulary Journal</h1>
          <p className="text-slate-500 text-sm mt-0.5">{entries.length} entries</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleSeedFromWords}
            disabled={seeding}
            className="flex items-center gap-1.5 bg-slate-100 text-slate-700 px-3 py-2 rounded-xl text-sm font-medium hover:bg-slate-200 active:scale-95 transition-all disabled:opacity-50"
          >
            <Sparkles className="w-4 h-4" /> {seeding ? 'Generating...' : 'Generate All'}
          </button>
          <button
            onClick={openCreate}
            className="flex items-center gap-1.5 bg-indigo-600 text-white px-3 py-2 rounded-xl text-sm font-medium hover:bg-indigo-700 active:scale-95 transition-all"
          >
            <Plus className="w-4 h-4" /> New Entry
          </button>
        </div>
      </div>

      {showForm && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-lg p-5">
          <h2 className="text-base font-bold text-slate-800 mb-4 flex items-center gap-2">
            <BookMarked className="w-4 h-4 text-indigo-500" />
            {editing ? 'Edit Entry' : 'New Journal Entry'}
          </h2>

          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="label">Link to Word (optional)</label>
                <select
                  value={form.wordId || ''}
                  onChange={e => handleWordSelect(e.target.value)}
                  className="input"
                >
                  <option value="">— Enter word manually —</option>
                  {words.map(w => (
                    <option key={w.id} value={w.id}>{w.word}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">Word *</label>
                <input
                  type="text"
                  value={form.wordText || ''}
                  onChange={e => setField('wordText', e.target.value)}
                  placeholder="Enter word"
                  className="input"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="label">Part of Speech</label>
                <select
                  value={form.partOfSpeech || ''}
                  onChange={e => setField('partOfSpeech', e.target.value)}
                  className="input"
                >
                  <option value="">— Select —</option>
                  {['noun', 'verb', 'adjective', 'adverb', 'phrase', 'idiom', 'preposition', 'conjunction'].map(p => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">Meaning</label>
                <select
                  value={form.meaning || ''}
                  onChange={e => setField('meaning', e.target.value as Meaning)}
                  className="input"
                >
                  <option value="">— Select —</option>
                  <option value="POSITIVE">Positive (+)</option>
                  <option value="NEUTRAL">Neutral (N)</option>
                  <option value="NEGATIVE">Negative (-)</option>
                </select>
              </div>
              <div>
                <label className="label">Register</label>
                <select
                  value={form.register || ''}
                  onChange={e => setField('register', e.target.value as Register)}
                  className="input"
                >
                  <option value="">— Select —</option>
                  <option value="MORE_FORMAL">More Formal</option>
                  <option value="ALL_SITUATIONS">All Situations</option>
                  <option value="LESS_FORMAL">Less Formal</option>
                </select>
              </div>
            </div>

            <div>
              <label className="label">Definition</label>
              <textarea
                value={form.definition || ''}
                onChange={e => setField('definition', e.target.value)}
                placeholder="Write the definition..."
                rows={2}
                className="input resize-none"
              />
            </div>

            <div>
              <label className="label">Example Sentence</label>
              <textarea
                value={form.exampleSentence || ''}
                onChange={e => setField('exampleSentence', e.target.value)}
                placeholder="Write an example sentence using this word..."
                rows={2}
                className="input resize-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="label">Synonyms</label>
                <input
                  type="text"
                  value={form.synonyms || ''}
                  onChange={e => setField('synonyms', e.target.value)}
                  placeholder="happy, joyful, ..."
                  className="input"
                />
              </div>
              <div>
                <label className="label">Antonyms</label>
                <input
                  type="text"
                  value={form.antonyms || ''}
                  onChange={e => setField('antonyms', e.target.value)}
                  placeholder="sad, upset, ..."
                  className="input"
                />
              </div>
              <div>
                <label className="label">Collocations</label>
                <input
                  type="text"
                  value={form.collocations || ''}
                  onChange={e => setField('collocations', e.target.value)}
                  placeholder="e.g., feel happy, ..."
                  className="input"
                />
              </div>
            </div>

            <div>
              <label className="label">Personal Notes</label>
              <textarea
                value={form.notes || ''}
                onChange={e => setField('notes', e.target.value)}
                placeholder="Any additional notes or mnemonics..."
                rows={2}
                className="input resize-none"
              />
            </div>

            <div className="flex justify-end gap-2">
              <button
                onClick={() => { setShowForm(false); setEditing(null); }}
                className="flex items-center gap-1.5 text-sm text-slate-600 border border-slate-200 px-4 py-2 rounded-xl hover:bg-slate-50"
              >
                <X className="w-4 h-4" /> Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={!form.wordText?.trim()}
                className="flex items-center gap-1.5 text-sm text-white bg-indigo-600 px-4 py-2 rounded-xl hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed active:scale-95 transition-all"
              >
                <Check className="w-4 h-4" /> {editing ? 'Update' : 'Save Entry'}
              </button>
            </div>
          </div>
        </div>
      )}

      {loading ? (
        <div className="text-slate-400 text-sm text-center py-8">Loading journal...</div>
      ) : entries.length === 0 ? (
        <div className="text-center py-16 text-slate-400">
          <BookMarked className="w-10 h-10 mx-auto mb-3 opacity-40" />
          <p className="font-medium">No journal entries yet</p>
          <p className="text-sm mt-1">Click "New Entry" to start recording words</p>
        </div>
      ) : (
        <div className="space-y-3">
          {entries.map(e => (
            <div key={e.id} className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
              <div
                className="flex items-center gap-3 px-4 py-3 cursor-pointer hover:bg-slate-50"
                onClick={() => setExpanded(expanded === e.id ? null : e.id)}
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-semibold text-slate-800">{e.wordText}</span>
                    {e.partOfSpeech && (
                      <span className="text-xs bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full">{e.partOfSpeech}</span>
                    )}
                    {e.meaning && (
                      <span className={`text-xs font-bold px-1.5 rounded ${
                        e.meaning === 'POSITIVE' ? 'text-emerald-600 bg-emerald-50' :
                        e.meaning === 'NEGATIVE' ? 'text-rose-600 bg-rose-50' : 'text-slate-500 bg-slate-100'
                      }`}>{meaningLabel[e.meaning]}</span>
                    )}
                  </div>
                  {e.definition && <p className="text-sm text-slate-500 truncate mt-0.5">{e.definition}</p>}
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button onClick={(ev) => { ev.stopPropagation(); openEdit(e); }} className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50">
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={(ev) => { ev.stopPropagation(); handleDelete(e.id); }} className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                  {expanded === e.id ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                </div>
              </div>

              {expanded === e.id && (
                <div className="border-t border-slate-100 px-4 py-3 bg-slate-50/50 space-y-2 text-sm">
                  {e.register && (
                    <div className="flex items-center gap-2">
                      <span className="text-slate-500 font-medium">Register:</span>
                      <div className="flex items-center gap-1 text-slate-600">
                        {(['MORE_FORMAL', 'ALL_SITUATIONS', 'LESS_FORMAL'] as Register[]).map(r => (
                          <span key={r} className={`px-2 py-0.5 rounded-full text-xs ${e.register === r ? 'bg-indigo-600 text-white' : 'bg-slate-200 text-slate-500'}`}>
                            {registerLabel[r]}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                  {e.definition && <div><span className="font-medium text-slate-600">Definition: </span>{e.definition}</div>}
                  {e.exampleSentence && <div><span className="font-medium text-slate-600">Example: </span><em className="text-slate-700">{e.exampleSentence}</em></div>}
                  {e.synonyms && <div><span className="font-medium text-slate-600">Synonyms: </span>{e.synonyms}</div>}
                  {e.antonyms && <div><span className="font-medium text-slate-600">Antonyms: </span>{e.antonyms}</div>}
                  {e.collocations && <div><span className="font-medium text-slate-600">Collocations: </span>{e.collocations}</div>}
                  {e.notes && (
                    <div className="bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 mt-1">
                      <span className="font-medium text-amber-700">Notes: </span>
                      <span className="text-amber-800">{e.notes}</span>
                    </div>
                  )}
                  <div className="text-xs text-slate-400 pt-1">
                    Added {new Date(e.createdAt).toLocaleDateString()}
                    {e.updatedAt !== e.createdAt && ` · Updated ${new Date(e.updatedAt).toLocaleDateString()}`}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
