export type Meaning = 'POSITIVE' | 'NEUTRAL' | 'NEGATIVE';
export type Register = 'MORE_FORMAL' | 'ALL_SITUATIONS' | 'LESS_FORMAL';
export type CardStatus = 'NEW' | 'KNOWN' | 'UNKNOWN';

export interface Word {
  id: number;
  word: string;
  definition: string;
  partOfSpeech?: string;
  meaning?: Meaning;
  register?: Register;
  exampleSentence?: string;
  synonyms?: string;
  antonyms?: string;
  collocations?: string;
  createdAt: string;
}

export interface FlashcardCard {
  id: number;
  wordId: number;
  word: string;
  definition: string;
  partOfSpeech?: string;
  synonyms?: string;
  antonyms?: string;
  status: CardStatus;
  reviewCount: number;
}

export interface FlashcardStats {
  total: number;
  known: number;
  unknown: number;
  newCount: number;
}

export interface FlashcardSession {
  cards: FlashcardCard[];
  stats: FlashcardStats;
}

export interface JournalEntry {
  id: number;
  word?: Word;
  wordText: string;
  partOfSpeech?: string;
  meaning?: Meaning;
  register?: Register;
  definition?: string;
  exampleSentence?: string;
  synonyms?: string;
  antonyms?: string;
  collocations?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface JournalEntryDTO {
  wordId?: number;
  wordText?: string;
  partOfSpeech?: string;
  meaning?: Meaning;
  register?: Register;
  definition?: string;
  exampleSentence?: string;
  synonyms?: string;
  antonyms?: string;
  collocations?: string;
  notes?: string;
}
