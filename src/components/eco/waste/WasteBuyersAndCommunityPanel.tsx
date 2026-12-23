import { useMemo, useState } from 'react';
import {
  Building2,
  MapPin,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  Users,
  AlertTriangle,
  Loader2,
} from 'lucide-react';
import {
  Language,
  WasteBuyerCategory,
  WasteBuyerRecord,
  WasteListingRecord,
} from '../../../types';
import {
  getBuyerCategoryLabel,
  getWasteCategoryLabel,
  WASTE_BUYER_CATEGORIES,
  WASTE_UNIT_LABELS,
} from '../../../lib/wasteData';
import { deleteWasteBuyer, submitWasteBuyer } from '../../../lib/wasteService';

interface WasteBuyersAndCommunityPanelProps {
  lang: Language;
  buyers: WasteBuyerRecord[];
  activeListings: WasteListingRecord[];
  userId?: string | null;
  isVerifiedUser: boolean;
  onRequireSignIn: () => void;
  onBuyersChanged: () => void;
  onOpenListing: (listing: WasteListingRecord) => void;
  onOpenShareForm: () => void;
}

export function WasteBuyersAndCommunityPanel({
  lang,
  buyers,
  activeListings,
  userId,
  isVerifiedUser,
  onRequireSignIn,
  onBuyersChanged,
  onOpenListing,
  onOpenShareForm,
}: WasteBuyersAndCommunityPanelProps) {
  const [subTab, setSubTab] = useState<'buyers' | 'community'>('buyers');
  const [locQuery, setLocQuery] = useState('');
  const [catFilter, setCatFilter] = useState<'all' | WasteBuyerCategory>('all');
  const [showAdd, setShowAdd] = useState(false);

  const [bName, setBName] = useState('');
  const [bCat, setBCat] = useState<WasteBuyerCategory>('compost_maker');
  const [bMaterials, setBMaterials] = useState('');
  const [bVillage, setBVillage] = useState('');
  const [bCity, setBCity] = useState('');
  const [bDistrict, setBDistrict] = useState('');
  const [bPin, setBPin] = useState('');
  const [bContact, setBContact] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const filteredBuyers = useMemo(() => {
    const q = locQuery.trim().toLowerCase();
    return buyers.filter((b) => {
      if (catFilter !== 'all' && b.buyerCategory !== catFilter) return false;
      if (q) {
        const hay = `${b.businessName} ${b.acceptedMaterials} ${b.village || ''} ${b.city || ''} ${b.district} ${b.pinCode || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [buyers, locQuery, catFilter]);

  const verifiedBuyers = filteredBuyers.filter((b) => b.isVerified);
  const unverifiedBuyers = filteredBuyers.filter((b) => !b.isVerified);

  const communityListings = useMemo(() => {
    const q = locQuery.trim().toLowerCase();
    return activeListings.filter((l) => {
      if (!(l.listingMode === 'share' || l.groupCollection)) return false;
      if (q) {
        const hay = `${l.title} ${l.wasteType} ${l.generalLocation} ${l.village || ''} ${l.city || ''} ${l.district} ${l.pinCode || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [activeListings, locQuery]);

  const handleSubmitBuyer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId || !isVerifiedUser) {
      onRequireSignIn();
      return;
    }
    if (!bName.trim() || !bMaterials.trim() || !bDistrict.trim()) {
      setError(
        lang === 'ta'
          ? 'நிறுவனப் பெயர், வாங்கும் கழிவுகள் மற்றும் மாவட்டத்தை உள்ளிடவும்.'
          : 'Please enter business name, accepted materials, and district.'
      );
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await submitWasteBuyer({
        submittedBy: userId,
        businessName: bName.trim(),
        buyerCategory: bCat,
        acceptedMaterials: bMaterials.trim(),
        village: bVillage.trim() || undefined,
        city: bCity.trim() || undefined,
        district: bDistrict.trim(),
        pinCode: bPin.trim() || undefined,
        contactNote: bContact.trim() || undefined,
      });
      setBName('');
      setBMaterials('');
      setBVillage('');
      setBCity('');
      setBDistrict('');
      setBPin('');
      setBContact('');
      setShowAdd(false);
      onBuyersChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit listing.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteBuyer = async (id: string) => {
    try {
      await deleteWasteBuyer(id);
      onBuyersChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not remove entry.');
    }
  };

  const renderBuyerCard = (b: WasteBuyerRecord) => (
    <div key={b.id} className="soft-card-sm rounded-2xl p-4 space-y-1.5">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h4 className="text-sm font-bold text-forest-950">{b.businessName}</h4>
          <p className="text-[11px] font-medium text-leaf-700">
            {getBuyerCategoryLabel(b.buyerCategory, lang)}
          </p>
        </div>
        {b.submittedBy === userId && (
          <button
            type="button"
            onClick={() => handleDeleteBuyer(b.id)}
            className="flex h-7 w-7 items-center justify-center rounded-lg bg-red-50 text-red-700 hover:bg-red-100 cursor-pointer"
            title="Remove"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
      <p className="text-xs text-forest-900/80">
        <strong>{lang === 'ta' ? 'வாங்கும் பொருட்கள்:' : 'Accepts:'}</strong> {b.acceptedMaterials}
      </p>
      <p className="text-xs text-forest-900/65 flex items-center gap-1">
        <MapPin className="h-3.5 w-3.5 shrink-0" />
        <span>
          {[b.village, b.city, b.district, b.pinCode].filter(Boolean).join(', ')}
        </span>
      </p>
      {b.contactNote && (
        <p className="text-xs text-forest-900/75 bg-mint-50/70 rounded-lg px-2.5 py-1.5">
          {b.contactNote}
        </p>
      )}
    </div>
  );

  return (
    <div className="space-y-5">
      {/* Sub Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setSubTab('buyers')}
            className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-4 text-xs font-semibold cursor-pointer ${
              subTab === 'buyers'
                ? 'bg-forest-900 text-white'
                : 'bg-white text-forest-950 border border-forest-900/12'
            }`}
          >
            <Building2 className="h-4 w-4" />
            <span>{lang === 'ta' ? 'உள்ளூர் வாங்குபவர்கள்' : 'Local Buyers'}</span>
          </button>
          <button
            type="button"
            onClick={() => setSubTab('community')}
            className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-4 text-xs font-semibold cursor-pointer ${
              subTab === 'community'
                ? 'bg-forest-900 text-white'
                : 'bg-white text-forest-950 border border-forest-900/12'
            }`}
          >
            <Users className="h-4 w-4" />
            <span>{lang === 'ta' ? 'சமூகப் பகிர்வு & குழு சேகரிப்பு' : 'Community Share & Groups'}</span>
          </button>
        </div>

        {subTab === 'buyers' ? (
          <button
            type="button"
            onClick={() => {
              if (!userId || !isVerifiedUser) onRequireSignIn();
              else setShowAdd((v) => !v);
            }}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-leaf-600 px-4 text-xs font-semibold text-white hover:bg-leaf-700 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>{lang === 'ta' ? 'உள்ளூர் வாங்குபவரைச் சேர்' : 'Submit Local Buyer'}</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={onOpenShareForm}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-leaf-600 px-4 text-xs font-semibold text-white hover:bg-leaf-700 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>{lang === 'ta' ? 'இலவசமாகப் பகிர்' : 'Share Free Waste'}</span>
          </button>
        )}
      </div>

      {/* Location Search */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="h-4 w-4 text-forest-900/45 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={locQuery}
            onChange={(e) => setLocQuery(e.target.value)}
            placeholder={
              lang === 'ta'
                ? 'கிராமம், நகரம், மாவட்டம், PIN குறியீடு...'
                : 'Search by village, city, district, PIN code, or material...'
            }
            className="w-full min-h-[42px] rounded-xl border border-forest-900/15 bg-white pl-10 pr-3.5 text-sm outline-none focus:border-leaf-600"
          />
        </div>
        {subTab === 'buyers' && (
          <select
            value={catFilter}
            onChange={(e) => setCatFilter(e.target.value as 'all' | WasteBuyerCategory)}
            className="min-h-[42px] rounded-xl border border-forest-900/15 bg-white px-3 text-xs font-medium outline-none"
          >
            <option value="all">{lang === 'ta' ? 'அனைத்து பிரிவுகளும்' : 'All buyer types'}</option>
            {WASTE_BUYER_CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>{c.label[lang]}</option>
            ))}
          </select>
        )}
      </div>

      {subTab === 'buyers' && (
        <div className="space-y-5">
          {showAdd && (
            <form onSubmit={handleSubmitBuyer} className="soft-card rounded-3xl p-5 space-y-3">
              <p className="text-sm font-bold text-forest-950">
                {lang === 'ta' ? 'உள்ளூர் வாங்குபவர் / ஆலைத் தகவல்' : 'Submit Unverified Local Buyer Contact'}
              </p>
              <p className="text-[11px] text-amber-900 bg-amber-50 rounded-xl px-3 py-2">
                {lang === 'ta'
                  ? 'நீங்கள் சேர்க்கும் தகவல்கள் "சரிபார்க்கப்படாத சமூகப் பட்டியல்" பிரிவில் மட்டுமே காட்டப்படும். நிர்வாக சரிபார்ப்பிற்குப் பிறகே சரிபார்க்கப்பட்ட பட்டியலுக்குச் செல்லும்.'
                  : 'All user-submitted entries appear strictly under Community / Unverified Listings until independently reviewed.'}
              </p>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  required
                  value={bName}
                  onChange={(e) => setBName(e.target.value)}
                  placeholder={lang === 'ta' ? 'நிறுவனம் / ஆலைப் பெயர் *' : 'Business name *'}
                  className="min-h-[40px] rounded-xl border border-forest-900/15 px-3 text-sm outline-none"
                />
                <select
                  value={bCat}
                  onChange={(e) => setBCat(e.target.value as WasteBuyerCategory)}
                  className="min-h-[40px] rounded-xl border border-forest-900/15 bg-white px-3 text-sm outline-none"
                >
                  {WASTE_BUYER_CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>{c.label[lang]}</option>
                  ))}
                </select>
                <input
                  type="text"
                  required
                  value={bMaterials}
                  onChange={(e) => setBMaterials(e.target.value)}
                  placeholder={lang === 'ta' ? 'வாங்கும் கழிவுகள் * (எ.கா: நெல் வைக்கோல்)' : 'Accepted materials *'}
                  className="sm:col-span-2 min-h-[40px] rounded-xl border border-forest-900/15 px-3 text-sm outline-none"
                />
                <input
                  type="text"
                  value={bVillage}
                  onChange={(e) => setBVillage(e.target.value)}
                  placeholder={lang === 'ta' ? 'கிராமம்' : 'Village'}
                  className="min-h-[40px] rounded-xl border border-forest-900/15 px-3 text-sm outline-none"
                />
                <input
                  type="text"
                  value={bCity}
                  onChange={(e) => setBCity(e.target.value)}
                  placeholder={lang === 'ta' ? 'நகரம்' : 'City / town'}
                  className="min-h-[40px] rounded-xl border border-forest-900/15 px-3 text-sm outline-none"
                />
                <input
                  type="text"
                  required
                  value={bDistrict}
                  onChange={(e) => setBDistrict(e.target.value)}
                  placeholder={lang === 'ta' ? 'மாவட்டம் *' : 'District *'}
                  className="min-h-[40px] rounded-xl border border-forest-900/15 px-3 text-sm outline-none"
                />
                <input
                  type="text"
                  value={bPin}
                  onChange={(e) => setBPin(e.target.value)}
                  placeholder={lang === 'ta' ? 'PIN குறியீடு' : 'PIN code'}
                  className="min-h-[40px] rounded-xl border border-forest-900/15 px-3 text-sm outline-none"
                />
                <input
                  type="text"
                  value={bContact}
                  onChange={(e) => setBContact(e.target.value)}
                  placeholder={lang === 'ta' ? 'தொடர்பு குறிப்பு / நேரம் (விருப்பம்)' : 'Contact note / visiting hours (optional)'}
                  className="sm:col-span-2 min-h-[40px] rounded-xl border border-forest-900/15 px-3 text-sm outline-none"
                />
              </div>
              {error && <p className="text-xs text-red-700">{error}</p>}
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAdd(false)}
                  className="min-h-[38px] rounded-xl bg-mint-50 px-4 text-xs font-semibold text-forest-900 cursor-pointer"
                >
                  {lang === 'ta' ? 'மூடு' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-forest-900 px-4 text-xs font-semibold text-white cursor-pointer"
                >
                  {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  <span>{lang === 'ta' ? 'சமர்ப்பி' : 'Submit'}</span>
                </button>
              </div>
            </form>
          )}

          {/* Verified Businesses Section */}
          <section className="space-y-3">
            <h3 className="text-sm font-bold text-forest-950 flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-leaf-700" />
              <span>
                {lang === 'ta' ? 'சரிபார்க்கப்பட்ட வணிகங்கள்' : 'Verified Businesses'} ({verifiedBuyers.length})
              </span>
            </h3>
            {verifiedBuyers.length === 0 ? (
              <div className="soft-card-sm rounded-2xl p-5 text-xs text-forest-900/65">
                {lang === 'ta'
                  ? 'தற்போது சரிபார்க்கப்பட்ட வாங்குபவர் பதிவுகள் இல்லை.'
                  : 'No verified business listings match your filter yet.'}
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {verifiedBuyers.map(renderBuyerCard)}
              </div>
            )}
          </section>

          {/* Unverified / Community Submitted Section */}
          <section className="space-y-3">
            <h3 className="text-sm font-bold text-forest-950 flex items-center gap-1.5">
              <AlertTriangle className="h-4 w-4 text-amber-600" />
              <span>
                {lang === 'ta'
                  ? 'சமூகப் பதிவுகள் / சரிபார்க்கப்படாதவை'
                  : 'Community Submitted / Unverified Listings'}{' '}
                ({unverifiedBuyers.length})
              </span>
            </h3>
            <p className="text-[11px] text-forest-900/65">
              {lang === 'ta'
                ? 'விற்பனை ஒப்பந்தத்திற்கு முன் முகவரி, விலை மற்றும் நம்பகத்தன்மையை நேரில் சரிபார்க்கவும்.'
                : 'Verify pricing, weights, and business credentials independently before delivering materials.'}
            </p>
            {unverifiedBuyers.length === 0 ? (
              <div className="soft-card-sm rounded-2xl p-5 text-xs text-forest-900/65">
                {lang === 'ta'
                  ? 'இன்னும் சமூகப் பதிவுகள் சேர்க்கப்படவில்லை.'
                  : 'No unverified community buyer contacts yet.'}
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {unverifiedBuyers.map(renderBuyerCard)}
              </div>
            )}
          </section>
        </div>
      )}

      {subTab === 'community' && (
        <section className="space-y-3">
          <p className="text-xs text-forest-900/75">
            {lang === 'ta'
              ? 'பயன்படுத்தப்படாத இயற்கை கழிவுகளை அருகிலுள்ள விவசாயிகளுக்கு இலவசமாகப் பகிரவும் அல்லது குழு சேகரிப்புக்கு இணையவும்.'
              : 'Listings offered free to the community or open for coordinated village group collection.'}
          </p>
          {communityListings.length === 0 ? (
            <div className="soft-card rounded-3xl p-6 text-center space-y-2">
              <p className="text-sm font-semibold text-forest-950">
                {lang === 'ta' ? 'சமூகப் பகிர்வு பதிவுகள் இல்லை' : 'No community shares yet'}
              </p>
              <p className="text-xs text-forest-900/65">
                {lang === 'ta'
                  ? 'உங்கள் உபரி இலைகள், சாணம் அல்லது வைக்கோலைப் பகிர மேலுள்ள பொத்தானைப் பயன்படுத்தவும்.'
                  : 'Use Share Free Waste to offer unused organic materials or coordinate group collection.'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
              {communityListings.map((l) => (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => onOpenListing(l)}
                  className="soft-card-sm rounded-2xl p-4 text-left space-y-2 hover:bg-mint-50/60 transition cursor-pointer"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="text-sm font-bold text-forest-950 line-clamp-1">{l.title}</h4>
                    <span className="text-[11px] font-bold text-leaf-700 shrink-0">
                      {l.listingMode === 'share'
                        ? lang === 'ta' ? 'இலவசம்' : 'Free'
                        : `₹${l.pricePerUnitINR}/${WASTE_UNIT_LABELS[l.unit][lang]}`}
                    </span>
                  </div>
                  <p className="text-xs text-forest-900/70">
                    {l.wasteType} · {getWasteCategoryLabel(l.category, lang)}
                  </p>
                  <p className="text-xs text-forest-900/80 tabular-nums">
                    {l.availableQty} {WASTE_UNIT_LABELS[l.unit][lang]}
                    {l.groupCollection ? (lang === 'ta' ? ' · குழு சேகரிப்பு' : ' · Group collection') : ''}
                  </p>
                  <p className="text-[11px] text-forest-900/60 flex items-center gap-1">
                    <MapPin className="h-3 w-3 shrink-0" />
                    <span className="truncate">{l.generalLocation}, {l.district}</span>
                  </p>
                </button>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
