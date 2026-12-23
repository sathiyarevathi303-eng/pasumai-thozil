import { useState } from 'react';
import { ExternalLink, Landmark } from 'lucide-react';
import { GOVERNMENT_SCHEMES } from '../../lib/referenceData';
import { Language } from '../../types';

export function SchemesModule({ lang }: { lang: Language }) {
  const [filter, setFilter] = useState<'all' | 'central' | 'tn'>('all');
  const items = GOVERNMENT_SCHEMES.filter((s) => filter === 'all' || s.level === filter);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Landmark className="h-5 w-5 text-forest-900" />
          <h2 className="text-lg font-bold text-forest-950">
            {lang === 'ta' ? 'அரசு திட்டங்கள் & மானியங்கள்' : 'Government Schemes & Subsidies'}
          </h2>
        </div>
        <div className="inline-flex rounded-xl bg-white p-1 soft-card-sm">
          {(['all', 'tn', 'central'] as const).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setFilter(k)}
              className={`min-h-[34px] rounded-lg px-3 text-xs font-semibold cursor-pointer ${
                filter === k ? 'bg-forest-900 text-white' : 'text-forest-900/70'
              }`}
            >
              {k === 'all' ? 'All' : k === 'tn' ? 'Tamil Nadu' : 'Central'}
            </button>
          ))}
        </div>
      </div>

      <p className="text-xs text-forest-900/70">
        Always verify final eligibility and deadlines directly on the official government portals below.
      </p>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {items.map((s) => (
          <div key={s.id} className="soft-card-sm rounded-2xl p-4 flex flex-col justify-between gap-3">
            <div className="space-y-1.5">
              <p className="text-[11px] font-semibold uppercase text-leaf-700">
                {s.level === 'tn' ? 'Tamil Nadu' : 'Central Govt'} · Verified {s.lastVerified}
              </p>
              <h3 className="text-sm font-bold text-forest-950">{s.title[lang]}</h3>
              <p className="text-xs text-forest-900/80 leading-relaxed">{s.summary[lang]}</p>
              <p className="text-[11px] text-forest-900/70"><strong>Eligibility:</strong> {s.eligibility[lang]}</p>
              <p className="text-[11px] text-forest-900/70"><strong>Documents:</strong> {s.documents[lang]}</p>
            </div>
            <a
              href={s.officialUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl bg-mint-50 px-3 text-xs font-semibold text-forest-900 hover:bg-forest-900 hover:text-white transition"
            >
              <span>Official Portal</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        ))}
      </div>
    </div>
  );
}
