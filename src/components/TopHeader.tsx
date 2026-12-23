import { ArrowLeft, Bell, Mic, User } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { Language } from '../types';
import { TRANSLATIONS } from '../lib/i18n';
import { useAuth } from '../contexts/AuthContext';

interface TopHeaderProps {
  lang: Language;
  onChangeLang: (lang: Language) => void;
  onOpenVoice: () => void;
  onOpenProfile: () => void;
  onOpenNotifications: () => void;
  onBack?: () => void;
  canGoBack?: boolean;
  unreadCount?: number;
}

const LANG_OPTIONS: Array<{ code: Language; label: string }> = [
  { code: 'ta', label: 'தமிழ்' },
  { code: 'en', label: 'EN' },
  { code: 'hi', label: 'हि' },
];

export function TopHeader({
  lang,
  onChangeLang,
  onOpenVoice,
  onOpenProfile,
  onOpenNotifications,
  onBack,
  canGoBack = false,
  unreadCount = 0,
}: TopHeaderProps) {
  const t = TRANSLATIONS[lang];
  const { user } = useAuth();
  const backLabel = lang === 'ta' ? 'பின்செல்' : lang === 'hi' ? 'वापस' : 'Back';
  const langLabel = lang === 'ta' ? 'மொழித் தேர்வு' : lang === 'hi' ? 'भाषा चुनें' : 'Language selector';
  const notifLabel = lang === 'ta' ? 'அறிவிப்புகள்' : lang === 'hi' ? 'सूचनाएं' : 'Notifications';
  const profileLabel = lang === 'ta' ? 'விவசாயி சுயவிவரம்' : lang === 'hi' ? 'किसान प्रोफ़ाइल' : 'Farmer Profile';
  const signInTitle = lang === 'ta' ? 'உள்நுழைவு / சுயவிவரம்' : lang === 'hi' ? 'लॉगिन / प्रोफ़ाइल' : 'Sign In / Profile';

  return (
    <header className="sticky top-0 z-30 h-14 w-full border-b border-forest-900/8 bg-white/90 backdrop-blur-md print:hidden">
      <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-2 px-3 sm:px-6">
        {/* Back button + Brand lockup */}
        <div className="flex min-w-0 items-center gap-2">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              disabled={!canGoBack}
              aria-label={backLabel}
              title={backLabel}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-mint-50 text-forest-900 transition hover:bg-mint-100 disabled:opacity-40 disabled:cursor-default cursor-pointer"
            >
              <ArrowLeft className="h-[17px] w-[17px]" />
            </button>
          )}
          <BrandLogo size={30} className="shrink-0" />
          <span className="truncate text-[14px] font-bold tracking-tight text-forest-950 whitespace-nowrap sm:text-base">
            {t.appName}
          </span>
        </div>

        {/* Clean Controls: Language switcher + Notifications + Profile + desktop Voice */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <div
            role="group"
            aria-label={langLabel}
            className="flex items-center rounded-xl bg-mint-50 p-0.5 border border-forest-900/10"
          >
            {LANG_OPTIONS.map((opt) => (
              <button
                key={opt.code}
                type="button"
                onClick={() => onChangeLang(opt.code)}
                className={`min-h-[32px] rounded-lg px-2 text-[11px] font-semibold whitespace-nowrap transition cursor-pointer sm:px-2.5 sm:text-xs ${
                  lang === opt.code
                    ? 'bg-forest-900 text-white shadow-sm'
                    : 'text-forest-900/75 hover:text-forest-950'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onOpenNotifications}
            className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-mint-50 text-forest-900 hover:bg-mint-100 transition cursor-pointer"
            aria-label={notifLabel}
            title={notifLabel}
          >
            <Bell className="h-[17px] w-[17px]" />
            {unreadCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white tabular-nums">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenProfile}
            className={`flex h-9 w-9 items-center justify-center rounded-xl transition cursor-pointer ${
              user
                ? 'bg-forest-900 text-white hover:bg-forest-800'
                : 'bg-mint-50 text-forest-900 hover:bg-mint-100'
            }`}
            aria-label={profileLabel}
            title={user?.displayName || signInTitle}
          >
            <User className="h-[17px] w-[17px]" />
          </button>

          <button
            type="button"
            onClick={onOpenVoice}
            className="hidden h-9 w-9 items-center justify-center rounded-xl bg-mint-100 text-forest-900 transition hover:bg-leaf-500 hover:text-white cursor-pointer sm:flex"
            aria-label={t.voice.buttonLabel}
            title={t.voice.buttonLabel}
          >
            <Mic className="h-[17px] w-[17px]" />
          </button>
        </div>
      </div>
    </header>
  );
}
