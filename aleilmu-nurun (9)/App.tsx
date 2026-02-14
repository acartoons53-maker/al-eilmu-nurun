
import React, { useState, useEffect } from 'react';
import { Category, FatwaResponse, SavedFatwa } from './types';
import { getFatwaResponse } from './services/geminiService';
import ManuscriptResult from './components/ManuscriptResult';

const App: React.FC = () => {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<FatwaResponse | null>(null);
  const [activeCategory, setActiveCategory] = useState<Category | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [savedItems, setSavedItems] = useState<SavedFatwa[]>([]);
  const [showSaved, setShowSaved] = useState(false);
  const [isOffline, setIsOffline] = useState(!navigator.onLine);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [expandedSavedId, setExpandedSavedId] = useState<string | null>(null);

  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('noor_theme');
    if (saved === 'dark' || saved === 'light') return saved;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });

  // Sync Theme
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem('noor_theme', theme);
  }, [theme]);

  // Network Status
  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Persistent Database
  useEffect(() => {
    const stored = localStorage.getItem('noor_database_v2');
    if (stored) {
      try {
        setSavedItems(JSON.parse(stored));
      } catch (e) { console.error("DB Load Error", e); }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('noor_database_v2', JSON.stringify(savedItems));
  }, [savedItems]);

  const handleSearch = async (e?: React.FormEvent, category?: Category) => {
    if (e) e.preventDefault();
    if (!query.trim()) return;

    if (isOffline) {
      setError('آپ آف لائن ہیں! مآخذ تک رسائی ممکن نہیں۔');
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);
    setShowSaved(false);
    setActiveCategory(category || null);

    try {
      const response = await getFatwaResponse(query, category);
      setResult(response);
    } catch (err: any) {
      setError(err.message || 'تحقیق کے دوران دشواری پیش آئی۔');
    } finally {
      setLoading(false);
    }
  };

  const toggleBookmark = (fatwa: FatwaResponse) => {
    const isBookmarked = savedItems.some(item => item.summary === fatwa.summary);
    if (isBookmarked) {
      setSavedItems(prev => prev.filter(item => item.summary !== fatwa.summary));
    } else {
      const newItem: SavedFatwa = { 
        ...fatwa, 
        id: crypto.randomUUID(), 
        timestamp: Date.now(), 
        queryTitle: query || 'علمی تحقیق' 
      };
      setSavedItems(prev => [newItem, ...prev]);
    }
  };

  const categoriesList = [
    { name: Category.FIQH, icon: '⚖️', color: 'border-blue-500' },
    { name: Category.TAFSIR, icon: '📖', color: 'border-green-500' },
    { name: Category.LINGUISTICS, icon: '🖋️', color: 'border-purple-500' },
    { name: Category.HISTORY, icon: '📜', color: 'border-orange-500' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#fdfbf7] dark:bg-[#021a13] transition-colors overflow-x-hidden">
      <header className="w-full bg-[#064e3b] dark:bg-[#01140e] text-white py-12 px-4 text-center border-b-4 border-[#d4af37] relative">
        <div className="absolute top-4 left-4 right-4 flex justify-between items-center z-30">
          <button 
            onClick={() => setShowSaved(!showSaved)} 
            className="bg-[#d4af37] text-[#064e3b] px-4 py-1.5 rounded-full font-bold text-xs shadow-xl active:scale-95"
          >
            {showSaved ? 'واپس' : '★ علمی خزانہ'}
          </button>
          <button 
            onClick={() => setTheme(t => t === 'light' ? 'dark' : 'light')} 
            className="w-10 h-10 bg-white/5 rounded-full flex items-center justify-center border border-white/10"
          >
            {theme === 'light' ? '🌙' : '☀️'}
          </button>
        </div>
        <h1 className="text-5xl sm:text-7xl font-amiri font-bold text-[#f1d592] drop-shadow-md">العلم نور من الهي</h1>
        <p className="mt-2 opacity-80 font-amiri text-sm sm:text-lg">مستند اسلامی تحقیق، فقہی رہنمائی اور تفسیری مآخذ</p>
      </header>

      <main className="w-full max-w-4xl mx-auto px-4 py-8 -mt-10 z-20 flex-grow">
        {showSaved ? (
          <div className="bg-white dark:bg-[#0b1c16] p-6 rounded-2xl shadow-2xl border-t-8 border-[#d4af37]">
            <h2 className="text-2xl font-bold font-amiri text-[#064e3b] dark:text-[#f1d592] mb-6 border-b pb-4">محفوظ شدہ علمی خزانہ ({savedItems.length})</h2>
            {savedItems.length === 0 ? (
              <div className="py-20 text-center opacity-40 font-amiri text-lg">خزانہ ابھی خالی ہے...</div>
            ) : (
              <div className="grid gap-4">
                {savedItems.map(item => (
                  <div key={item.id} onClick={() => { setResult(item); setShowSaved(false); }} className="p-4 bg-gray-50 dark:bg-black/20 rounded-xl border-r-4 border-[#d4af37] cursor-pointer hover:shadow-md transition-all">
                    <h3 className="font-bold font-amiri text-lg text-[#064e3b] dark:text-[#f1d592]">{item.queryTitle}</h3>
                    <p className="text-sm font-amiri line-clamp-1 opacity-70">{item.summary}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <>
            <div className="bg-white dark:bg-[#0b1c16] p-6 sm:p-12 rounded-2xl shadow-2xl border-t-8 border-[#d4af37]">
              <form onSubmit={(e) => handleSearch(e)} className="mb-8">
                <div className="relative group">
                  <textarea
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="اپنی آیت یا فقہی سوال یہاں درج کریں..."
                    rows={2}
                    className="w-full p-6 pr-14 rounded-2xl border-2 border-[#d4af37]/40 bg-white dark:bg-[#050f0c] text-black dark:text-white text-right text-xl outline-none focus:border-[#d4af37] font-bold resize-none shadow-inner"
                  />
                  <span className="absolute right-5 top-8 text-3xl opacity-50">🔍</span>
                </div>
                <button type="submit" disabled={loading} className={`w-full mt-4 py-4 gold-gradient text-[#064e3b] font-bold text-xl rounded-2xl shadow-lg transition-all ${loading ? 'opacity-50' : 'hover:scale-[1.01] active:scale-95'}`}>
                  {loading ? 'اوراقِ علم کی تلاش...' : 'جامع تحقیق شروع کریں'}
                </button>
              </form>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {categoriesList.map(c => (
                  <button 
                    key={c.name} 
                    onClick={() => handleSearch(undefined, c.name)}
                    disabled={loading || !query.trim()}
                    className={`bg-gray-50 dark:bg-white/5 p-4 rounded-xl border-b-4 ${c.color} flex flex-col items-center hover:bg-[#d4af37]/10 transition-all ${!query.trim() ? 'opacity-50' : ''}`}
                  >
                    <span className="text-3xl mb-2">{c.icon}</span>
                    <span className="text-xs font-bold font-amiri dark:text-[#f1d592] text-center leading-tight">{c.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {loading && (
              <div className="py-24 text-center flex flex-col items-center">
                <div className="w-16 h-16 border-4 border-[#d4af37] border-t-transparent rounded-full animate-spin mb-6"></div>
                <p className="font-amiri text-xl text-[#064e3b] dark:text-[#f1d592] animate-pulse">مستند مآخذ اور فقہی جزئیات کی ورق گردانی ہو رہی ہے...</p>
              </div>
            )}

            {error && (
              <div className="bg-red-50 dark:bg-red-950/20 p-8 rounded-2xl text-red-600 dark:text-red-400 text-right font-amiri mt-8 border-r-8 border-red-500 shadow-xl whitespace-pre-wrap leading-relaxed">
                <h4 className="font-bold text-lg mb-2">ضروری انتباہ:</h4>
                {error}
              </div>
            )}
            
            {result && !loading && (
              <div className="mt-12">
                <div className="mb-6 text-center">
                   <span className="bg-[#064e3b] text-[#f1d592] px-8 py-2.5 rounded-full font-bold font-amiri text-lg shadow-xl border-2 border-[#d4af37]">
                    تحقیق کا میدان: {activeCategory || "جامع علمی مآخذ"}
                  </span>
                </div>
                <ManuscriptResult 
                  response={result} 
                  onBookmark={toggleBookmark} 
                  isBookmarked={savedItems.some(item => item.summary === result.summary)} 
                />
              </div>
            )}
          </>
        )}
      </main>

      <footer className="py-12 text-center opacity-40 text-xs font-amiri dark:text-white border-t border-[#d4af37]/10 mt-10">
        <p className="text-lg mb-1 font-bold">العلم نور من الهي</p>
        <p className="text-sm mb-2 font-bold text-[#d4af37]">ربيع العالم بن نورالقادر</p>
        <p>© {new Date().getFullYear()} - مستند اسلامی ڈیجیٹل کتب خانہ</p>
      </footer>
    </div>
  );
};

export default App;
