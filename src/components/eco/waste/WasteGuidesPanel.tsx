import { useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Flame,
  Leaf,
  Recycle,
  Tractor,
  ExternalLink,
} from 'lucide-react';
import { Language } from '../../../types';
import {
  COMPOST_GUIDE_SECTIONS,
  RECOMMENDED_WASTE_EQUIPMENT,
} from '../../../lib/wasteData';

interface WasteGuidesPanelProps {
  lang: Language;
  onOpenEquipment: () => void;
}

export function WasteGuidesPanel({ lang, onOpenEquipment }: WasteGuidesPanelProps) {
  const [openKey, setOpenKey] = useState<string>(COMPOST_GUIDE_SECTIONS[0].key);

  const reuseChecklist =
    lang === 'ta'
      ? [
          'சுத்தமான சணல்/நெய்த சாக்குகள் மற்றும் கிரேட்களைக் கழுவி மீண்டும் பயன்படுத்துங்கள்.',
          'பூச்சிக்கொல்லி / ரசாயன டப்பாக்களை உணவு, நீர், விதைகளுக்கு எந்த நிலையிலும் பயன்படுத்தாதீர்கள்.',
          'மண் ஈரப்பதம் காக்க உலர் இலைகள் மற்றும் வைக்கோலை மூடாக்காகப் பயன்படுத்துங்கள்.',
          'பயிர் எச்சங்களை வயலில் எரிப்பதைத் தவிர்த்து உரமாக்கல் அல்லது பயோமாஸ் வழங்கலுக்குப் பயன்படுத்துங்கள்.',
          'மழை நீர் தேங்காத நிழலான இடத்தில் கழிவுகளைப் பிரித்து (ஈரம்/உலர்/மக்காதவை) சேமிக்கவும்.',
        ]
      : lang === 'hi'
      ? [
          'साफ जूट की बोरियों और क्रेट को धोकर फिर से उपयोग करें।',
          'कीटनाशक/रसायन के डिब्बों को भोजन, पानी या बीज हेतु कभी उपयोग न करें।',
          'मिट्टी की नमी बचाने के लिए सूखे पुआल व पत्तियों की मल्चिंग करें।',
          'फसल अवशेष जलाने से बचें और कम्पोस्ट या बायोमास आपूर्ति में दें।',
          'गीले, सूखे और प्लास्टिक कचरे को अलग-अलग छायादार जगह पर रखें।',
        ]
      : [
          'Clean and reuse intact gunny sacks, plastic crates, and seedling trays across seasons.',
          'Never reuse pesticide or agrochemical containers for food, water, feed, or seeds.',
          'Use clean dry straw and fallen leaves as organic soil mulch to reduce evaporation.',
          'Avoid open-field burning of crop residues; prefer composting, mulching, or biomass supply.',
          'Segregate organic waste from plastics/metals under covered shade to preserve quality.',
        ];

  return (
    <div className="space-y-6">
      {/* Organic Fertilizer & Composting Guide */}
      <section className="soft-card rounded-3xl p-5 sm:p-6 space-y-4">
        <div>
          <h2 className="text-lg font-bold text-forest-950 flex items-center gap-2">
            <Leaf className="h-5 w-5 text-leaf-600" />
            <span>
              {lang === 'ta'
                ? 'இயற்கை உரம் & மக்கும் உரம் தயாரிப்பு வழிகாட்டி'
                : lang === 'hi'
                ? 'जैविक खाद व कम्पोस्टिंग मार्गदर्शिका'
                : 'Organic Fertilizer & Composting Guide'}
            </span>
          </h2>
          <p className="mt-1 text-xs text-forest-900/70">
            {lang === 'ta'
              ? 'அடிப்படை மக்கும் உரம், மண்புழு உரம், தொழு உரம், பயிர் எச்சம், இலை உரம் மற்றும் முதிர்ச்சி/சேமிப்பு முறைகள்.'
              : 'Practical step-by-step guidance for composting, vermicomposting, FYM, crop residues, leaf mould, and safe storage.'}
          </p>
        </div>

        <div className="space-y-2.5">
          {COMPOST_GUIDE_SECTIONS.map((sec) => {
            const isOpen = openKey === sec.key;
            return (
              <div
                key={sec.key}
                className="rounded-2xl border border-forest-900/12 bg-white overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenKey(isOpen ? '' : sec.key)}
                  className="w-full flex items-center justify-between gap-3 px-4 py-3.5 text-left hover:bg-mint-50/50 cursor-pointer"
                >
                  <div>
                    <h3 className="text-sm font-bold text-forest-950">{sec.title[lang]}</h3>
                    <p className="text-xs text-forest-900/65 mt-0.5">{sec.summary[lang]}</p>
                  </div>
                  {isOpen ? (
                    <ChevronUp className="h-4 w-4 shrink-0 text-forest-900/60" />
                  ) : (
                    <ChevronDown className="h-4 w-4 shrink-0 text-forest-900/60" />
                  )}
                </button>
                {isOpen && (
                  <div className="border-t border-forest-900/8 px-4 py-3.5 space-y-3 bg-cream-50/40">
                    <ul className="space-y-1.5 text-xs leading-relaxed text-forest-900/85">
                      {sec.steps[lang].map((step, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-leaf-600" />
                          <span>{step}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="rounded-xl bg-mint-50 px-3 py-2 text-xs text-forest-900">
                      <strong>{lang === 'ta' ? 'முக்கியக் குறிப்பு:' : 'Practical tip:'}</strong>{' '}
                      {sec.tip[lang]}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Biogas Opportunities */}
      <section className="soft-card rounded-3xl p-5 sm:p-6 space-y-3">
        <h2 className="text-lg font-bold text-forest-950 flex items-center gap-2">
          <Flame className="h-5 w-5 text-amber-600" />
          <span>{lang === 'ta' ? 'பயோகாஸ் வாய்ப்புகள் (Biogas)' : 'Biogas Opportunities'}</span>
        </h2>
        <p className="text-xs leading-relaxed text-forest-900/80">
          {lang === 'ta'
            ? 'தினமும் 2 அல்லது அதற்கு மேற்பட்ட கால்நடைகள் உள்ள பண்ணைகள் சாணம் மற்றும் ஈரக் கழிவுகளைப் பயன்படுத்தி சமையல் எரிவாயு மற்றும் திரவ உர ஸ்லரியை (Bio-slurry) பெற முடியும்.'
            : 'Farms with steady daily livestock manure and wet organic waste can explore small-scale anaerobic digesters to generate cooking gas and nutrient-carrying bio-slurry.'}
        </p>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-2xl bg-mint-50/75 p-4">
            <p className="text-xs font-bold text-forest-950">
              {lang === 'ta' ? 'ஏற்ற மூலப்பொருட்கள்' : 'Suitable Feedstock'}
            </p>
            <p className="mt-1 text-xs text-forest-900/75">
              {lang === 'ta'
                ? 'மாட்டு/எருமைச் சாணம், நீர் மற்றும் மென்மையான ஈரக் கழிவுகள் (மரக்கட்டை, உலர் வைக்கோல் தவிர்க்கவும்).'
                : 'Fresh cow/buffalo dung mixed with water and soft wet organic matter (avoid woody stalks).'}
            </p>
          </div>
          <div className="rounded-2xl bg-mint-50/75 p-4">
            <p className="text-xs font-bold text-forest-950">
              {lang === 'ta' ? 'நன்மைகள்' : 'Key Benefits'}
            </p>
            <p className="mt-1 text-xs text-forest-900/75">
              {lang === 'ta'
                ? 'விறகு/LPG செலவைக் குறைக்க உதவும் மற்றும் வெளியேறும் ஸ்லரியை உரமாகப் பயன்படுத்தலாம்.'
                : 'Can offset cooking fuel expenses while producing bio-slurry for compost or farm fields.'}
            </p>
          </div>
          <div className="rounded-2xl bg-amber-50 p-4 border border-amber-200/70">
            <p className="text-xs font-bold text-amber-950">
              {lang === 'ta' ? 'பாதுகாப்பு & அரசு வழிகாட்டுதல்' : 'Safety & Subsidy Check'}
            </p>
            <p className="mt-1 text-xs text-amber-900">
              {lang === 'ta'
                ? 'அங்கீகரிக்கப்பட்ட தொழில்நுட்ப வல்லுநர்களால் மட்டுமே அமைக்கவும்; GOBARdhan / MNRE மானியங்களை உள்ளூர் அலுவலகத்தில் சரிபார்க்கவும்.'
                : 'Use authorized technicians for gas piping safety. Verify MNRE / GOBARdhan scheme eligibility locally.'}
            </p>
          </div>
        </div>
      </section>

      {/* Recycling & Reuse Checklist */}
      <section className="soft-card rounded-3xl p-5 sm:p-6 space-y-3">
        <h2 className="text-lg font-bold text-forest-950 flex items-center gap-2">
          <Recycle className="h-5 w-5 text-forest-800" />
          <span>{lang === 'ta' ? 'மறுசுழற்சி & பாதுகாப்பான மறுபயன்பாடு' : 'Recycling & Safe Reuse Checklist'}</span>
        </h2>
        <ul className="space-y-2 text-xs leading-relaxed text-forest-900/85">
          {reuseChecklist.map((item, i) => (
            <li key={i} className="flex items-start gap-2.5 rounded-xl bg-mint-50/60 px-3.5 py-2.5">
              <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-forest-800" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Equipment & Processing Connection */}
      <section className="soft-card rounded-3xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-forest-950 flex items-center gap-2">
              <Tractor className="h-5 w-5 text-forest-900" />
              <span>
                {lang === 'ta'
                  ? 'கருவிகள் & செயலாக்க இயந்திரங்கள் (வாடகை இணைப்பு)'
                  : 'Equipment & Processing Connection'}
              </span>
            </h2>
            <p className="mt-1 text-xs text-forest-900/70">
              {lang === 'ta'
                ? 'புதிய இயந்திரம் வாங்காமல் அருகிலுள்ள விவசாயிகளின் கருவி வாடகை சந்தையில் இருப்பு உள்ளதா எனத் தேடிப் பார்க்கலாம் (இருப்பு உறுதிப்படுத்தப்படாதது).'
                : 'Browse the Equipment Rental Marketplace to check if local farmers list these machines (availability varies by district).'}
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenEquipment}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-forest-900 px-4 text-xs font-semibold text-white hover:bg-forest-800 cursor-pointer"
          >
            <span>{lang === 'ta' ? 'கருவி வாடகை சந்தையைத் திற' : 'Open Equipment Rental'}</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {RECOMMENDED_WASTE_EQUIPMENT.map((eq) => (
            <div key={eq.key} className="soft-card-sm rounded-2xl p-4 flex flex-col justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-forest-950">{eq.label[lang]}</h3>
                <p className="mt-1 text-xs text-forest-900/75">{eq.purpose[lang]}</p>
              </div>
              <button
                type="button"
                onClick={onOpenEquipment}
                className="text-left text-xs font-semibold text-leaf-700 hover:underline cursor-pointer"
              >
                {lang === 'ta' ? 'வாடகைச் சந்தையில் சரிபார்க்கவும் →' : 'Check in rental marketplace →'}
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
