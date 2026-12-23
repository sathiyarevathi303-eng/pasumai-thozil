import { useCallback, useEffect, useMemo, useState } from 'react';
import { Newspaper, RefreshCw, Search, ExternalLink, AlertCircle, Clock } from 'lucide-react';
import { Language } from '../../types';

interface AgriNewsArticle {
  id: string;
  title: string;
  link: string;
  source: string;
  pubDate: string;
  summary: string;
}

function formatPublishedDate(raw: string, lang: Language): string {
  if (!raw) return '';
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return raw;
  const locale = lang === 'ta' ? 'ta-IN' : lang === 'hi' ? 'hi-IN' : 'en-IN';
  try {
    return d.toLocaleString(locale, {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return d.toDateString();
  }
}

export function AgricultureNewsModule({ lang }: { lang: Language }) {
  const isTa = lang === 'ta';
  const isHi = lang === 'hi';
  const feedLang = isTa ? 'ta' : isHi ? 'hi' : 'en';

  const [articles, setArticles] = useState<AgriNewsArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [fetchedAt, setFetchedAt] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  const loadNews = useCallback(
    async (forceRefresh = false) => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(
          `/api/agri-news?lang=${feedLang}${forceRefresh ? '&refresh=1' : ''}`
        );
        const data = (await res.json()) as {
          articles?: AgriNewsArticle[];
          fetchedAt?: string;
          error?: string;
        };
        if (!res.ok) {
          throw new Error(
            data.error ||
              (isTa
                ? 'விவசாயச் செய்திகளை தற்போது பெற முடியவில்லை.'
                : isHi
                ? 'अभी कृषि समाचार लोड नहीं हो सके।'
                : 'Unable to load agriculture news right now.')
          );
        }
        setArticles(Array.isArray(data.articles) ? data.articles : []);
        setFetchedAt(data.fetchedAt || new Date().toISOString());
      } catch (err) {
        setArticles([]);
        setError(
          err instanceof Error
            ? err.message
            : isTa
            ? 'விவசாயச் செய்திகளை பெறுவதில் பிழை ஏற்பட்டது.'
            : isHi
            ? 'कृषि समाचार प्राप्त करने में त्रुटि।'
            : 'Error loading live agriculture news.'
        );
      } finally {
        setLoading(false);
      }
    },
    [feedLang, isTa, isHi]
  );

  useEffect(() => {
    void loadNews(false);
  }, [loadNews]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return articles;
    return articles.filter(
      (a) =>
        a.title.toLowerCase().includes(q) ||
        a.source.toLowerCase().includes(q) ||
        a.summary.toLowerCase().includes(q)
    );
  }, [articles, search]);

  return (
    <div className="space-y-5">
      <div className="soft-card rounded-3xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-forest-900 text-white">
              <Newspaper className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-forest-950">
                {isTa
                  ? 'விவசாயச் செய்திகள்'
                  : isHi
                  ? 'कृषि समाचार'
                  : 'Agriculture News'}
              </h1>
              <p className="text-xs text-forest-900/70">
                {isTa
                  ? 'நேரடி வேளாண்மை, பயிர், மழை மற்றும் சந்தை செய்திகள்'
                  : isHi
                  ? 'खेती, फसल, मौसम और मंडी से जुड़ी ताज़ा खबरें'
                  : 'Live farming, crop, weather & market updates from public news feeds'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void loadNews(true)}
            disabled={loading}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-mint-50 px-3.5 text-xs font-semibold text-forest-900 transition hover:bg-mint-100 disabled:opacity-60 cursor-pointer"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            <span>
              {isTa ? 'புதுப்பிக்க' : isHi ? 'रीफ्रेश करें' : 'Refresh'}
            </span>
          </button>
        </div>

        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-forest-900/45" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={
              isTa
                ? 'செய்தி அல்லது வெளியீட்டாளரைத் தேடவும்...'
                : isHi
                ? 'समाचार या स्रोत खोजें...'
                : 'Search headlines or news source...'
            }
            className="min-h-[44px] w-full rounded-xl border border-forest-900/15 bg-white pl-10 pr-4 text-sm text-forest-950 outline-none focus:border-forest-700"
          />
        </div>

        {fetchedAt && !loading && !error && (
          <p className="inline-flex items-center gap-1.5 text-[11px] font-medium text-forest-900/60">
            <Clock className="h-3.5 w-3.5" />
            <span>
              {isTa ? 'புதுப்பிக்கப்பட்டது: ' : isHi ? 'अपडेट किया गया: ' : 'Updated: '}
              {formatPublishedDate(fetchedAt, lang)}
            </span>
          </p>
        )}
      </div>

      {loading && (
        <div className="soft-card rounded-3xl p-8 text-center">
          <RefreshCw className="mx-auto h-7 w-7 animate-spin text-leaf-600" />
          <p className="mt-3 text-sm font-medium text-forest-900/80">
            {isTa
              ? 'நேரடி விவசாயச் செய்திகள் ஏற்றப்படுகின்றன...'
              : isHi
              ? 'ताज़ा कृषि समाचार लोड हो रहे हैं...'
              : 'Loading live agriculture news...'}
          </p>
        </div>
      )}

      {!loading && error && (
        <div className="soft-card rounded-3xl border border-red-200 bg-red-50/70 p-6 text-center space-y-3">
          <AlertCircle className="mx-auto h-7 w-7 text-red-700" />
          <p className="text-sm font-bold text-red-900">{error}</p>
          <button
            type="button"
            onClick={() => void loadNews(true)}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-forest-900 px-4 text-xs font-semibold text-white cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>
              {isTa ? 'மீண்டும் முயற்சிக்க' : isHi ? 'फिर से प्रयास करें' : 'Try Again'}
            </span>
          </button>
        </div>
      )}

      {!loading && !error && filtered.length === 0 && (
        <div className="soft-card rounded-3xl p-8 text-center">
          <Newspaper className="mx-auto h-8 w-8 text-forest-900/35" />
          <p className="mt-2 text-sm font-semibold text-forest-950">
            {search.trim()
              ? isTa
                ? 'தேடலுக்கு பொருந்தும் செய்திகள் இல்லை.'
                : isHi
                ? 'खोज से मेल खाने वाला कोई समाचार नहीं मिला।'
                : 'No news articles match your search.'
              : isTa
              ? 'தற்போது நேரடி விவசாயச் செய்திகள் எதுவும் கிடைக்கவில்லை.'
              : isHi
              ? 'अभी कोई ताज़ा कृषि समाचार उपलब्ध नहीं है।'
              : 'No live agriculture news articles are currently available.'}
          </p>
        </div>
      )}

      {!loading && !error && filtered.length > 0 && (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {filtered.map((item) => (
            <article
              key={item.id}
              className="soft-card-sm flex flex-col justify-between gap-3 rounded-2xl p-4 transition hover:bg-mint-50/60"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-semibold text-leaf-700">
                  <span className="truncate">{item.source}</span>
                  {item.pubDate && (
                    <span className="text-forest-900/55 whitespace-nowrap">
                      {formatPublishedDate(item.pubDate, lang)}
                    </span>
                  )}
                </div>
                <h2 className="text-sm font-bold leading-snug text-forest-950">
                  {item.title}
                </h2>
                {item.summary && (
                  <p className="text-xs leading-relaxed text-forest-900/75">
                    {item.summary}
                  </p>
                )}
              </div>

              <div className="pt-1">
                <a
                  href={item.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-mint-50 px-3 text-xs font-semibold text-forest-900 transition hover:bg-mint-100"
                >
                  <span>
                    {isTa
                      ? 'முழு செய்தியைப் படிக்க'
                      : isHi
                      ? 'पूरी खबर पढ़ें'
                      : 'Read full article'}
                  </span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
