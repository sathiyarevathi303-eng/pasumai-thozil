import {
  ArrowLeft,
  FlaskConical,
  Sprout,
  Wallet,
  Landmark,
  BookOpen,
  MessageSquare,
  Bell,
  FileText,
  User,
  Info,
  Tractor,
  Wheat,
  Recycle,
} from 'lucide-react';
import { CropRecord, Language, MoreSection, NotificationRecord, WeatherResponse } from '../types';
import { TRANSLATIONS } from '../lib/i18n';
import { SoilHealthModule } from './eco/SoilHealthModule';
import { EquipmentMarketplaceModule } from './eco/EquipmentMarketplaceModule';
import { SeedMarketplaceModule } from './eco/SeedMarketplaceModule';
import { WasteToWealthModule } from './eco/WasteToWealthModule';
import { CropAdvisorModule } from './eco/CropAdvisorModule';
import { FinanceModule } from './eco/FinanceModule';
import { SchemesModule } from './eco/SchemesModule';
import { KnowledgeModule } from './eco/KnowledgeModule';
import { CommunityModule } from './eco/CommunityModule';
import { DiaryModule } from './eco/DiaryModule';
import { AgricultureNewsModule } from './eco/AgricultureNewsModule';
import { NotificationsModule } from './eco/NotificationsModule';
import { ReportsModule } from './eco/ReportsModule';
import { ProfileModule } from './eco/ProfileModule';
import { PWAInstallButton } from './PWAInstallButton';

interface MoreScreenProps {
  lang: Language;
  section: MoreSection;
  onChangeSection: (s: MoreSection) => void;
  weather: WeatherResponse | null;
  savedCoords: { lat: number; lon: number; isManual: boolean; label?: string } | null;
  onLocationChange: (lat: number, lon: number, label: string | undefined, isManual: boolean) => void;
  crops: CropRecord[];
  notifications: NotificationRecord[];
  onChangeNotifications: (next: NotificationRecord[]) => void;
}

export function MoreScreen({
  lang,
  section,
  onChangeSection,
  weather,
  savedCoords,
  onLocationChange,
  crops,
  notifications,
  onChangeNotifications,
}: MoreScreenProps) {
  const t = TRANSLATIONS[lang];

  const isTa = lang === 'ta';
  const isHi = lang === 'hi';

  const rawTiles: Array<{ id: MoreSection; label: string; desc: string; Icon: typeof Sprout }> = [
    {
      id: 'about',
      label: isTa ? 'திட்டம் & அமைப்புகள்' : isHi ? 'परिचय और सेटिंग्स' : 'About & Settings',
      desc: isTa ? 'செயலி தகவல் & நோக்கம்' : isHi ? 'ऐप जानकारी और उद्देश्य' : 'App info & purpose',
      Icon: Info,
    },
    {
      id: 'profile',
      label: isTa ? 'கணக்கு & சுயவிவரம்' : isHi ? 'खाता और प्रोफ़ाइल' : 'Account & Profile',
      desc: isTa ? 'கூகுள் உள்நுழைவு & பண்ணை விவரம்' : isHi ? 'Google लॉगिन और फार्म जानकारी' : 'Google sign-in & farm info',
      Icon: User,
    },
    {
      id: 'equipment',
      label: isTa ? 'கருவி வாடகை சந்தை' : isHi ? 'उपकरण किराया बाज़ार' : 'Equipment Rental',
      desc: isTa ? 'விவசாய இயந்திர வாடகை & பட்டியல்' : isHi ? 'कृषि मशीनरी किराया और सूची' : 'Rent & list farmer-owned machinery',
      Icon: Tractor,
    },
    {
      id: 'finance',
      label: isTa ? 'செலவு & லாபம்' : isHi ? 'खर्च और लाभ' : 'Expense & Profit',
      desc: isTa ? '9 வகைகள் & ஏக்கர் செலவு கணக்கு' : isHi ? '9 श्रेणियां और प्रति एकड़ खर्च' : '9 categories & cost/acre',
      Icon: Wallet,
    },
    {
      id: 'community',
      label: isTa ? 'விவசாயிகள் சமூகம்' : isHi ? 'किसान समुदाय' : 'Farmer Community',
      desc: isTa ? 'பதிவுகள், விருப்பங்கள் & கருத்துகள்' : isHi ? 'पोस्ट, लाइक और टिप्पणियां' : 'Posts, likes & comments',
      Icon: MessageSquare,
    },
    {
      id: 'schemes',
      label: isTa ? 'அரசு திட்டங்கள்' : isHi ? 'सरकारी योजनाएं' : 'Government Schemes',
      desc: isTa ? 'PM-KISAN, PMFBY & தமிழ்நாடு இணையதளங்கள்' : isHi ? 'PM-KISAN, PMFBY व राज्य पोर्टल' : 'PM-KISAN, PMFBY & TN portals',
      Icon: Landmark,
    },
    {
      id: 'knowledge',
      label: isTa ? 'அறிவு மையம்' : isHi ? 'ज्ञान केंद्र' : 'Knowledge Centre',
      desc: isTa ? 'இயற்கை விவசாயம், IPM & மண் வழிகாட்டி' : isHi ? 'जैविक खेती, IPM और मिट्टी मार्गदर्शिका' : 'Organic, IPM & soil guides',
      Icon: BookOpen,
    },
    {
      id: 'notifications',
      label: isTa ? 'அறிவிப்புகள்' : isHi ? 'सूचनाएं' : 'Notifications',
      desc: isTa ? 'நினைவூட்டல்கள் & உலாவி எச்சரிக்கைகள்' : isHi ? 'रिमाइंडर और अलर्ट' : 'Reminders & browser alerts',
      Icon: Bell,
    },
    {
      id: 'reports',
      label: isTa ? 'PDF அறிக்கை' : isHi ? 'PDF रिपोर्ट' : 'Printable PDF Reports',
      desc: isTa ? 'தமிழ் யுனிகோட் அச்சு அமைப்பு' : isHi ? 'प्रिंट योग्य फार्म रिपोर्ट' : 'Tamil Unicode print layout',
      Icon: FileText,
    },
    {
      id: 'seeds',
      label: isTa ? 'விதை சந்தை' : isHi ? 'बीज बाज़ार' : 'Seed Marketplace',
      desc: isTa ? 'விதை வாங்குதல், விற்றல் & AI தகவல்' : isHi ? 'बीज खरीदें, बेचें और भाव देखें' : 'Buy, sell, price insights & AI seeds',
      Icon: Wheat,
    },
    {
      id: 'soil',
      label: isTa ? 'மண் வளப் பகுப்பாய்வு' : isHi ? 'मृदा स्वास्थ्य विश्लेषण' : 'Soil Health Analyzer',
      desc: isTa ? 'NPK, pH, EC & ஆய்வக அறிக்கை AI' : isHi ? 'NPK, pH, EC और लैब रिपोर्ट AI' : 'NPK, pH, EC & lab report AI',
      Icon: FlaskConical,
    },
    {
      id: 'waste',
      label: isTa ? 'கழிவிலிருந்து வருமானம்' : isHi ? 'कचरे से कमाई' : 'Waste to Wealth',
      desc: isTa ? 'AI பகுப்பாய்வு, உரம், உயிரிவாயு & சந்தை' : isHi ? 'AI विश्लेषण, खाद, बायोगैस और बाज़ार' : 'AI analyzer, compost, biogas & marketplace',
      Icon: Recycle,
    },
  ];
  const tiles = [...rawTiles].sort((a, b) => a.label.localeCompare(b.label, isTa ? 'ta' : isHi ? 'hi' : 'en'));

  return (
    <div className="mx-auto w-full max-w-6xl space-y-5 px-4 pt-5 pb-28 sm:px-6">
      {section !== 'menu' && (
        <button
          type="button"
          onClick={() => onChangeSection('menu')}
          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-white px-3.5 text-xs font-semibold text-forest-950 shadow-xs cursor-pointer print:hidden"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{isTa ? 'அனைத்து அம்சங்கள்' : isHi ? 'सभी मॉड्यूल' : 'All Modules'}</span>
        </button>
      )}

      {section === 'menu' && (
        <>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h1 className="text-2xl font-bold text-forest-950">{t.more.title}</h1>
              <p className="mt-1 text-xs text-forest-900/70">
                {isTa
                  ? 'பசுமைத் தொழில் அறிவார்ந்த வேளாண்மை அம்சங்கள் (அகர வரிசை)'
                  : isHi
                  ? 'पसुमै तोज़िल स्मार्ट कृषि मॉड्यूल (वर्णमाला क्रम)'
                  : 'Pasumai Thozhil Smart Agriculture Modules (A–Z)'}
              </p>
            </div>
            <PWAInstallButton lang={lang} />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {tiles.map(({ id, label, desc, Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => onChangeSection(id)}
                className="soft-card-sm rounded-2xl p-4 text-left flex items-start gap-3.5 transition hover:bg-mint-50 cursor-pointer"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-mint-50 text-forest-900">
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-forest-950">{label}</h3>
                  <p className="mt-0.5 text-xs text-forest-900/65">{desc}</p>
                </div>
              </button>
            ))}
          </div>
        </>
      )}

      {section === 'soil' && <SoilHealthModule lang={lang} />}
      {section === 'equipment' && <EquipmentMarketplaceModule lang={lang} />}
      {section === 'seeds' && <SeedMarketplaceModule lang={lang} />}
      {section === 'waste' && <WasteToWealthModule lang={lang} onOpenEquipment={() => onChangeSection('equipment')} />}
      {section === 'recommend' && (
        <CropAdvisorModule
          lang={lang}
          weather={weather}
          savedCoords={savedCoords}
          onLocationChange={onLocationChange}
        />
      )}
      {section === 'finance' && <FinanceModule lang={lang} />}
      {section === 'schemes' && <SchemesModule lang={lang} />}
      {section === 'knowledge' && <KnowledgeModule lang={lang} />}
      {section === 'community' && <CommunityModule lang={lang} />}
      {section === 'diary' && (
        <DiaryModule
          lang={lang}
          weather={weather}
          savedCoords={savedCoords}
          onLocationChange={onLocationChange}
        />
      )}
      {section === 'news' && <AgricultureNewsModule lang={lang} />}
      {section === 'notifications' && (
        <NotificationsModule lang={lang} items={notifications} onChangeItems={onChangeNotifications} />
      )}
      {section === 'reports' && <ReportsModule lang={lang} crops={crops} />}
      {section === 'profile' && (
        <ProfileModule
          lang={lang}
          onOpenEquipment={() => onChangeSection('equipment')}
          onOpenSeeds={() => onChangeSection('seeds')}
        />
      )}
      {section === 'about' && (
        <div className="space-y-5">
          <div className="soft-card rounded-3xl p-5 space-y-2">
            <h2 className="text-lg font-bold text-forest-950">{t.more.aboutTitle}</h2>
            <p className="text-sm leading-relaxed text-forest-900/80">{t.more.aboutBody}</p>
            <p className="text-xs text-forest-900/70 pt-2">{t.more.purposeBody}</p>
          </div>
        </div>
      )}
    </div>
  );
}
