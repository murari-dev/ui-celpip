import { Word, FlashcardSession, FlashcardStats, JournalEntry, JournalEntryDTO } from '@/types';

const BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8080/api';

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) throw new Error(`API error ${res.status}: ${await res.text()}`);
  if (res.status === 204) return undefined as T;
  return res.json();
}

export const api = {
  words: {
    getAll: (q?: string) =>
      request<Word[]>(`/words${q ? `?q=${encodeURIComponent(q)}` : ''}`),
    getById: (id: number) => request<Word>(`/words/${id}`),
    update: (id: number, data: Partial<Word>) =>
      request<Word>(`/words/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  },

  flashcards: {
    getSession: (count = 10) =>
      request<FlashcardSession>(`/flashcards/session?count=${count}`),
    markKnown: (wordId: number) =>
      request<void>(`/flashcards/${wordId}/known`, { method: 'POST' }),
    markUnknown: (wordId: number) =>
      request<void>(`/flashcards/${wordId}/unknown`, { method: 'POST' }),
    getStats: () => request<FlashcardStats>('/flashcards/stats'),
  },

  journal: {
    getAll: () => request<JournalEntry[]>('/journal'),
    getById: (id: number) => request<JournalEntry>(`/journal/${id}`),
    getByWordId: (wordId: number) => request<JournalEntry[]>(`/journal/word/${wordId}`),
    create: (data: JournalEntryDTO) =>
      request<JournalEntry>('/journal', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: number, data: JournalEntryDTO) =>
      request<JournalEntry>(`/journal/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id: number) =>
      request<void>(`/journal/${id}`, { method: 'DELETE' }),
    seedFromWords: () =>
      request<{ created: number }>('/journal/seed-words', { method: 'POST' }),
    seedFromDetailed: () =>
      request<{ created: number }>('/journal/seed-detailed', { method: 'POST' }),
  },
};
