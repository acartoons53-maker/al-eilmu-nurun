
import React, { useState } from 'react';
import { FatwaResponse } from '../types';

interface ManuscriptResultProps {
  response: FatwaResponse;
  onBookmark?: (response: FatwaResponse) => void;
  isBookmarked?: boolean;
}

const CopyButton: React.FC<{ text: string; label: string }> = ({ text, label }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) { console.error('Failed to copy', err); }
  };

  return (
    <button
      onClick={handleCopy}
      className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[10px] sm:text-xs font-bold transition-all border shadow-sm ${
        copied
          ? 'bg-green-100 border-green-300 text-green-700'
          : 'bg-white/80 border-[#d4af37]/30 text-[#064e3b] dark:bg-black/40 dark:text-[#f1d592]'
      }`}
    >
      <span>{copied ? '✅' : '📋'}</span>
      <span>{copied ? 'کاپی ہو گیا' : 'کاپی'}</span>
    </button>
  );
};

const ManuscriptResult: React.FC<ManuscriptResultProps> = ({ response, onBookmark, isBookmarked }) => {
  return (
    <div className="manuscript-paper p-6 sm:p-10 md:p-16 mb-8 relative overflow-hidden rounded-sm border-4 border-double border-[#d4af37] animate-[fadeIn_0.5s_ease-out]">
      <div className="absolute top-1 left-1 right-1 bottom-1 border border-[#d4af37]/20 pointer-events-none"></div>
      
      <div className="absolute top-3 left-3 z-20">
        <button 
          onClick={() => onBookmark?.(response)}
          className={`p-2 rounded-full border-2 transition-all ${
            isBookmarked ? 'bg-[#d4af37] text-[#064e3b]' : 'border-[#d4af37]/30 text-[#d4af37]'
          }`}
        >
          <span className="text-xl">{isBookmarked ? '★' : '☆'}</span>
        </button>
      </div>

      <div className="text-center mb-10">
        <div className="inline-block px-8 py-2 border-y-2 border-[#d4af37] text-[#064e3b] dark:text-[#f1d592] font-amiri text-2xl font-bold">
          بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ
        </div>
      </div>

      <div className="text-right space-y-10 relative z-10">
        {/* Summary مع دلیل */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-2xl font-bold text-[#064e3b] dark:text-[#f1d592] font-amiri">خلاصہ مع دلیل</h3>
            <CopyButton text={response.summary} label="خلاصہ" />
          </div>
          <p className="text-lg sm:text-2xl leading-[2.2] text-gray-900 dark:text-gray-100 font-bold border-r-4 border-[#064e3b] dark:border-[#d4af37] pr-6">
            {response.summary}
          </p>
        </section>

        {/* Quranic Evidence */}
        <section className="bg-white/60 dark:bg-black/20 p-6 rounded-xl border border-[#d4af37]/20">
           <div className="flex justify-between items-center mb-4">
             <span className="bg-[#064e3b] text-[#f1d592] px-4 py-1 rounded-full text-xs font-bold">دلیل من القرآن</span>
             <CopyButton text={response.quran} label="آیت" />
           </div>
          <p className="text-xl sm:text-3xl font-amiri leading-[2.5] text-gray-800 dark:text-[#e2e8f0] text-center bg-[#fdfbf7]/80 dark:bg-black/40 p-6 rounded mb-4">
            {response.quran}
          </p>
          <div className="text-base sm:text-lg leading-[2] font-amiri text-gray-700 dark:text-gray-300">
            <strong>شانِ نزول:</strong> {response.shanNuzul}
          </div>
        </section>

        {/* Research References */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-bold text-[#854d0e] dark:text-[#f1d592] font-amiri">📚 تحقیقی مآخذ و مراجع (Daleel)</h3>
            <div className="flex gap-2">
               <CopyButton text={response.tafsir} label="تفسیر" />
               <CopyButton text={response.fiqh} label="فقہ" />
            </div>
          </div>
          <div className="space-y-6">
            <div className="bg-white/40 dark:bg-black/10 p-6 rounded-xl border-l-4 border-[#d4af37]">
              <h4 className="font-bold text-[#064e3b] dark:text-[#f1d592] mb-2 underline">تفسیری دلیل (13 کتب سے):</h4>
              <div className="text-base sm:text-xl leading-[2.5] font-amiri whitespace-pre-wrap">{response.tafsir}</div>
            </div>
            
            <div className="bg-white/40 dark:bg-black/10 p-6 rounded-xl border-l-4 border-[#064e3b]">
              <h4 className="font-bold text-[#064e3b] dark:text-[#f1d592] mb-2 underline">فقہی دلیل (27 کتب سے):</h4>
              <div className="text-base sm:text-xl leading-[2.5] font-amiri whitespace-pre-wrap">{response.fiqh}</div>
            </div>
          </div>
        </section>

        {/* Hadith & Views */}
        <div className="grid lg:grid-cols-2 gap-8">
          <section className="bg-[#064e3b]/5 p-6 rounded-lg border-t-4 border-[#064e3b]">
            <h3 className="font-bold text-[#064e3b] dark:text-[#f1d592] mb-3">💎 حدیثِ مبارکہ</h3>
            <div className="text-base sm:text-lg leading-[2.2] font-amiri">{response.hadith}</div>
          </section>

          <section className="bg-[#d4af37]/5 p-6 rounded-lg border-t-4 border-[#d4af37]">
            <h3 className="font-bold text-[#064e3b] dark:text-[#f1d592] mb-3">🖋️ آراءِ اکابر</h3>
            <div className="text-base sm:text-lg leading-[2.2] font-amiri font-bold">{response.madarisViews}</div>
          </section>
        </div>
      </div>
      
      <div className="mt-16 flex justify-between items-center border-t border-[#d4af37]/30 pt-10">
        <div>
          <p className="text-xs font-amiri text-gray-500">تاریخ: {new Date().toLocaleDateString('ur-PK')}</p>
        </div>
        <div className="flex items-center gap-4">
          <p className="text-2xl font-bold text-[#d4af37] font-amiri">واللہ تعالیٰ اعلم</p>
          <div className="w-12 h-12 opacity-30">
            <img src="https://www.transparenttextures.com/patterns/islamic-art.png" alt="seal" className="invert" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default ManuscriptResult;
