import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/usePWAInstall';
import { Language } from '../types';

export function OfflineIndicator({ lang }: { lang: Language }) {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div className="fixed bottom-20 left-3 right-3 sm:left-auto sm:right-6 sm:w-auto z-50 flex items-center justify-center gap-2 rounded-xl bg-amber-600 px-3.5 py-2 text-xs font-semibold text-white shadow-lg">
      <WifiOff className="h-3.5 w-3.5 shrink-0" />
      <span>
        {lang === 'ta'
          ? 'இணைய இணைப்பு இல்லை — சேமிக்கப்பட்ட தரவு பயன்படுத்தப்படுகிறது.'
          : lang === 'hi'
          ? 'ऑफ़लाइन मोड — सहेजा गया डेटा दिखाया जा रहा है।'
          : 'Offline Mode — Showing cached app shell and local records.'}
      </span>
    </div>
  );
}
