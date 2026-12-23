import { useState, useEffect } from 'react';
import { User, LogIn, LogOut, Save, CheckCircle2, Info, Tractor, Wheat } from 'lucide-react';
import { Language } from '../../types';
import { useAuth } from '../../contexts/AuthContext';
import { ECO_I18N } from '../../lib/ecoI18n';
import { PWAInstallButton } from '../PWAInstallButton';

export function ProfileModule({
  lang,
  onOpenEquipment,
  onOpenSeeds,
}: {
  lang: Language;
  onOpenEquipment?: () => void;
  onOpenSeeds?: () => void;
}) {
  const et = ECO_I18N[lang];
  const { user, profile, isAdmin, isSigningIn, authError, clearAuthError, signInWithGoogle, signOut, saveProfile } = useAuth();
  const [displayName, setDisplayName] = useState('');
  const [phone, setPhone] = useState('');
  const [village, setVillage] = useState('');
  const [district, setDistrict] = useState('');
  const [stateVal, setStateVal] = useState('Tamil Nadu');
  const [landOwnership, setLandOwnership] = useState<'owned' | 'leased' | 'shared' | 'other'>('owned');
  const [totalAreaAcres, setTotalAreaAcres] = useState('');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (profile) {
      setDisplayName(profile.displayName || '');
      setPhone(profile.phone || '');
      setVillage(profile.village || '');
      setDistrict(profile.district || '');
      setStateVal(profile.state || 'Tamil Nadu');
      setLandOwnership(profile.landOwnership || 'owned');
      setTotalAreaAcres(profile.totalAreaAcres ? String(profile.totalAreaAcres) : '');
    }
  }, [profile]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await saveProfile({
      displayName,
      phone,
      village,
      district,
      state: stateVal,
      preferredLanguage: lang,
      landOwnership,
      totalAreaAcres: Number(totalAreaAcres) || 0,
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="space-y-5">
      <div className="soft-card rounded-3xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-forest-900 text-white">
            <User className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-base font-bold text-forest-950">
              {user ? user.displayName || et.profile.signInTitle : et.profile.signInTitle}
            </h2>
            <p className="text-xs text-forest-900/70">
              {user ? `${user.email}${isAdmin ? ' · Admin' : ''}` : et.profile.signInSubtitle}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <PWAInstallButton lang={lang} />
          {user ? (
            <button
              type="button"
              onClick={() => void signOut()}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-mint-50 px-4 text-xs font-semibold text-forest-950 cursor-pointer"
            >
              <LogOut className="h-4 w-4" /> {et.profile.signOut}
            </button>
          ) : (
            <button
              type="button"
              disabled={isSigningIn}
              onClick={() => void signInWithGoogle()}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-forest-900 px-4 text-xs font-semibold text-white disabled:opacity-60 cursor-pointer"
            >
              <LogIn className="h-4 w-4" /> {isSigningIn ? et.profile.openingGoogle : et.profile.googleBtn}
            </button>
          )}
        </div>
      </div>

      {authError && (
        <div className="rounded-2xl bg-amber-50 border border-amber-200 p-3.5 flex items-start justify-between gap-3 text-xs text-amber-950">
          <span>{authError}</span>
          <button type="button" onClick={clearAuthError} className="font-semibold underline shrink-0 cursor-pointer">
            {et.common.close}
          </button>
        </div>
      )}

      {!user && (
        <div className="soft-card-sm rounded-2xl p-4 flex items-start gap-2.5 text-xs text-forest-900/75">
          <Info className="h-4 w-4 shrink-0 text-leaf-700 mt-0.5" />
          <p>{et.profile.authNote}</p>
        </div>
      )}

      {user && onOpenEquipment && (
        <div className="soft-card rounded-3xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3 bg-mint-50/70">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-forest-900 text-white">
              <Tractor className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-forest-950">
                {lang === 'ta' ? 'என் விவசாயக் கருவிகள் & வாடகை' : lang === 'hi' ? 'मेरे उपकरण व किराया' : 'My Equipment & Rental Marketplace'}
              </h3>
              <p className="text-xs text-forest-900/70">
                {lang === 'ta'
                  ? 'உங்கள் டிராக்டர்/கருவிகளைச் சேர்த்து மற்ற விவசாயிகளுக்கு வாடகைக்கு விடுங்கள்'
                  : 'List your machinery, accept rental requests, or rent from fellow farmers'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenEquipment}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-forest-900 px-4 text-xs font-bold text-white cursor-pointer"
          >
            <Tractor className="h-3.5 w-3.5" />
            <span>{lang === 'ta' ? 'என் கருவியைச் சேர்' : 'Add My Equipment'}</span>
          </button>
        </div>
      )}

      {user && onOpenSeeds && (
        <div className="soft-card rounded-3xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3 bg-cream-50 border border-forest-900/10">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-leaf-700 text-white">
              <Wheat className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-forest-950">
                {lang === 'ta' ? 'விதைகள் வாங்குதல் & விற்பனை' : lang === 'hi' ? 'बीज खरीद व बिक्री' : 'Seed Buying & Selling Marketplace'}
              </h3>
              <p className="text-xs text-forest-900/70">
                {lang === 'ta'
                  ? 'உங்கள் விதைகளைப் பட்டியலிட்டு இருப்பு & ஆர்டர்களை நிர்வகிக்கவும்'
                  : 'Sell your seeds, track stock inventory, and browse farmer-listed varieties'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenSeeds}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-leaf-700 px-4 text-xs font-bold text-white cursor-pointer"
          >
            <Wheat className="h-3.5 w-3.5" />
            <span>{lang === 'ta' ? 'விதைகள் விற்க' : 'Sell Your Seeds'}</span>
          </button>
        </div>
      )}

      {user && (
        <form onSubmit={handleSave} className="soft-card rounded-3xl p-5 space-y-4">
          <h3 className="text-sm font-bold text-forest-950">{et.profile.formTitle}</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input required value={displayName} onChange={(e) => setDisplayName(e.target.value)} placeholder={et.profile.fullName} className="min-h-[42px] rounded-xl border border-forest-900/15 px-3 text-sm" />
            <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder={et.profile.phone} className="min-h-[42px] rounded-xl border border-forest-900/15 px-3 text-sm" />
            <input value={village} onChange={(e) => setVillage(e.target.value)} placeholder={et.profile.village} className="min-h-[42px] rounded-xl border border-forest-900/15 px-3 text-sm" />
            <input value={district} onChange={(e) => setDistrict(e.target.value)} placeholder={et.profile.district} className="min-h-[42px] rounded-xl border border-forest-900/15 px-3 text-sm" />
            <input value={stateVal} onChange={(e) => setStateVal(e.target.value)} placeholder={et.profile.state} className="min-h-[42px] rounded-xl border border-forest-900/15 px-3 text-sm" />
            <select value={landOwnership} onChange={(e) => setLandOwnership(e.target.value as typeof landOwnership)} className="min-h-[42px] rounded-xl border border-forest-900/15 px-3 text-sm bg-white">
              <option value="owned">Owned Land</option>
              <option value="leased">Leased Land</option>
              <option value="shared">Shared Cultivation</option>
              <option value="other">Other</option>
            </select>
            <input type="number" step="0.1" min="0" value={totalAreaAcres} onChange={(e) => setTotalAreaAcres(e.target.value)} placeholder={et.profile.totalAcres} className="min-h-[42px] rounded-xl border border-forest-900/15 px-3 text-sm" />
          </div>
          <div className="flex items-center gap-3">
            <button type="submit" className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-forest-900 px-5 text-xs font-semibold text-white cursor-pointer">
              <Save className="h-4 w-4" /> {et.profile.saveProfile}
            </button>
            {saved && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-leaf-700">
                <CheckCircle2 className="h-4 w-4" /> {et.profile.saved}
              </span>
            )}
          </div>
        </form>
      )}
    </div>
  );
}
