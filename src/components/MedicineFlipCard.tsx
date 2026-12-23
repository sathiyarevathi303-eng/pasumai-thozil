import { useState } from 'react';
import { RotateCw, ShieldAlert, Droplets, Calendar, IndianRupee, Package } from 'lucide-react';
import { Language, MedicineRecommendation } from '../types';
import { TRANSLATIONS } from '../lib/i18n';
import { APP_ASSETS } from '../lib/assets';

interface MedicineFlipCardProps {
  medicine: MedicineRecommendation;
  lang: Language;
  index: number;
}

export function MedicineFlipCard({ medicine, lang, index }: MedicineFlipCardProps) {
  const t = TRANSLATIONS[lang];
  const [flipped, setFlipped] = useState(false);

  const isOrganic = medicine.category?.toLowerCase().includes('organic');
  const productImg = isOrganic ? APP_ASSETS.medicineNeem : APP_ASSETS.medicineFungicide;

  return (
    <div className="flip-perspective min-h-[340px] w-full">
      <div
        role="button"
        tabIndex={0}
        onClick={() => setFlipped((prev) => !prev)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setFlipped((prev) => !prev);
          }
        }}
        className={`flip-inner min-h-[340px] w-full cursor-pointer rounded-3xl ${
          flipped ? 'is-flipped' : ''
        }`}
        aria-label={`${medicine.name} — ${flipped ? t.scan.tapBack : t.scan.tapToFlip}`}
      >
        {/* Front Face */}
        <div className="flip-face soft-card absolute inset-0 flex flex-col overflow-hidden rounded-3xl bg-white">
          <div className="relative h-44 w-full bg-mint-50">
            <img
              src={productImg}
              alt={medicine.name}
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/35 to-transparent" />
            <span className="sr-only">{index + 1}</span>
          </div>

          <div className="flex flex-1 flex-col justify-between p-4">
            <div>
              <p className="text-xs font-medium text-leaf-700">
                {medicine.category.charAt(0).toUpperCase() + medicine.category.slice(1)}
                {' · '}
                {t.crops.demoTag}
              </p>
              <h4 className="mt-1 text-base font-bold text-forest-950 leading-snug line-clamp-2">
                {medicine.name}
              </h4>
              <p className="mt-0.5 text-xs text-forest-900/65 truncate">
                {t.scan.brandLabel}: {medicine.brandExample}
              </p>

              <div className="mt-3 flex items-center justify-between border-t border-forest-900/8 pt-3 text-sm tabular-nums">
                <div className="flex items-center gap-1 font-bold text-forest-950">
                  <IndianRupee className="h-3.5 w-3.5 text-forest-800" />
                  <span>{medicine.indicativePriceINR}</span>
                </div>
                <div className="flex items-center gap-1 text-xs font-medium text-forest-900/75">
                  <Package className="h-3.5 w-3.5 text-leaf-600" />
                  <span>{medicine.packSize}</span>
                </div>
              </div>
            </div>

            <div className="mt-3 flex items-center justify-center gap-1.5 text-xs font-semibold text-forest-800">
              <RotateCw className="h-3.5 w-3.5" />
              <span>{t.scan.tapToFlip}</span>
            </div>
          </div>
        </div>

        {/* Back Face */}
        <div className="flip-face flip-back soft-card absolute inset-0 flex flex-col justify-between overflow-y-auto rounded-3xl bg-forest-950 p-5 text-white">
          <div className="space-y-3">
            <div className="flex items-start justify-between gap-2">
              <h4 className="text-sm font-bold text-mint-100 leading-snug">
                {medicine.name}
              </h4>
              <RotateCw className="h-4 w-4 shrink-0 text-mint-100/80" />
            </div>

            <div className="space-y-2.5 text-xs leading-relaxed">
              <div>
                <p className="flex items-center gap-1.5 font-semibold text-emerald-300">
                  <Droplets className="h-3.5 w-3.5" />
                  <span>{t.scan.dosageLabel}</span>
                </p>
                <p className="mt-0.5 text-white/90">{medicine.recommendedDosage}</p>
              </div>

              <div>
                <p className="font-semibold text-emerald-300">{t.scan.methodLabel}</p>
                <p className="mt-0.5 text-white/90">{medicine.applicationMethod}</p>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <p className="flex items-center gap-1 font-semibold text-emerald-300">
                    <Calendar className="h-3 w-3" />
                    <span>{t.scan.daysToUseLabel}</span>
                  </p>
                  <p className="mt-0.5 text-white/90">{medicine.daysToUse}</p>
                </div>
                <div>
                  <p className="font-semibold text-emerald-300">{t.scan.durationLabel}</p>
                  <p className="mt-0.5 text-white/90">{medicine.treatmentDuration}</p>
                </div>
              </div>

              <div className="rounded-xl bg-white/10 p-2.5">
                <p className="flex items-center gap-1.5 font-semibold text-amber-300">
                  <ShieldAlert className="h-3.5 w-3.5" />
                  <span>{t.scan.safetyLabel}</span>
                </p>
                <p className="mt-0.5 text-white/90">{medicine.safetyPrecautions}</p>
              </div>
            </div>
          </div>

          <p className="mt-3 text-center text-[11px] font-medium text-mint-100/80">
            {t.scan.tapBack}
          </p>
        </div>
      </div>
    </div>
  );
}
