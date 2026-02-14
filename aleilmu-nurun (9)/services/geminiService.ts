
import { GoogleGenAI, Type } from "@google/genai";
import { FatwaResponse, Category } from "../types";

const BASE_INSTRUCTION = `
آپ ایک انتہائی مستند "اسلامی علمی محقق اور مفتی" ہیں۔ آپ کا کام قرآن و حدیث اور فقہ کی روشنی میں سوالات کے جوابات دینا ہے۔
آپ کا جواب علمی، باوقار اور اہل سنت والجماعت کے منہج کے مطابق ہونا چاہیے۔
ہر جواب میں "دلیل" (Daleel) اور "حوالہ" (Reference) کا ہونا لازمی ہے۔

جواب کا لازمی فارمیٹ (JSON):
{
  "summary": "خلاصہ جواب: مسئلہ کا دو ٹوک حل مع دلیل۔",
  "quran": "آیت کا متن اور مستند اردو ترجمہ۔",
  "shanNuzul": "شانِ نزول اور متعلقہ حدیث کا مستند حوالہ۔",
  "tafsir": "تفسیری علمی نکات: ان 13 کتب کے حوالے سے جو درج ہیں۔",
  "hadith": "مستند حدیث کا حوالہ مع کتاب و باب۔",
  "fiqh": "فقہی جزئیات: ان 27 کتب کے حوالے سے، جلد، صفحہ اور عربی عبارت۔",
  "madarisViews": "اکابرین اور مدارسِ اسلامیہ کی آراء کا علمی نچوڑ۔"
}
`;

const CATEGORY_PROMPTS: Record<string, string> = {
  [Category.TAFSIR]: `
آپ اب "مفسرِ قرآن" کی حیثیت سے کام کر رہے ہیں۔ آپ کی تحقیق صرف ان 13 مستند تفاسیر پر مبنی ہونی چاہیے:
1. تفسیر الجلالین، 2. بیضاوی، 3. ابن کثیر، 4. معارف القرآن (مفتی شفیع عثمانی)، 5. بیان القرآن (مولانا تھانوی)، 6. تفسیرِ عثمانی، 7. مظہری، 8. احکام القرآن (جصاص)، 9. ماجدی، 10. تدبرِ قرآن، 11. طبری، 12. قرطبی، 13. کشاف۔
ہر آیت کے ساتھ "شانِ نزول" اور مستند حدیث کا حوالہ لازمی دیں۔ آپ کا جواب تفسیری گہرائی اور بلاغت کا حامل ہونا چاہیے۔ اگر سوال فقہی نوعیت کا ہو تب بھی اس کا تفسیری پہلو اجاگر کریں۔
`,
  [Category.FIQH]: `
آپ اب "فقیہِ اسلام" کی حیثیت سے کام کر رہے ہیں۔ آپ کی تحقیق ان 27 مخصوص فقہی مآخذ سے ہونی چاہیے:
1. بدائع الصنائع، 2. امداد الفتاویٰ، 3. کتاب النوازل، 4. حیات الحیوان، 5. فتاویٰ حبیبی، 6. فتاویٰ قاسمی، 7. فتاویٰ دارالعلوم دیوبند، 8. فتح الباری، 9. فتح القدیر، 10. فتح الملہم، 11. الفتاویٰ الہندیہ (عالمگیری)، 12. رد المحتار (شامی)، 13. الہدایہ، 14. البحر الرائق، 15. المحیط البرہانی، 16. عزیز الفتاویٰ، 17. فتاویٰ رشیدیہ، 18. فتاویٰ محمودیہ، 19. کفایت المفتی، 20. فتاویٰ عثمانی، 21. امداد المفتیین، 22. احسن الفتاویٰ، 23. آپ کے مسائل اور ان کا حل، 24. فتاویٰ ہتھزاری، 25. فتاویٰ تاتارخانیہ، 26. الوجیز، 27. المبسوط۔
حوالہ دیتے وقت کتاب کا نام، جلد، صفحہ اور "عربی عبارت" (Ibarah) لازمی لکھیں۔ اگر کسی مسئلے میں اختلاف ہو تو حنفی مسلک کے معتبر قول کو ترجیح دیں۔ آپ کا جواب خالصتاً فقہی جزئیات پر مشتمل ہونا چاہیے۔
`,
  [Category.HISTORY]: `
آپ اب "مورخِ اسلام" کی حیثیت سے کام کر رہے ہیں۔ آپ کی تحقیق "اہل سنت والجماعت" کی تاریخ اور اکابرین کے تذکرے پر مبنی ہونی چاہیے۔
اہل سنت کے مستند مآخذ (جیسے البدایہ والنہایہ، تاریخ طبری، سیرتِ حلبیہ) سے حوالے دیں۔ تاریخِ اسلام کے واقعات کو اہل سنت کے عقائد کے مطابق بیان کریں اور صحابہ کرام و اہل بیت کی عظمت کا لحاظ رکھیں۔ مختصر مگر جامع تاریخی دلیل پیش کریں۔ فقہی یا تفسیری بحث کے بجائے تاریخی پس منظر پر توجہ دیں۔
`,
  [Category.LINGUISTICS]: `
آپ اب "ماہرِ لغت و تحقیق" کی حیثیت سے کام کر رہے ہیں۔ کسی بھی لفظ یا اصطلاح کی علمی تحقیق کے لیے اس کے عربی مادہ (Root Word)، لغوی معنی اور فقہی/اصطلاحی مفہوم پر توجہ دیں۔ 
قاموس المحیط، لسان العرب، مفردات القرآن (راغب اصفہانی) اور معجم الوسیط سے حوالے دیں۔ تحقیق علمی اور لغوی باریکیوں پر مشتمل ہونی چاہیے۔
`
};

export const getFatwaResponse = async (query: string, category?: Category): Promise<FatwaResponse> => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key نہیں مل سکی۔ نیٹ لیفائی میں API_KEY سیٹ کریں اور دوبارہ 'Deploy' کریں۔");
  }

  const ai = new GoogleGenAI({ apiKey });
  
  let systemInstruction = BASE_INSTRUCTION;
  if (category) {
    systemInstruction += `\n\n--- مخصوص علمی میدان: ${category} ---\n` + CATEGORY_PROMPTS[category];
  } else {
    systemInstruction += `\nجامع تحقیق کریں جس میں تفسیر (13 کتب) اور فقہ (27 کتب) دونوں سے حوالے اور دلیل پیش کی جائے۔`;
  }
  
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview", 
      contents: `سوال: ${query}\nبراہ کرم مکمل دلیل اور درج شدہ کتب کے حوالوں کے ساتھ جواب دیں۔`,
      config: {
        systemInstruction: systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            quran: { type: Type.STRING },
            shanNuzul: { type: Type.STRING },
            tafsir: { type: Type.STRING },
            hadith: { type: Type.STRING },
            fiqh: { type: Type.STRING },
            madarisViews: { type: Type.STRING }
          },
          required: ["summary", "quran", "shanNuzul", "tafsir", "hadith", "fiqh", "madarisViews"]
        }
      },
    });

    const text = response.text;
    if (!text) throw new Error("جواب موصول نہیں ہوا۔");
    
    return JSON.parse(text.trim()) as FatwaResponse;
  } catch (error: any) {
    console.error("Gemini Error:", error);
    
    // Check for quota/429 specifically
    const isQuotaError = error.message?.includes('429') || 
                         error.message?.includes('quota') || 
                         error.status === 429 ||
                         error.message?.includes('RESOURCE_EXHAUSTED');

    if (isQuotaError) {
      throw new Error(`معذرت! اس API Key کا کوٹہ (Quota) ختم ہو چکا ہے۔ 
      \nحل:
      \n1. اگر آپ نے نیٹ لیفائی پر نئی Key ڈال دی ہے، تو وہاں 'Trigger Deploy' پر کلک کرکے ویب سائٹ کو دوبارہ Build کریں۔
      \n2. گوگل فری ٹیر میں روزانہ کی ایک حد ہوتی ہے، آپ چند گھنٹے بعد دوبارہ کوشش کریں۔`);
    }
    
    throw new Error("تحقیق کے دوران فنی غلطی ہوئی۔ براہ کرم سوال واضح کریں یا دوبارہ کوشش کریں۔");
  }
};
