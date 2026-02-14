
export enum Category {
  FIQH = 'فقہ و فتاویٰ',
  TAFSIR = 'تفسیر و حدیث',
  LINGUISTICS = 'لغوی تحقیق',
  HISTORY = 'تاریخِ اسلام'
}

export interface FatwaResponse {
  summary: string;
  quran: string;
  shanNuzul: string; 
  tafsir: string; 
  hadith: string;
  fiqh: string;
  madarisViews: string;
}

export interface SavedFatwa extends FatwaResponse {
  id: string;
  timestamp: number;
  queryTitle: string;
}

export interface Message {
  role: 'user' | 'assistant';
  content: string;
  response?: FatwaResponse;
}
