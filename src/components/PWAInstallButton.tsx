import { useState } from 'react';
import { Download } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { Language } from '../types';

export function PWAInstallButton({ lang }: { lang: Language }) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className="inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-forest-900 px-4 text-xs font-semibold text-white shadow-sm hover:bg-forest-800 transition cursor-pointer whitespace-nowrap"
      >
        <Download className="h-4 w-4" />
        <span>
          {lang === 'ta' ? 'செயலியை நிறுவு' : lang === 'hi' ? 'ऐप इंस्टॉल करें' : 'Install App'}
        </span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-forest-900/20 bg-white px-3.5 text-xs font-semibold text-forest-900 hover:bg-mint-50 transition cursor-pointer whitespace-nowrap"
        >
          <Download className="h-3.5 w-3.5" />
          <span>{lang === 'ta' ? 'iPhone இல் நிறுவு' : 'Install on iOS'}</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-xl space-y-3">
              <h3 className="text-base font-bold text-forest-950">
                {lang === 'ta' ? 'iPhone / iPad இல் நிறுவு' : 'Install on iPhone / iPad'}
              </h3>
              <p className="text-sm leading-relaxed text-forest-900/80">
                {lang === 'ta' ? (
                  <>
                    1. Safari இல் <strong>பகிர் (Share)</strong> பொத்தானை அழுத்தவும்.
                    <br />
                    2. கீழே சென்று <strong>முகப்புத் திரையில் சேர்</strong> என்பதைத் தேர்வு செய்யவும்.
                  </>
                ) : (
                  <>
                    1. Tap the <strong>Share</strong> button in Safari.
                    <br />
                    2. Scroll down and tap <strong>Add to Home Screen</strong>.
                  </>
                )}
              </p>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="w-full min-h-[42px] rounded-xl bg-forest-900 text-xs font-semibold text-white cursor-pointer"
              >
                {lang === 'ta' ? 'மூடு' : lang === 'hi' ? 'बंद करें' : 'Close'}
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}
