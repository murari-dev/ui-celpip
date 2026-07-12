'use client';

import { useEffect, useState, useCallback } from 'react';
import { api } from '@/lib/api';
import { JournalEntry, JournalEntryDTO, Meaning, Register, Word } from '@/types';
import { Search, ChevronDown, ChevronUp, Edit2, Check, X, BookMarked, Plus, Trash2 } from 'lucide-react';

export default function WordsPage() {
  const [words, setWords] = useState<Word[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState<number | null>(null);
  const [editing, setEditing] = useState<number | null>(null);
  const [editForm, setEditForm] = useState<Partial<Word>>({});

  const load = useCallback(async (q: string) => {
    setLoading(true);
    try {
      setWords(await api.words.getAll(q || undefined));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(''); }, []);

  useEffect(() => {
    const t = setTimeout(() => load(query), 300);
    return () => clearTimeout(t);
  }, [query]);

  const startEdit = (w: Word) => {
    setEditing(w.id);
    setEditForm({
      partOfSpeech: w.partOfSpeech || '',
      meaning: w.meaning,
      register: w.register,
      exampleSentence: w.exampleSentence || '',
      synonyms: w.synonyms || '',
      antonyms: w.antonyms || '',
      collocations: w.collocations || '',
    });
  };

  const saveEdit = async (id: number) => {
    const updated = await api.words.update(id, editForm);
    setWords(ws => ws.map(w => w.id === id ? updated : w));
    setEditing(null);
  };

  const cancelEdit = () => setEditing(null);

  const posColors: Record<string, string> = {
    noun: 'bg-blue-100 text-blue-700',
    verb: 'bg-green-100 text-green-700',
    adjective: 'bg-purple-100 text-purple-700',
    adverb: 'bg-orange-100 text-orange-700',
    phrase: 'bg-pink-100 text-pink-700',
    idiom: 'bg-amber-100 text-amber-700',
  };

  const getPosColor = (pos?: string) => {
    if (!pos) return 'bg-slate-100 text-slate-600';
    const key = pos.toLowerCase();
    return posColors[key] || 'bg-slate-100 text-slate-600';
  };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Word List</h1>
        <p className="text-slate-500 text-sm mt-0.5">{words.length} words found</p>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <input
          type="text"
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="Search words or definitions..."
          className="w-full pl-9 pr-4 py-2.5 border border-slate-200 rounded-xl bg-white text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-300"
        />
      </div>

      {loading ? (
        <div className="text-slate-400 text-sm text-center py-8">Loading...</div>
      ) : (
        <div className="space-y-2">
          {words.map(w => (
            <div key={w.id} className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
              <div
                className="flex items-center gap-3 px-4 py-3 cursor-pointer hover:bg-slate-50 transition-colors"
                onClick={() => setExpanded(expanded === w.id ? null : w.id)}
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-semibold text-slate-800">{w.word}</span>
                    {w.partOfSpeech && (
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${getPosColor(w.partOfSpeech)}`}>
                        {w.partOfSpeech}
                      </span>
                    )}
                    {w.meaning && (
                      <span className={`text-xs px-1.5 py-0.5 rounded font-bold ${
                        w.meaning === 'POSITIVE' ? 'text-emerald-600' :
                        w.meaning === 'NEGATIVE' ? 'text-rose-600' : 'text-slate-500'
                      }`}>
                        {w.meaning === 'POSITIVE' ? '+' : w.meaning === 'NEGATIVE' ? '-' : 'N'}
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-slate-500 truncate mt-0.5">{w.definition}</p>
                </div>
                {expanded === w.id ? (
                  <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                )}
              </div>

              {expanded === w.id && (
                <div className="border-t border-slate-100 px-4 py-3 bg-slate-50/50">
                  {editing === w.id ? (
                    <EditForm
                      form={editForm}
                      setForm={setEditForm}
                      onSave={() => saveEdit(w.id)}
                      onCancel={cancelEdit}
                    />
                  ) : (
                    <div className="space-y-2">
                      <div className="text-sm text-slate-700"><strong>Definition:</strong> {w.definition}</div>
                      {w.exampleSentence && <div className="text-sm text-slate-700"><strong>Example:</strong> <em>{w.exampleSentence}</em></div>}
                      {w.synonyms && <div className="text-sm text-slate-600"><strong>Synonyms:</strong> {w.synonyms}</div>}
                      {w.antonyms && <div className="text-sm text-slate-600"><strong>Antonyms:</strong> {w.antonyms}</div>}
                      {w.collocations && <div className="text-sm text-slate-600"><strong>Collocations:</strong> {w.collocations}</div>}
                      {w.register && (
                        <div className="text-sm text-slate-600">
                          <strong>Register:</strong> {w.register.replace('_', ' ').toLowerCase()}
                        </div>
                      )}
                      <button
                        onClick={() => startEdit(w)}
                        className="mt-2 flex items-center gap-1.5 text-xs text-indigo-600 hover:text-indigo-800 font-medium"
                      >
                        <Edit2 className="w-3 h-3" /> Edit details
                      </button>
                    </div>
                  )}
                  <WordJournalSection word={w} />
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function WordJournalSection({ word }: { word: Word }) {
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [loadingJ, setLoadingJ] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingEntry, setEditingEntry] = useState<JournalEntry | null>(null);
  const [form, setJForm] = useState<JournalEntryDTO>({});

  useEffect(() => {
    api.journal.getByWordId(word.id)
      .then(setEntries)
      .finally(() => setLoadingJ(false));
  }, [word.id]);

  const blankForm = (): JournalEntryDTO => ({
    wordId: word.id,
    wordText: word.word,
    partOfSpeech: word.partOfSpeech || '',
    meaning: word.meaning,
    register: word.register,
    definition: word.definition || '',
    exampleSentence: word.exampleSentence || '',
    synonyms: word.synonyms || '',
    antonyms: word.antonyms || '',
    collocations: word.collocations || '',
    notes: '',
  });

  const openCreate = () => {
    setEditingEntry(null);
    setJForm(blankForm());
    setShowForm(true);
  };

  const openEdit = (e: JournalEntry) => {
    setEditingEntry(e);
    setJForm({
      wordId: word.id,
      wordText: e.wordText,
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
    if (editingEntry) {
      const updated = await api.journal.update(editingEntry.id, form);
      setEntries(es => es.map(e => e.id === editingEntry.id ? updated : e));
    } else {
      const created = await api.journal.create(form);
      setEntries(es => [created, ...es]);
    }
    setShowForm(false);
    setEditingEntry(null);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this journal entry?')) return;
    await api.journal.delete(id);
    setEntries(es => es.filter(e => e.id !== id));
  };

  const sf = (key: keyof JournalEntryDTO, val: string) =>
    setJForm(f => ({ ...f, [key]: val || undefined }));

  const meaningLabel: Record<Meaning, string> = { POSITIVE: '+', NEUTRAL: 'N', NEGATIVE: '-' };
  const registerLabel: Record<Register, string> = {
    MORE_FORMAL: 'More Formal', ALL_SITUATIONS: 'All Situations', LESS_FORMAL: 'Less Formal',
  };

  return (
    <div className="border-t border-slate-100 mt-3 pt-3">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 uppercase tracking-wide">
          <BookMarked className="w-3.5 h-3.5 text-indigo-400" />
          Journal
          {entries.length > 0 && (
            <span className="text-xs bg-indigo-100 text-indigo-600 px-1.5 py-0.5 rounded-full normal-case tracking-normal font-medium">
              {entries.length}
            </span>
          )}
        </div>
        {!showForm && (
          <button
            onClick={openCreate}
            className="flex items-center gap-1 text-xs text-indigo-600 hover:text-indigo-800 font-medium"
          >
            <Plus className="w-3 h-3" /> Add Entry
          </button>
        )}
      </div>

      {loadingJ ? (
        <p className="text-xs text-slate-400 py-1">Loading...</p>
      ) : (
        <>
          {showForm && (
            <div className="bg-indigo-50/60 rounded-xl border border-indigo-100 p-4 mb-3 space-y-3">
              <p className="text-xs font-bold text-slate-600 uppercase tracking-wide">
                {editingEntry ? 'Edit Journal Entry' : 'New Journal Entry'} — <span className="normal-case font-semibold text-indigo-600">{word.word}</span>
              </p>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="text-xs font-medium text-slate-500 block mb-1">Part of Speech</label>
                  <select value={form.partOfSpeech || ''} onChange={e => sf('partOfSpeech', e.target.value)}
                    className="w-full text-xs border border-slate-200 rounded-lg px-2 py-1.5 bg-white focus:outline-none focus:ring-1 focus:ring-indigo-300">
                    <option value="">— Select —</option>
                    {['noun', 'verb', 'adjective', 'adverb', 'phrase', 'idiom', 'preposition', 'conjunction'].map(p => (
                      <option key={p} value={p}>{p}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-500 block mb-1">Meaning</label>
                  <select value={form.meaning || ''} onChange={e => sf('meaning', e.target.value)}
                    className="w-full text-xs border border-slate-200 rounded-lg px-2 py-1.5 bg-white focus:outline-none focus:ring-1 focus:ring-indigo-300">
                    <option value="">— Select —</option>
                    <option value="POSITIVE">Positive (+)</option>
                    <option value="NEUTRAL">Neutral (N)</option>
                    <option value="NEGATIVE">Negative (-)</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-500 block mb-1">Register</label>
                  <select value={form.register || ''} onChange={e => sf('register', e.target.value)}
                    className="w-full text-xs border border-slate-200 rounded-lg px-2 py-1.5 bg-white focus:outline-none focus:ring-1 focus:ring-indigo-300">
                    <option value="">— Select —</option>
                    <option value="MORE_FORMAL">More Formal</option>
                    <option value="ALL_SITUATIONS">All Situations</option>
                    <option value="LESS_FORMAL">Less Formal</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-medium text-slate-500 block mb-1">Definition</label>
                <textarea value={form.definition || ''} onChange={e => sf('definition', e.target.value)}
                  rows={2} className="w-full text-xs border border-slate-200 rounded-lg px-3 py-1.5 bg-white resize-none focus:outline-none focus:ring-1 focus:ring-indigo-300" />
              </div>

              <div>
                <label className="text-xs font-medium text-slate-500 block mb-1">Example Sentence</label>
                <textarea value={form.exampleSentence || ''} onChange={e => sf('exampleSentence', e.target.value)}
                  rows={2} placeholder="Write a sentence using this word..."
                  className="w-full text-xs border border-slate-200 rounded-lg px-3 py-1.5 bg-white resize-none focus:outline-none focus:ring-1 focus:ring-indigo-300" />
              </div>

              <div className="grid grid-cols-3 gap-2">
                {(['synonyms', 'antonyms', 'collocations'] as const).map(field => (
                  <div key={field}>
                    <label className="text-xs font-medium text-slate-500 block mb-1 capitalize">{field}</label>
                    <input type="text" value={(form[field] as string) || ''} onChange={e => sf(field, e.target.value)}
                      className="w-full text-xs border border-slate-200 rounded-lg px-2 py-1.5 bg-white focus:outline-none focus:ring-1 focus:ring-indigo-300" />
                  </div>
                ))}
              </div>

              <div>
                <label className="text-xs font-medium text-slate-500 block mb-1">Personal Notes</label>
                <textarea value={form.notes || ''} onChange={e => sf('notes', e.target.value)}
                  rows={2} placeholder="Mnemonics, context, observations..."
                  className="w-full text-xs border border-slate-200 rounded-lg px-3 py-1.5 bg-white resize-none focus:outline-none focus:ring-1 focus:ring-indigo-300" />
              </div>

              <div className="flex justify-end gap-2">
                <button onClick={() => { setShowForm(false); setEditingEntry(null); }}
                  className="flex items-center gap-1 text-xs text-slate-500 border border-slate-200 px-3 py-1.5 rounded-lg hover:bg-slate-50">
                  <X className="w-3 h-3" /> Cancel
                </button>
                <button onClick={handleSave}
                  className="flex items-center gap-1 text-xs text-white bg-indigo-600 hover:bg-indigo-700 px-3 py-1.5 rounded-lg active:scale-95 transition-all">
                  <Check className="w-3 h-3" /> {editingEntry ? 'Update' : 'Save Entry'}
                </button>
              </div>
            </div>
          )}

          {entries.length === 0 && !showForm ? (
            <p className="text-xs text-slate-400 italic py-1">No entries yet — click Add Entry to start.</p>
          ) : (
            <div className="space-y-2">
              {entries.map(e => (
                <div key={e.id} className="bg-white rounded-lg border border-slate-200 p-3 text-xs space-y-1.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 flex-wrap">
                      {e.partOfSpeech && (
                        <span className="bg-indigo-100 text-indigo-700 px-1.5 py-0.5 rounded-full">{e.partOfSpeech}</span>
                      )}
                      {e.meaning && (
                        <span className={`font-bold ${e.meaning === 'POSITIVE' ? 'text-emerald-600' : e.meaning === 'NEGATIVE' ? 'text-rose-600' : 'text-slate-500'}`}>
                          {meaningLabel[e.meaning]}
                        </span>
                      )}
                      {e.register && (
                        <span className="text-slate-400">{registerLabel[e.register]}</span>
                      )}
                    </div>
                    <div className="flex items-center gap-1">
                      <button onClick={() => openEdit(e)} className="p-1 text-slate-400 hover:text-indigo-600 rounded">
                        <Edit2 className="w-3 h-3" />
                      </button>
                      <button onClick={() => handleDelete(e.id)} className="p-1 text-slate-400 hover:text-rose-600 rounded">
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                  {e.definition && <div className="text-slate-700"><span className="font-medium">Definition:</span> {e.definition}</div>}
                  {e.exampleSentence && (
                    <div className="text-slate-700"><span className="font-medium">Example:</span> <em className="text-slate-600">{e.exampleSentence}</em></div>
                  )}
                  {e.synonyms && <div className="text-slate-600"><span className="font-medium">Synonyms:</span> {e.synonyms}</div>}
                  {e.antonyms && <div className="text-slate-600"><span className="font-medium">Antonyms:</span> {e.antonyms}</div>}
                  {e.collocations && <div className="text-slate-600"><span className="font-medium">Collocations:</span> {e.collocations}</div>}
                  {e.notes && (
                    <div className="bg-amber-50 border border-amber-100 rounded px-2 py-1.5">
                      <span className="font-medium text-amber-700">Notes:</span>{' '}
                      <span className="text-amber-800">{e.notes}</span>
                    </div>
                  )}
                  <div className="text-slate-400 pt-0.5">{new Date(e.createdAt).toLocaleDateString()}</div>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}

function EditForm({
  form, setForm, onSave, onCancel
}: {
  form: Partial<Word>;
  setForm: (f: Partial<Word>) => void;
  onSave: () => void;
  onCancel: () => void;
}) {
  const f = (key: keyof Word, value: string) => setForm({ ...form, [key]: value || undefined });

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-xs font-medium text-slate-500 block mb-1">Part of Speech</label>
          <select
            value={form.partOfSpeech || ''}
            onChange={e => f('partOfSpeech', e.target.value)}
            className="w-full text-sm border border-slate-200 rounded-lg px-2 py-1.5 bg-white"
          >
            <option value="">— Select —</option>
            {['noun', 'verb', 'adjective', 'adverb', 'phrase', 'idiom', 'preposition', 'conjunction'].map(p => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-xs font-medium text-slate-500 block mb-1">Meaning</label>
          <select
            value={form.meaning || ''}
            onChange={e => f('meaning', e.target.value)}
            className="w-full text-sm border border-slate-200 rounded-lg px-2 py-1.5 bg-white"
          >
            <option value="">— Select —</option>
            <option value="POSITIVE">Positive (+)</option>
            <option value="NEUTRAL">Neutral (N)</option>
            <option value="NEGATIVE">Negative (-)</option>
          </select>
        </div>
        <div>
          <label className="text-xs font-medium text-slate-500 block mb-1">Register</label>
          <select
            value={form.register || ''}
            onChange={e => f('register', e.target.value)}
            className="w-full text-sm border border-slate-200 rounded-lg px-2 py-1.5 bg-white"
          >
            <option value="">— Select —</option>
            <option value="MORE_FORMAL">More Formal</option>
            <option value="ALL_SITUATIONS">All Situations</option>
            <option value="LESS_FORMAL">Less Formal</option>
          </select>
        </div>
      </div>

      {(['exampleSentence', 'synonyms', 'antonyms', 'collocations'] as const).map(field => (
        <div key={field}>
          <label className="text-xs font-medium text-slate-500 block mb-1 capitalize">
            {field.replace(/([A-Z])/g, ' $1')}
          </label>
          <input
            type="text"
            value={(form[field] as string) || ''}
            onChange={e => f(field, e.target.value)}
            className="w-full text-sm border border-slate-200 rounded-lg px-3 py-1.5 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-200"
          />
        </div>
      ))}

      <div className="flex gap-2 justify-end">
        <button onClick={onCancel} className="flex items-center gap-1 text-xs text-slate-500 hover:text-slate-700 px-3 py-1.5 border border-slate-200 rounded-lg">
          <X className="w-3 h-3" /> Cancel
        </button>
        <button onClick={onSave} className="flex items-center gap-1 text-xs text-white bg-indigo-600 hover:bg-indigo-700 px-3 py-1.5 rounded-lg">
          <Check className="w-3 h-3" /> Save
        </button>
      </div>
    </div>
  );
}
