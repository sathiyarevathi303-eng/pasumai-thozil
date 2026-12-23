import { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Loader2,
  MapPin,
  Phone,
  ShieldCheck,
  User,
  AlertCircle,
  ArrowRight,
} from 'lucide-react';
import { ConfirmationResult, RecaptchaVerifier, signInWithPhoneNumber } from 'firebase/auth';
import { Language } from '../types';
import { auth } from '../lib/firebase';
import { APP_ASSETS, TN_PRESET_LOCATIONS } from '../lib/assets';
import { BrandLogo } from './BrandLogo';

export interface RegisteredFarmerInfo {
  name: string;
  mobile: string;
  otpVerified: boolean;
  place: string;
  district: string;
  registeredAt: string;
}

interface RegistrationScreenProps {
  lang?: Language;
  onComplete: (info: RegisteredFarmerInfo) => void;
  defaultPlace?: string;
  initialData?: RegisteredFarmerInfo | null;
}

const TN_DISTRICTS = [
  'Ariyalur', 'Chengalpattu', 'Chennai', 'Coimbatore', 'Cuddalore', 'Dharmapuri',
  'Dindigul', 'Erode', 'Kallakurichi', 'Kanchipuram', 'Kanyakumari', 'Karur',
  'Krishnagiri', 'Madurai', 'Mayiladuthurai', 'Nagapattinam', 'Namakkal', 'Nilgiris',
  'Perambalur', 'Pudukkottai', 'Ramanathapuram', 'Ranipet', 'Salem', 'Sivaganga',
  'Tenkasi', 'Thanjavur', 'Theni', 'Thoothukudi', 'Tiruchirappalli', 'Tirunelveli',
  'Tirupathur', 'Tiruppur', 'Tiruvallur', 'Tiruvannamalai', 'Tiruvarur', 'Vellore',
  'Viluppuram', 'Virudhunagar',
];

export function RegistrationScreen({
  lang = 'ta',
  onComplete,
  defaultPlace,
  initialData,
}: RegistrationScreenProps) {
  const isTa = lang === 'ta';
  const isHi = lang === 'hi';

  const [name, setName] = useState(initialData?.name || '');
  const [mobile, setMobile] = useState(initialData?.mobile ? initialData.mobile.replace(/\D/g, '').slice(-10) : '');
  const [place, setPlace] = useState(initialData?.place || defaultPlace || '');
  const [district, setDistrict] = useState(initialData?.district || '');

  // Real Firebase Phone Auth OTP states
  const [otpCode, setOtpCode] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpSending, setOtpSending] = useState(false);
  const [otpVerifying, setOtpVerifying] = useState(false);
  const [otpVerified, setOtpVerified] = useState(Boolean(initialData?.otpVerified));
  const [otpNotice, setOtpNotice] = useState<string | null>(null);
  const [otpUnavailable, setOtpUnavailable] = useState(false);
  const confirmationRef = useRef<ConfirmationResult | null>(null);
  const recaptchaRef = useRef<RecaptchaVerifier | null>(null);
  const recaptchaContainerId = 'pt-phone-recaptcha';

  const [formError, setFormError] = useState<string | null>(null);
  const [isContinuing, setIsContinuing] = useState(false);
  const [loaderProgress, setLoaderProgress] = useState(0);

  useEffect(() => {
    return () => {
      if (recaptchaRef.current) {
        try {
          recaptchaRef.current.clear();
        } catch {
          // ignore
        }
        recaptchaRef.current = null;
      }
    };
  }, []);

  const cleanMobile = mobile.replace(/\D/g, '').slice(-10);

  const handleSendOtp = async () => {
    setFormError(null);
    setOtpNotice(null);
    if (cleanMobile.length !== 10 || !/^[6-9]\d{9}$/.test(cleanMobile)) {
      setOtpNotice(
        isTa
          ? 'சரியான 10 இலக்க கைபேசி எண்ணை உள்ளிடவும் (6–9 இல் தொடங்க வேண்டும்).'
          : isHi
          ? 'कृपया 6–9 से शुरू होने वाला सही 10 अंकों का मोबाइल नंबर दर्ज करें।'
          : 'Please enter a valid 10-digit Indian mobile number starting with 6–9.'
      );
      return;
    }

    setOtpSending(true);
    try {
      if (!recaptchaRef.current) {
        recaptchaRef.current = new RecaptchaVerifier(auth, recaptchaContainerId, {
          size: 'invisible',
        });
      }
      const fullPhone = `+91${cleanMobile}`;
      const result = await signInWithPhoneNumber(auth, fullPhone, recaptchaRef.current);
      confirmationRef.current = result;
      setOtpSent(true);
      setOtpUnavailable(false);
      setOtpNotice(
        isTa
          ? `${fullPhone} எண்ணிற்கு OTP அனுப்பப்பட்டுள்ளது. 6 இலக்கக் குறியீட்டை உள்ளிடவும்.`
          : `OTP sent to ${fullPhone}. Please enter the 6-digit SMS code.`
      );
    } catch (err) {
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as { code: unknown }).code)
          : '';
      if (recaptchaRef.current) {
        try {
          recaptchaRef.current.clear();
        } catch {
          // ignore
        }
        recaptchaRef.current = null;
      }
      setOtpUnavailable(true);
      if (code === 'auth/operation-not-allowed' || code === 'auth/configuration-not-found') {
        setOtpNotice(
          isTa
            ? 'SMS OTP செயல்பட Firebase Console இல் Phone Authentication இயக்கப்பட வேண்டும். இப்போது "தொடரலாம்" என்பதை அழுத்தி உள்ளே செல்லலாம்.'
            : 'SMS OTP requires enabling Phone Authentication in Firebase Console (Authentication → Sign-in method → Phone). You can still tap "Let\'s continue" below to proceed.'
        );
      } else if (code === 'auth/unauthorized-domain' || code === 'auth/captcha-check-failed') {
        setOtpNotice(
          isTa
            ? 'இந்த இணையதளத்தில் Phone OTP இன்னும் அனுமதிக்கப்படவில்லை. இப்போது "தொடரலாம்" என்பதை அழுத்தி உள்ளே செல்லலாம்.'
            : 'Phone OTP verification is not authorized for this preview domain yet. Add this domain in Firebase Auth settings, or tap "Let\'s continue" to enter.'
        );
      } else {
        setOtpNotice(
          isTa
            ? 'இப்போது நேரடி SMS OTP கிடைக்கவில்லை. "தொடரலாம்" என்பதை அழுத்தி பயன்பாட்டைத் திறக்கலாம்.'
            : 'Live SMS OTP is currently unavailable in this environment. You can retry after enabling Firebase Phone Auth or tap "Let\'s continue" to enter.'
        );
      }
    } finally {
      setOtpSending(false);
    }
  };

  const handleVerifyOtp = async () => {
    setOtpNotice(null);
    if (!confirmationRef.current) {
      setOtpNotice(isTa ? 'முதலில் "OTP அனுப்பு" என்பதை அழுத்தவும்.' : 'Please tap "Send OTP" first.');
      return;
    }
    const code = otpCode.replace(/\D/g, '');
    if (code.length < 6) {
      setOtpNotice(isTa ? 'முழு 6 இலக்க OTP குறியீட்டை உள்ளிடவும்.' : 'Please enter the complete 6-digit OTP.');
      return;
    }
    setOtpVerifying(true);
    try {
      await confirmationRef.current.confirm(code);
      setOtpVerified(true);
      setOtpNotice(isTa ? 'கைபேசி எண் வெற்றிகரமாக சரிபார்க்கப்பட்டது!' : 'Mobile number verified successfully!');
    } catch {
      setOtpNotice(isTa ? 'தவறான OTP குறியீடு. மீண்டும் சரிபார்த்து உள்ளிடவும்.' : 'Invalid OTP code. Please check the SMS and try again.');
    } finally {
      setOtpVerifying(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!name.trim()) {
      setFormError(isTa ? 'தயவுசெய்து உங்கள் பெயரை உள்ளிடவும்.' : 'Please enter your Name.');
      return;
    }
    if (cleanMobile.length !== 10) {
      setFormError(isTa ? 'சரியான 10 இலக்க கைபேசி எண்ணை உள்ளிடவும்.' : 'Please enter a valid 10-digit Mobile Number.');
      return;
    }
    if (!place.trim()) {
      setFormError(isTa ? 'தயவுசெய்து உங்கள் ஊர் / கிராமத்தை உள்ளிடவும்.' : 'Please enter your Place / Village.');
      return;
    }
    if (!district.trim()) {
      setFormError(isTa ? 'தயவுசெய்து உங்கள் மாவட்டத்தைத் தேர்ந்தெடுக்கவும்.' : 'Please enter or select your District.');
      return;
    }

    setIsContinuing(true);
    const startMs = Date.now();
    const durationMs = 3000;

    const timer = window.setInterval(() => {
      const elapsed = Date.now() - startMs;
      setLoaderProgress(Math.min(100, (elapsed / durationMs) * 100));
      if (elapsed >= durationMs) {
        window.clearInterval(timer);
        onComplete({
          name: name.trim(),
          mobile: `+91 ${cleanMobile}`,
          otpVerified,
          place: place.trim(),
          district: district.trim(),
          registeredAt: new Date().toISOString(),
        });
      }
    }, 50);
  };

  // 3-Second Loading Animation Overlay after clicking "Let's continue"
  if (isContinuing) {
    return (
      <div className="fixed inset-0 z-[110] flex flex-col items-center justify-center bg-gradient-to-b from-forest-950 via-forest-900 to-[#0a2d18] text-white px-6 text-center">
        <div className="relative mb-7 flex h-28 w-28 items-center justify-center">
          <div className="absolute inset-0 rounded-full border-2 border-gold-300/35 anim-signal" />
          <div className="relative rounded-3xl p-1.5 bg-gold-300/20 border border-gold-300/50 shadow-2xl">
            <BrandLogo size={80} />
          </div>
        </div>

        <h2 className="text-2xl sm:text-3xl font-bold text-gold-300">
          {isTa ? `வணக்கம் ${name.trim()}!` : isHi ? `स्वागत है ${name.trim()}!` : `Welcome ${name.trim()}!`}
        </h2>
        <p className="mt-2 text-sm text-mint-100/90">
          {isTa
            ? 'உங்கள் பசுமைத் தொழில் முகப்புப் பக்கம் தயாராகிறது...'
            : isHi
            ? 'आपका पसुमै तोज़िल डैशबोर्ड तैयार हो रहा है...'
            : 'Preparing your Pasumai Thozhil dashboard...'}
        </p>

        <div className="mt-7 w-full max-w-xs space-y-2">
          <div className="h-2 w-full overflow-hidden rounded-full bg-white/15">
            <div
              className="h-full rounded-full bg-gradient-to-r from-leaf-500 via-gold-300 to-mint-100 transition-[width] duration-75 ease-linear"
              style={{ width: `${loaderProgress}%` }}
            />
          </div>
          <p className="text-[11px] font-bold text-mint-100/75 tabular-nums">
            {Math.round(loaderProgress)}%
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[95] flex flex-col overflow-y-auto bg-gradient-to-b from-[#eaf8ef] via-white to-[#eef9f2]">
      <div id={recaptchaContainerId} />

      {/* Top Brand Header Banner */}
      <div className="relative overflow-hidden bg-forest-950 text-white shrink-0">
        <img
          src={APP_ASSETS.heroFarm}
          alt="Pasumai Thozhil"
          className="absolute inset-0 h-full w-full object-cover opacity-30"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-forest-950/75 to-forest-950/95" />
        <div className="relative z-10 mx-auto max-w-lg px-6 pt-8 pb-7 text-center">
          <div className="mx-auto mb-3 inline-flex rounded-2xl p-1 bg-gold-300/20 border border-gold-300/45 shadow-lg">
            <BrandLogo size={52} />
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
            {isTa
              ? 'பசுமைத் தொழிலுக்கு வரவேற்கிறோம்'
              : isHi
              ? 'पसुमै तोज़िल में आपका स्वागत है'
              : 'Welcome to Pasumai Thozhil'}
          </h1>
          <p className="mt-1.5 text-xs text-mint-100/85">
            {isTa
              ? 'உங்கள் விவரங்களைப் பதிவு செய்து அறிவார்ந்த வேளாண் சேவைகளைப் பெறுங்கள்.'
              : isHi
              ? 'अपना विवरण दर्ज करें और स्मार्ट कृषि सेवाओं का लाभ उठाएं।'
              : 'Register your details to personalize your smart farming experience.'}
          </p>
        </div>
      </div>

      {/* Registration Form Card */}
      <main className="flex-1 mx-auto w-full max-w-lg px-5 py-6">
        <form onSubmit={handleSubmit} className="soft-card rounded-3xl p-5 sm:p-6 space-y-4">
          {/* Name */}
          <div className="space-y-1.5">
            <label htmlFor="reg-name" className="flex items-center gap-1.5 text-xs font-bold text-forest-950">
              <User className="h-3.5 w-3.5 text-leaf-700" />
              <span>{isTa ? 'பெயர்' : isHi ? 'नाम' : 'Name'}</span>
              <span className="text-red-600">*</span>
            </label>
            <input
              id="reg-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={isTa ? 'உங்கள் முழுப் பெயரை உள்ளிடவும்' : isHi ? 'अपना पूरा नाम लिखें' : 'Enter your full name'}
              required
              className="w-full min-h-[44px] rounded-xl bg-mint-50/50 border border-forest-900/15 px-3.5 text-sm text-forest-950 placeholder:text-forest-900/40 focus:border-leaf-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-leaf-600/20"
            />
          </div>

          {/* Mobile Number + OTP Verification */}
          <div className="space-y-2">
            <label htmlFor="reg-mobile" className="flex items-center gap-1.5 text-xs font-bold text-forest-950">
              <Phone className="h-3.5 w-3.5 text-leaf-700" />
              <span>
                {isTa
                  ? 'கைபேசி எண் (OTP சரிபார்ப்பு)'
                  : isHi
                  ? 'मोबाइल नंबर (OTP सत्यापन)'
                  : 'Mobile Number (OTP Verification)'}
              </span>
              <span className="text-red-600">*</span>
              {otpVerified && (
                <span className="ml-auto inline-flex items-center gap-1 text-[11px] font-bold text-leaf-700">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {isTa ? 'சரிபார்க்கப்பட்டது' : 'Verified'}
                </span>
              )}
            </label>

            <div className="flex gap-2">
              <div className="flex items-center rounded-xl bg-mint-50 border border-forest-900/15 px-3 text-xs font-bold text-forest-900 shrink-0">
                +91
              </div>
              <input
                id="reg-mobile"
                type="tel"
                inputMode="numeric"
                maxLength={10}
                value={mobile}
                disabled={otpVerified}
                onChange={(e) => {
                  setMobile(e.target.value.replace(/\D/g, '').slice(0, 10));
                  setOtpVerified(false);
                  setOtpSent(false);
                  setOtpNotice(null);
                }}
                placeholder={isTa ? '10 இலக்க கைபேசி எண்' : '10-digit mobile number'}
                required
                className="flex-1 min-w-0 min-h-[44px] rounded-xl bg-mint-50/50 border border-forest-900/15 px-3.5 text-sm tabular-nums text-forest-950 placeholder:text-forest-900/40 focus:border-leaf-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-leaf-600/20 disabled:opacity-65"
              />
              {!otpVerified && (
                <button
                  type="button"
                  onClick={() => void handleSendOtp()}
                  disabled={otpSending || cleanMobile.length !== 10}
                  className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-xl bg-leaf-700 px-3.5 text-xs font-bold text-white hover:bg-leaf-800 disabled:opacity-50 cursor-pointer whitespace-nowrap"
                >
                  {otpSending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <ShieldCheck className="h-3.5 w-3.5" />}
                  <span>
                    {otpSent
                      ? isTa
                        ? 'மீண்டும் அனுப்பு'
                        : 'Resend'
                      : isTa
                      ? 'OTP அனுப்பு'
                      : isHi
                      ? 'OTP भेजें'
                      : 'Send OTP'}
                  </span>
                </button>
              )}
            </div>

            {otpSent && !otpVerified && (
              <div className="flex gap-2 pt-1">
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder={isTa ? '6 இலக்க OTP உள்ளிடவும்' : 'Enter 6-digit OTP'}
                  className="flex-1 min-h-[42px] rounded-xl bg-white border border-leaf-600/35 px-3.5 text-sm font-bold tracking-[0.2em] tabular-nums text-forest-950 placeholder:tracking-normal placeholder:font-normal placeholder:text-forest-900/40 focus:border-leaf-600 focus:outline-none focus:ring-2 focus:ring-leaf-600/20"
                />
                <button
                  type="button"
                  onClick={() => void handleVerifyOtp()}
                  disabled={otpVerifying || otpCode.length < 6}
                  className="inline-flex min-h-[42px] shrink-0 items-center gap-1.5 rounded-xl bg-forest-900 px-4 text-xs font-bold text-white hover:bg-forest-800 disabled:opacity-50 cursor-pointer"
                >
                  {otpVerifying && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  <span>{isTa ? 'சரிபார்' : 'Verify OTP'}</span>
                </button>
              </div>
            )}

            {otpNotice && (
              <p
                className={`rounded-xl px-3 py-2 text-[11px] leading-relaxed ${
                  otpVerified
                    ? 'bg-mint-50 border border-leaf-600/25 text-forest-900 font-semibold'
                    : otpUnavailable
                    ? 'bg-amber-50 border border-amber-200 text-amber-900'
                    : 'bg-mint-50/80 border border-forest-900/10 text-forest-900/80'
                }`}
              >
                {otpNotice}
              </p>
            )}
          </div>

          {/* Place */}
          <div className="space-y-1.5">
            <label htmlFor="reg-place" className="flex items-center gap-1.5 text-xs font-bold text-forest-950">
              <MapPin className="h-3.5 w-3.5 text-leaf-700" />
              <span>{isTa ? 'ஊர் / கிராமம்' : isHi ? 'स्थान / गांव' : 'Place / Village'}</span>
              <span className="text-red-600">*</span>
            </label>
            <input
              id="reg-place"
              type="text"
              value={place}
              onChange={(e) => setPlace(e.target.value)}
              placeholder={isTa ? 'உங்கள் ஊர் அல்லது கிராமத்தின் பெயர்' : 'Enter your village or town'}
              required
              className="w-full min-h-[44px] rounded-xl bg-mint-50/50 border border-forest-900/15 px-3.5 text-sm text-forest-950 placeholder:text-forest-900/40 focus:border-leaf-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-leaf-600/20"
            />
          </div>

          {/* District */}
          <div className="space-y-1.5">
            <label htmlFor="reg-district" className="flex items-center gap-1.5 text-xs font-bold text-forest-950">
              <MapPin className="h-3.5 w-3.5 text-leaf-700" />
              <span>{isTa ? 'மாவட்டம்' : isHi ? 'जिला' : 'District'}</span>
              <span className="text-red-600">*</span>
            </label>
            <input
              id="reg-district"
              type="text"
              list="pt-tn-districts"
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              placeholder={isTa ? 'உங்கள் மாவட்டத்தைத் தேர்ந்தெடுக்கவும்' : 'Select or type your district'}
              required
              className="w-full min-h-[44px] rounded-xl bg-mint-50/50 border border-forest-900/15 px-3.5 text-sm text-forest-950 placeholder:text-forest-900/40 focus:border-leaf-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-leaf-600/20"
            />
            <datalist id="pt-tn-districts">
              {[...new Set([...TN_DISTRICTS, ...TN_PRESET_LOCATIONS.map((c) => (isTa ? c.name.ta : c.name.en))])].map((d) => (
                <option key={d} value={d} />
              ))}
            </datalist>
          </div>

          {formError && (
            <div className="flex items-center gap-2 rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs font-semibold text-red-900">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          {/* Bottom Primary CTA Button */}
          <button
            type="submit"
            className="mt-2 inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-2xl bg-forest-900 px-6 text-sm font-bold text-white shadow-lg hover:bg-forest-800 transition cursor-pointer"
          >
            <span>{isTa ? 'தொடரலாம்' : isHi ? 'आगे बढ़ें' : "Let's continue"}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>
      </main>
    </div>
  );
}
