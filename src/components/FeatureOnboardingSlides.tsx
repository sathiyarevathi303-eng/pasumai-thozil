import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ScanLine,
  Satellite,
  TrendingUp,
  Tractor,
  Recycle,
} from 'lucide-react';
import { Language } from '../types';
import { APP_ASSETS } from '../lib/assets';
import { BrandLogo } from './BrandLogo';

interface FeatureOnboardingSlidesProps {
  lang?: Language;
  onComplete: () => void;
}

interface SlideItem {
  id: string;
  titleTa: string;
  titleEn: string;
  titleHi: string;
  descTa: string;
  descEn: string;
  descHi: string;
  image: string;
  highlightsTa: string[];
  highlightsEn: string[];
  highlightsHi: string[];
  Icon: typeof ScanLine;
}

const SLIDES: SlideItem[] = [
  {
    id: 'doctor',
    titleTa: 'AI தாவர மருத்துவர்',
    titleEn: 'AI Plant Doctor & Pest Scanner',
    titleHi: 'AI प्लांट डॉक्टर और कीट स्कैनर',
    descTa: 'இலைப் படத்தைப் பதிவேற்றி நோய் மற்றும் பூச்சிகளைக் கண்டறிந்து உடனடி இயற்கை மற்றும் வேதித் தீர்வுகளைப் பெறுங்கள்.',
    descEn: 'Scan leaf photos to detect crop diseases and pests with actionable organic and chemical treatment advice.',
    descHi: 'पत्ती की फोटो से रोग और कीट पहचानें और जैविक व रासायनिक उपचार जानें।',
    image: APP_ASSETS.sampleTomatoBlight,
    highlightsTa: ['நோய் கண்டறிதல்', 'பூச்சி ஆய்வு', 'தமிழ் வழிகாட்டுதல்'],
    highlightsEn: ['Disease Detection', 'Pest Screening', 'Bilingual Advice'],
    highlightsHi: ['रोग पहचान', 'कीट जांच', 'बहुभाषी सलाह'],
    Icon: ScanLine,
  },
  {
    id: 'satellite',
    titleTa: 'தானியங்கி செயற்கைக்கோள் பயிர் ஆலோசகர்',
    titleEn: 'Automatic Satellite Smart Crop Advisor',
    titleHi: 'स्वचालित सैटेलाइट स्मार्ट फसल सलाहकार',
    descTa: 'உங்கள் GPS இருப்பிடம், வானிலை, மழை மற்றும் செயற்கைக்கோள் ஈரப்பதத்தை ஆய்வு செய்து சிறந்த 3 பயிர்களைப் பரிந்துரைக்கிறது.',
    descEn: 'Uses your saved GPS location, weather, NASA moisture, and Sentinel-2 insights to recommend the top 3 crops.',
    descHi: 'GPS स्थान, मौसम, NASA नमी और Sentinel-2 डेटा से शीर्ष 3 फसलें सुझाता है।',
    image: APP_ASSETS.heroFarm,
    highlightsTa: ['நேரடி GPS', 'செயற்கைக்கோள் ஆய்வு', 'சிறந்த 3 பயிர்கள்'],
    highlightsEn: ['Live GPS Sync', 'Satellite Insights', 'Top 3 Crops'],
    highlightsHi: ['लाइव GPS', 'सैटेलाइट डेटा', 'शीर्ष 3 फसलें'],
    Icon: Satellite,
  },
  {
    id: 'market',
    titleTa: 'நேரடி சந்தை விலை & முன்னறிவிப்பு',
    titleEn: 'Live AGMARKNET Market Prices',
    titleHi: 'लाइव AGMARKNET बाज़ार भाव',
    descTa: 'அதிகாரப்பூர்வ AGMARKNET சந்தை விலைகளை (குறைந்த, அதிக, மாதிரி விலை) ஒப்பிட்டு AI முன்னறிவிப்புகளை அறியுங்கள்.',
    descEn: 'Track official Min, Max, and Modal commodity prices, compare mandis, and review verified price trends.',
    descHi: 'आधिकारिक न्यूनतम, अधिकतम और मॉडल भाव देखें व मंडियों की तुलना करें।',
    image: APP_ASSETS.cropTurmeric,
    highlightsTa: ['குறைந்த / அதிக / மாதிரி', 'சந்தை ஒப்பீடு', 'விலை முன்னறிவிப்பு'],
    highlightsEn: ['Min / Max / Modal', 'Mandi Comparison', 'AI Forecast'],
    highlightsHi: ['न्यूनतम/अधिकतम भाव', 'मंडी तुलना', 'AI पूर्वानुमान'],
    Icon: TrendingUp,
  },
  {
    id: 'marketplace',
    titleTa: 'கருவி வாடகை & விதை சந்தை',
    titleEn: 'Equipment Rental & Seed Marketplace',
    titleHi: 'उपकरण किराया और बीज बाज़ार',
    descTa: 'விவசாயக் கருவிகளை வாடகைக்கு விடவோ பெறவோ, தரமான விதைகளை வாங்கவும் விற்கவும் ஒரே இடம்.',
    descEn: 'Rent tractors, drones, and tools directly from fellow farmers, and buy or sell quality seeds nearby.',
    descHi: 'साथी किसानों से ट्रैक्टर व उपकरण किराए पर लें और गुणवत्तापूर्ण बीज खरीदें-बेचें।',
    image: APP_ASSETS.cropPaddy,
    highlightsTa: ['விவசாயிகள் இணைப்பு', 'கருவி வாடகை', 'விதை வர்த்தகம்'],
    highlightsEn: ['Farmer-to-Farmer', 'Equipment Listings', 'Seed Trading'],
    highlightsHi: ['किसान-से-किसान', 'उपकरण सूची', 'बीज व्यापार'],
    Icon: Tractor,
  },
  {
    id: 'waste',
    titleTa: 'கழிவிலிருந்து வருமானம் & பண்ணை மேலாண்மை',
    titleEn: 'Waste to Wealth & Farm Management',
    titleHi: 'कचरे से कमाई और फार्म प्रबंधन',
    descTa: 'விவசாயக் கழிவுகளை உரம், உயிரிவாயு மற்றும் கூடுதல் வருமானமாக மாற்றவும்; செலவு, லாபம் மற்றும் பண்ணை நாட்குறிப்பைப் பராமரிக்கவும்.',
    descEn: 'Turn crop residues into compost, biogas, and income while tracking farm expenses, diary, and government schemes.',
    descHi: 'फसल अवशेषों को खाद व बायोगैस में बदलें और खर्च, डायरी व योजनाएं ट्रैक करें।',
    image: APP_ASSETS.cropPulses,
    highlightsTa: ['உரம் & உயிரிவாயு', 'செலவு கணக்கு', 'அரசு திட்டங்கள்'],
    highlightsEn: ['Compost & Biogas', 'Expense Tracker', 'Govt. Schemes'],
    highlightsHi: ['खाद व बायोगैस', 'खर्च ट्रैकर', 'सरकारी योजनाएं'],
    Icon: Recycle,
  },
];

export function FeatureOnboardingSlides({ lang = 'ta', onComplete }: FeatureOnboardingSlidesProps) {
  const [index, setIndex] = useState(0);
  const pointerStartX = useRef<number | null>(null);
  const isTa = lang === 'ta';
  const isHi = lang === 'hi';

  const isLast = index === SLIDES.length - 1;
  const goNext = () => {
    if (isLast) {
      onComplete();
    } else {
      setIndex((i) => Math.min(SLIDES.length - 1, i + 1));
    }
  };
  const goPrev = () => setIndex((i) => Math.max(0, i - 1));

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') goNext();
      else if (e.key === 'ArrowLeft') goPrev();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index]);

  const onPointerDown = (e: React.PointerEvent) => {
    pointerStartX.current = e.clientX;
  };
  const onPointerUp = (e: React.PointerEvent) => {
    if (pointerStartX.current === null) return;
    const dx = e.clientX - pointerStartX.current;
    pointerStartX.current = null;
    if (dx < -55) goNext();
    else if (dx > 55) goPrev();
  };

  return (
    <div className="fixed inset-0 z-[95] flex flex-col bg-gradient-to-b from-[#eaf8ef] via-white to-[#eef9f2] text-forest-950 overflow-hidden">
      {/* Top Bar */}
      <header className="flex items-center justify-between px-5 pt-5 pb-3 sm:px-8 shrink-0">
        <div className="flex items-center gap-2.5">
          <BrandLogo size={36} className="shadow-sm rounded-xl" />
          <div>
            <p className="text-xs font-bold text-forest-950 leading-tight">
              {isTa ? 'பசுமைத் தொழில்' : isHi ? 'पसुमै तोज़िल' : 'Pasumai Thozhil'}
            </p>
            <p className="text-[10px] font-bold tracking-wider text-leaf-700">
              {isTa ? 'முக்கிய அம்சங்கள்' : isHi ? 'मुख्य विशेषताएं' : 'MAIN FEATURES'}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onComplete}
          className="min-h-[36px] rounded-full px-4 text-xs font-bold text-forest-900/70 hover:bg-mint-100 hover:text-forest-950 transition cursor-pointer"
        >
          {isTa ? 'தவிர்க்க' : isHi ? 'छोड़ें' : 'Skip'}
        </button>
      </header>

      {/* Slide Viewport */}
      <main
        className="relative flex-1 flex items-center justify-center overflow-hidden px-4 sm:px-8"
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
      >
        <div className="w-full max-w-2xl overflow-hidden">
          <div
            className="flex transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{ transform: `translateX(-${index * 100}%)` }}
          >
            {SLIDES.map((slide, idx) => {
              const Icon = slide.Icon;
              const title = isTa ? slide.titleTa : isHi ? slide.titleHi : slide.titleEn;
              const desc = isTa ? slide.descTa : isHi ? slide.descHi : slide.descEn;
              const highlights = isTa ? slide.highlightsTa : isHi ? slide.highlightsHi : slide.highlightsEn;

              return (
                <article key={slide.id} className="w-full shrink-0 px-1">
                  <div className="soft-card rounded-3xl overflow-hidden border border-forest-900/8 flex flex-col">
                    <div className="relative h-56 sm:h-72 w-full bg-forest-900 overflow-hidden">
                      <img
                        src={slide.image}
                        alt={title}
                        draggable={false}
                        className="h-full w-full object-cover select-none"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-forest-950/85 via-forest-950/20 to-transparent" />
                      <div className="absolute top-4 left-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-white/95 text-forest-900 shadow-md">
                        <Icon className="h-5 w-5" />
                      </div>
                      <div className="absolute bottom-4 left-5 right-5 flex items-end justify-between gap-2 text-white">
                        <div>
                          <p className="text-[11px] font-bold tracking-wider uppercase text-gold-300">
                            {isTa
                              ? `அம்சம் ${idx + 1} / ${SLIDES.length}`
                              : isHi
                              ? `विशेषता ${idx + 1} / ${SLIDES.length}`
                              : `Feature ${idx + 1} of ${SLIDES.length}`}
                          </p>
                          <h2 className="mt-0.5 text-xl sm:text-2xl font-bold leading-snug">
                            {title}
                          </h2>
                        </div>
                      </div>
                    </div>

                    <div className="p-5 sm:p-6 space-y-3 bg-white">
                      <p className="text-sm leading-relaxed text-forest-900/85">{desc}</p>

                      <div className="flex flex-wrap gap-2 pt-2">
                        {highlights.map((h) => (
                          <span
                            key={h}
                            className="rounded-xl bg-mint-50 border border-forest-900/10 px-3 py-1.5 text-xs font-bold text-forest-900"
                          >
                            {h}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </main>

      {/* Bottom Controls & Dots */}
      <footer className="shrink-0 mx-auto w-full max-w-2xl px-5 pt-3 pb-7 space-y-4">
        <div className="flex items-center justify-center gap-2">
          {SLIDES.map((s, i) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={isTa ? `பக்கம் ${i + 1}` : `Slide ${i + 1}`}
              className={`h-2.5 rounded-full transition-all duration-300 cursor-pointer ${
                i === index ? 'w-8 bg-forest-900' : 'w-2.5 bg-forest-900/20 hover:bg-forest-900/40'
              }`}
            />
          ))}
        </div>

        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={goPrev}
            disabled={index === 0}
            className="inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-2xl bg-white border border-forest-900/12 px-5 text-sm font-bold text-forest-900 hover:bg-mint-50 disabled:opacity-35 cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>{isTa ? 'முந்தைய' : isHi ? 'पीछे' : 'Back'}</span>
          </button>

          <button
            type="button"
            onClick={goNext}
            className="inline-flex min-h-[46px] flex-1 sm:flex-none sm:min-w-[190px] items-center justify-center gap-2 rounded-2xl bg-forest-900 px-6 text-sm font-bold text-white shadow-md hover:bg-forest-800 transition cursor-pointer"
          >
            <span>
              {isLast
                ? isTa
                  ? 'பதிவுக்குச் செல்'
                  : isHi
                  ? 'पंजीकरण पर जाएं'
                  : 'Continue to Register'
                : isTa
                ? 'அடுத்த அம்சம்'
                : isHi
                ? 'अगली विशेषता'
                : 'Next Feature'}
            </span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </footer>
    </div>
  );
}
