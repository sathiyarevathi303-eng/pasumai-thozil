import { useState } from 'react';
import { BookOpen, Search } from 'lucide-react';
import { KNOWLEDGE_ARTICLES } from '../../lib/referenceData';
import { Language } from '../../types';

export function KnowledgeModule({ lang }: { lang: Language }) {
  const [search, setSearch] = useState('');
  const [cat, setCat] = useState('all');

  const filtered = KNOWLEDGE_ARTICLES.filter((a) => {
    const matchCat = cat === 'all' || a.category === cat;
    const matchQ =
      !search.trim() ||
      a.title[lang].toLowerCase().includes(search.toLowerCase()) ||
      a.summary[lang].toLowerCase().includes(search.toLowerCase());
    return matchCat && matchQ;
  });

  const isTa = lang === 'ta';
  const isHi = lang === 'hi';
  const catLabel = (c: string) => {
    if (c === 'organic') return isTa ? 'இயற்கை விவசாயம்' : isHi ? 'जैविक खेती' : 'Organic Farming';
    if (c === 'pest') return isTa ? 'பூச்சி மேலாண்மை' : isHi ? 'कीट प्रबंधन' : 'Pest Management';
    if (c === 'soil') return isTa ? 'மண் வளம்' : isHi ? 'मृदा स्वास्थ्य' : 'Soil Health';
    if (c === 'water') return isTa ? 'நீர்ப்பாசனம்' : isHi ? 'सिंचाई' : 'Irrigation';
    return c;
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <BookOpen className="h-5 w-5 text-forest-900" />
        <h2 className="text-lg font-bold text-forest-950">
          {isTa ? 'வேளாண் அறிவு மையம்' : isHi ? 'कृषि ज्ञान केंद्र' : 'Agricultural Knowledge Centre'}
        </h2>
      </div>

      <div className="flex flex-col sm:flex-row gap-2">
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-forest-900/45 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={isTa ? 'வழிகாட்டிகளைத் தேடுக…' : isHi ? 'मार्गदर्शिका खोजें…' : 'Search guides…'}
            className="min-h-[42px] w-full rounded-xl border border-forest-900/15 bg-white pl-9 pr-3 text-sm"
          />
        </div>
        <select value={cat} onChange={(e) => setCat(e.target.value)} className="min-h-[42px] rounded-xl border border-forest-900/15 bg-white px-3 text-sm">
          <option value="all">{isTa ? 'அனைத்து வகைகள்' : isHi ? 'सभी श्रेणियां' : 'All Categories'}</option>
          <option value="organic">{catLabel('organic')}</option>
          <option value="pest">{catLabel('pest')}</option>
          <option value="soil">{catLabel('soil')}</option>
          <option value="water">{catLabel('water')}</option>
        </select>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {filtered.map((a) => (
          <div key={a.id} className="soft-card-sm rounded-2xl p-5 space-y-2.5">
            <p className="text-[11px] font-semibold uppercase text-leaf-700">{catLabel(a.category)}</p>
            <h3 className="text-base font-bold text-forest-950">{a.title[lang]}</h3>
            <p className="text-xs text-forest-900/80 leading-relaxed">{a.summary[lang]}</p>
            <ul className="space-y-1 pt-1">
              {a.steps[lang].map((st, idx) => (
                <li key={idx} className="text-xs text-forest-900/85">• {st}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
