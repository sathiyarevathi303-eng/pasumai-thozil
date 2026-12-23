import { useEffect, useState } from 'react';
import { ShieldCheck, Activity, Users, Wheat, Flag } from 'lucide-react';
import { doc, serverTimestamp, updateDoc } from 'firebase/firestore';
import { useAuth } from '../../contexts/AuthContext';
import { db } from '../../lib/firebase';
import { listAllForAdmin } from '../../lib/ecoService';
import { ECO_I18N } from '../../lib/ecoI18n';
import {
  CommunityPostRecord,
  ConsultationRecord,
  Language,
  MoreSection,
  SeedListingRecord,
  SeedReportRecord,
  UserProfileData,
} from '../../types';

interface HealthStatus {
  status: string;
  timestamp: string;
  services: {
    geminiConfigured: boolean;
    openMeteoLive: boolean;
    agmarknetConfigured: boolean;
    iotHardwareConnected: boolean;
  };
}

export function AdminModule({
  lang,
  onOpenSection,
}: {
  lang: Language;
  onOpenSection: (s: MoreSection) => void;
}) {
  const { isAdmin } = useAuth();
  const et = ECO_I18N[lang];
  const [health, setHealth] = useState<HealthStatus | null>(null);
  const [farmers, setFarmers] = useState<Array<UserProfileData & { id: string }>>([]);
  const [seedListings, setSeedListings] = useState<SeedListingRecord[]>([]);
  const [seedReports, setSeedReports] = useState<SeedReportRecord[]>([]);
  const [counts, setCounts] = useState({ users: 0, posts: 0, reported: 0, openConsults: 0 });

  useEffect(() => {
    if (!isAdmin) return;
    fetch('/api/health')
      .then((r) => r.json())
      .then((d) => setHealth(d as HealthStatus))
      .catch(() => {});

    Promise.all([
      listAllForAdmin<UserProfileData & { id: string }>('users', 100),
      listAllForAdmin<CommunityPostRecord>('communityPosts', 100),
      listAllForAdmin<ConsultationRecord>('consultations', 100),
      listAllForAdmin<SeedListingRecord>('seedListings', 60),
      listAllForAdmin<SeedReportRecord>('seedReports', 60),
    ])
      .then(([u, p, c, sl, sr]) => {
        setFarmers(u);
        setSeedListings(sl);
        setSeedReports(sr);
        setCounts({
          users: u.length,
          posts: p.length,
          reported: p.filter((x) => x.reportsCount > 0).length,
          openConsults: c.filter((x) => x.status === 'open').length,
        });
      })
      .catch(() => {});
  }, [isAdmin]);

  const toggleSeedVerification = async (l: SeedListingRecord, field: 'certificationVerified' | 'sellerVerified') => {
    const nextVal = !l[field];
    await updateDoc(doc(db, 'seedListings', l.id), {
      [field]: nextVal,
      updatedAt: serverTimestamp(),
    });
    setSeedListings((prev) => prev.map((x) => (x.id === l.id ? { ...x, [field]: nextVal } : x)));
  };

  const updateReportStatus = async (r: SeedReportRecord, status: 'reviewed' | 'resolved') => {
    await updateDoc(doc(db, 'seedReports', r.id), { status });
    setSeedReports((prev) => prev.map((x) => (x.id === r.id ? { ...x, status } : x)));
  };

  if (!isAdmin) {
    return (
      <div className="soft-card rounded-3xl p-6 text-center text-sm text-forest-900/80">
        {et.admin.restricted}
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-2">
        <ShieldCheck className="h-5 w-5 text-forest-900" />
        <h2 className="text-lg font-bold text-forest-950">{et.admin.title}</h2>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="soft-card-sm rounded-2xl p-4">
          <p className="text-xs text-forest-900/60">{et.admin.farmers}</p>
          <p className="text-2xl font-bold text-forest-950 tabular-nums">{counts.users}</p>
        </div>
        <div className="soft-card-sm rounded-2xl p-4">
          <p className="text-xs text-forest-900/60">{et.admin.posts}</p>
          <p className="text-2xl font-bold text-forest-950 tabular-nums">{counts.posts}</p>
        </div>
        <div className="soft-card-sm rounded-2xl p-4">
          <p className="text-xs text-forest-900/60">{et.admin.reported}</p>
          <p className="text-2xl font-bold text-amber-700 tabular-nums">{counts.reported}</p>
        </div>
        <div className="soft-card-sm rounded-2xl p-4">
          <p className="text-xs text-forest-900/60">{et.admin.openConsults}</p>
          <p className="text-2xl font-bold text-leaf-700 tabular-nums">{counts.openConsults}</p>
        </div>
      </div>

      {health && (
        <div className="soft-card rounded-3xl p-5 space-y-2 text-xs">
          <div className="flex items-center gap-2 font-bold text-forest-950">
            <Activity className="h-4 w-4 text-leaf-600" /> {et.admin.servicesTitle}
          </div>
          <p>Gemini AI API: <strong>{health.services.geminiConfigured ? 'Configured' : 'Missing Key'}</strong></p>
          <p>Open-Meteo Weather: <strong>{health.services.openMeteoLive ? 'Active' : 'Offline'}</strong></p>
          <p>Agmarknet Market API: <strong>{health.services.agmarknetConfigured ? 'Live Key Set' : 'Demo Reference Mode'}</strong></p>
          <p>IoT / ESP32 Sensors: <strong>{health.services.iotHardwareConnected ? 'Connected' : 'Contract Ready (Hardware Disconnected)'}</strong></p>
        </div>
      )}

      <div className="soft-card rounded-3xl p-5 space-y-3">
        <div className="flex items-center gap-2 text-sm font-bold text-forest-950">
          <Users className="h-4 w-4 text-leaf-600" /> {et.admin.farmerListTitle} ({farmers.length})
        </div>
        {farmers.length === 0 ? (
          <p className="text-xs text-forest-900/70">{et.common.none}</p>
        ) : (
          <div className="divide-y divide-forest-900/10 text-xs">
            {farmers.slice(0, 20).map((f) => (
              <div key={f.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                <div>
                  <p className="font-bold text-forest-950">{f.displayName}</p>
                  <p className="text-forest-900/65">
                    {f.email || '—'}{f.district ? ` · ${f.district}` : ''}
                  </p>
                </div>
                <span className="text-[11px] font-semibold uppercase text-leaf-700">
                  {f.preferredLanguage} {f.totalAreaAcres ? `· ${f.totalAreaAcres} ac` : ''}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Admin Seed Verification & Reports */}
      <div className="soft-card rounded-3xl p-5 space-y-3">
        <div className="flex items-center gap-2 text-sm font-bold text-forest-950">
          <Wheat className="h-4 w-4 text-leaf-600" /> Seed Verification Queue ({seedListings.length})
        </div>
        {seedListings.length === 0 ? (
          <p className="text-xs text-forest-900/70">No seed listings submitted yet.</p>
        ) : (
          <div className="divide-y divide-forest-900/10 text-xs">
            {seedListings.slice(0, 20).map((l) => (
              <div key={l.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                <div>
                  <p className="font-bold text-forest-950">{l.name} ({l.variety})</p>
                  <p className="text-forest-900/65">
                    {l.ownerName} · {l.district}
                    {l.certificationClaimed ? ` · Cert #: ${l.certificationNumber || 'claimed'}` : ''}
                  </p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => void toggleSeedVerification(l, 'sellerVerified')}
                    className={`rounded-lg px-2.5 py-1 text-[10px] font-bold cursor-pointer ${
                      l.sellerVerified ? 'bg-forest-900 text-white' : 'bg-mint-50 text-forest-900 border border-forest-900/15'
                    }`}
                  >
                    {l.sellerVerified ? 'Seller Verified ✓' : 'Verify Seller'}
                  </button>
                  {l.certificationClaimed && (
                    <button
                      type="button"
                      onClick={() => void toggleSeedVerification(l, 'certificationVerified')}
                      className={`rounded-lg px-2.5 py-1 text-[10px] font-bold cursor-pointer ${
                        l.certificationVerified ? 'bg-emerald-700 text-white' : 'bg-amber-50 text-amber-900 border border-amber-200'
                      }`}
                    >
                      {l.certificationVerified ? 'Cert Verified ✓' : 'Verify Cert'}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="soft-card rounded-3xl p-5 space-y-3">
        <div className="flex items-center gap-2 text-sm font-bold text-forest-950">
          <Flag className="h-4 w-4 text-red-600" /> Seed Listing Reports ({seedReports.length})
        </div>
        {seedReports.length === 0 ? (
          <p className="text-xs text-forest-900/70">No seed listing reports submitted.</p>
        ) : (
          <div className="divide-y divide-forest-900/10 text-xs">
            {seedReports.slice(0, 20).map((r) => (
              <div key={r.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                <div>
                  <p className="font-bold text-forest-950">{r.listingName} · {r.reason}</p>
                  <p className="text-forest-900/70">{r.details}</p>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-semibold uppercase">{r.status}</span>
                  {r.status !== 'resolved' && (
                    <button
                      type="button"
                      onClick={() => void updateReportStatus(r, 'resolved')}
                      className="rounded-lg bg-forest-900 px-2.5 py-1 text-[10px] font-bold text-white cursor-pointer"
                    >
                      Resolve
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => onOpenSection('community')}
          className="min-h-[42px] rounded-xl bg-forest-900 px-4 text-xs font-semibold text-white cursor-pointer"
        >
          {et.admin.moderateCommunity}
        </button>
        <button
          type="button"
          onClick={() => onOpenSection('consult')}
          className="min-h-[42px] rounded-xl bg-mint-100 px-4 text-xs font-semibold text-forest-950 cursor-pointer"
        >
          {et.admin.reviewConsults}
        </button>
        <button
          type="button"
          onClick={() => onOpenSection('seeds')}
          className="min-h-[42px] rounded-xl bg-leaf-700 px-4 text-xs font-semibold text-white cursor-pointer"
        >
          Open Seed Marketplace
        </button>
      </div>
    </div>
  );
}
