import { useCallback, useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { Sprout, MapPin, Layers, ClipboardList, BarChart3, Plus, Trash2, Pencil } from 'lucide-react';
import { CropRecord, FarmActivityRecord, FarmRecord, FieldPlotRecord, Language } from '../types';
import { CropsScreen } from './CropsScreen';
import { useAuth } from '../contexts/AuthContext';
import { ECO_I18N } from '../lib/ecoI18n';
import { createOwned, deleteOwned, listOwned, updateOwned } from '../lib/ecoService';

interface FarmsHubScreenProps {
  lang: Language;
  crops: CropRecord[];
  onAddCrop: (crop: CropRecord) => void;
  onUpdateCrop: (crop: CropRecord) => void;
  onDeleteCrop: (id: string) => void;
  onLoadDemoCrops: () => void;
  currentLocationName?: string;
}

export function FarmsHubScreen({
  lang,
  crops,
  onAddCrop,
  onUpdateCrop,
  onDeleteCrop,
  onLoadDemoCrops,
  currentLocationName,
}: FarmsHubScreenProps) {
  const { user } = useAuth();
  const et = ECO_I18N[lang];
  const [tab, setTab] = useState<'crops' | 'farms' | 'fields' | 'activities' | 'analytics'>('crops');

  const [farms, setFarms] = useState<FarmRecord[]>([]);
  const [fields, setFields] = useState<FieldPlotRecord[]>([]);
  const [activities, setActivities] = useState<FarmActivityRecord[]>([]);

  // Farm form (create/edit)
  const [editingFarmId, setEditingFarmId] = useState<string | null>(null);
  const [farmName, setFarmName] = useState('');
  const [farmVillage, setFarmVillage] = useState('');
  const [farmDistrict, setFarmDistrict] = useState('');
  const [farmArea, setFarmArea] = useState('2');
  const [farmSoil, setFarmSoil] = useState('Clay Loam');
  const [farmIrrig, setFarmIrrig] = useState('Drip');

  // Field Plot form (create/edit)
  const [editingFieldId, setEditingFieldId] = useState<string | null>(null);
  const [fieldFarmId, setFieldFarmId] = useState('');
  const [fieldName, setFieldName] = useState('');
  const [fieldArea, setFieldArea] = useState('1');
  const [fieldSoil, setFieldSoil] = useState('Clay Loam');
  const [fieldCrop, setFieldCrop] = useState('');
  const [fieldNote, setFieldNote] = useState('');

  // Activity form
  const [actType, setActType] = useState<FarmActivityRecord['activityType']>('irrigation');
  const [actTitle, setActTitle] = useState('');
  const [actAmount, setActAmount] = useState('');
  const [actDate, setActDate] = useState(new Date().toISOString().slice(0, 10));

  const loadCloudData = useCallback(async () => {
    if (!user) return;
    try {
      const [f, fp, a] = await Promise.all([
        listOwned<FarmRecord>('farms', user.uid, 30),
        listOwned<FieldPlotRecord>('fields', user.uid, 60),
        listOwned<FarmActivityRecord>('farmActivities', user.uid, 50),
      ]);
      setFarms(f);
      setFields(fp);
      setActivities(a);
      if (f.length > 0 && !fieldFarmId) {
        setFieldFarmId(f[0].id);
      }
    } catch {
      // handled cleanly
    }
  }, [user, fieldFarmId]);

  useEffect(() => {
    if (user && (tab === 'farms' || tab === 'fields' || tab === 'activities' || tab === 'analytics')) {
      void loadCloudData();
    }
  }, [user, tab, loadCloudData]);

  const resetFarmForm = () => {
    setEditingFarmId(null);
    setFarmName('');
    setFarmVillage('');
    setFarmDistrict('');
    setFarmArea('2');
    setFarmSoil('Clay Loam');
    setFarmIrrig('Drip');
  };

  const handleSaveFarm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !farmName.trim()) return;
    const payload = {
      name: farmName.trim().slice(0, 120),
      village: farmVillage.trim().slice(0, 100),
      district: farmDistrict.trim().slice(0, 100),
      areaAcres: Math.max(0.1, Number(farmArea) || 1),
      soilType: farmSoil.trim().slice(0, 80),
      irrigationType: farmIrrig.trim().slice(0, 80),
    };
    if (editingFarmId) {
      await updateOwned('farms', editingFarmId, payload, true);
      setFarms((prev) => prev.map((x) => (x.id === editingFarmId ? { ...x, ...payload } : x)));
    } else {
      const id = await createOwned('farms', 'farm', user.uid, payload, true);
      setFarms((prev) => [{ id, ownerId: user.uid, ...payload }, ...prev]);
      if (!fieldFarmId) setFieldFarmId(id);
    }
    resetFarmForm();
  };

  const resetFieldForm = () => {
    setEditingFieldId(null);
    setFieldName('');
    setFieldArea('1');
    setFieldSoil('Clay Loam');
    setFieldCrop('');
    setFieldNote('');
  };

  const handleSaveField = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !fieldName.trim() || !fieldFarmId) return;
    const basePayload = {
      name: fieldName.trim().slice(0, 100),
      areaAcres: Math.max(0.1, Number(fieldArea) || 0.5),
      soilType: fieldSoil.trim().slice(0, 80),
      currentCrop: fieldCrop.trim().slice(0, 80),
      locationNote: fieldNote.trim().slice(0, 160),
    };
    if (editingFieldId) {
      await updateOwned('fields', editingFieldId, basePayload, true);
      setFields((prev) => prev.map((x) => (x.id === editingFieldId ? { ...x, ...basePayload } : x)));
    } else {
      const createPayload = { ...basePayload, farmId: fieldFarmId };
      const id = await createOwned('fields', 'fld', user.uid, createPayload, true);
      setFields((prev) => [{ id, ownerId: user.uid, ...createPayload }, ...prev]);
    }
    resetFieldForm();
  };

  const handleAddActivity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !actTitle.trim()) return;
    const payload = {
      activityType: actType,
      title: actTitle.trim().slice(0, 140),
      amount: actAmount.trim().slice(0, 40),
      date: actDate,
    };
    const id = await createOwned('farmActivities', 'act', user.uid, payload);
    setActivities((prev) => [{ id, ownerId: user.uid, ...payload }, ...prev]);
    setActTitle('');
    setActAmount('');
  };

  const cropAreaChart = crops.map((c) => ({
    name: c.name.slice(0, 12),
    acres: Number(
      (c.fieldUnit === 'hectare'
        ? Number(c.fieldSize) * 2.47
        : c.fieldUnit === 'cent'
        ? Number(c.fieldSize) / 100
        : Number(c.fieldSize) || 0
      ).toFixed(2)
    ),
  }));

  return (
    <div className="mx-auto w-full max-w-6xl space-y-4 pt-4 pb-24">
      <div className="px-4 sm:px-6 overflow-x-auto no-scrollbar">
        <div className="inline-flex rounded-2xl bg-white p-1 soft-card-sm">
          {[
            { id: 'crops', label: et.farms.cropsTab, Icon: Sprout },
            { id: 'farms', label: et.farms.farmsTab, Icon: MapPin },
            { id: 'fields', label: et.farms.fieldsTab, Icon: Layers },
            { id: 'activities', label: et.farms.activitiesTab, Icon: ClipboardList },
            { id: 'analytics', label: et.farms.analyticsTab, Icon: BarChart3 },
          ].map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id as typeof tab)}
              className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3.5 text-xs font-semibold whitespace-nowrap cursor-pointer ${
                tab === id ? 'bg-forest-900 text-white' : 'text-forest-900/70'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{label}</span>
            </button>
          ))}
        </div>
      </div>

      {tab === 'crops' && (
        <CropsScreen
          lang={lang}
          crops={crops}
          onAddCrop={onAddCrop}
          onUpdateCrop={onUpdateCrop}
          onDeleteCrop={onDeleteCrop}
          onLoadDemoCrops={onLoadDemoCrops}
          currentLocationName={currentLocationName}
          isCloudSignedIn={Boolean(user && user.emailVerified)}
        />
      )}

      {tab === 'farms' && (
        <div className="px-4 sm:px-6 space-y-5">
          {!user ? (
            <div className="soft-card rounded-3xl p-6 text-center text-sm text-forest-900/80">
              {et.common.signInPrompt}
            </div>
          ) : (
            <>
              <form onSubmit={handleSaveFarm} className="soft-card rounded-3xl p-5 space-y-3">
                <h2 className="text-base font-bold text-forest-950">
                  {editingFarmId ? et.farms.editFarm : et.farms.registerFarm}
                </h2>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <input
                    required
                    value={farmName}
                    onChange={(e) => setFarmName(e.target.value)}
                    placeholder={et.farms.farmName}
                    className="min-h-[42px] rounded-xl border border-forest-900/15 px-3 text-sm"
                  />
                  <input
                    value={farmVillage}
                    onChange={(e) => setFarmVillage(e.target.value)}
                    placeholder={et.farms.village}
                    className="min-h-[42px] rounded-xl border border-forest-900/15 px-3 text-sm"
                  />
                  <input
                    value={farmDistrict}
                    onChange={(e) => setFarmDistrict(e.target.value)}
                    placeholder={et.farms.district}
                    className="min-h-[42px] rounded-xl border border-forest-900/15 px-3 text-sm"
                  />
                  <input
                    type="number"
                    step="0.1"
                    min="0.1"
                    value={farmArea}
                    onChange={(e) => setFarmArea(e.target.value)}
                    placeholder={et.farms.areaAcres}
                    className="min-h-[42px] rounded-xl border border-forest-900/15 px-3 text-sm"
                  />
                  <input
                    value={farmSoil}
                    onChange={(e) => setFarmSoil(e.target.value)}
                    placeholder={et.farms.soilType}
                    className="min-h-[42px] rounded-xl border border-forest-900/15 px-3 text-sm"
                  />
                  <input
                    value={farmIrrig}
                    onChange={(e) => setFarmIrrig(e.target.value)}
                    placeholder={et.farms.irrigationType}
                    className="min-h-[42px] rounded-xl border border-forest-900/15 px-3 text-sm"
                  />
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="submit"
                    className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-forest-900 px-5 text-xs font-semibold text-white cursor-pointer"
                  >
                    <Plus className="h-4 w-4" /> {editingFarmId ? et.common.update : et.farms.saveFarm}
                  </button>
                  {editingFarmId && (
                    <button
                      type="button"
                      onClick={resetFarmForm}
                      className="min-h-[42px] rounded-xl bg-mint-50 px-4 text-xs font-semibold text-forest-900 cursor-pointer"
                    >
                      {et.common.cancel}
                    </button>
                  )}
                </div>
              </form>

              {farms.length === 0 ? (
                <div className="soft-card-sm rounded-2xl p-6 text-center text-xs text-forest-900/70">
                  {et.farms.noFarmsYet}
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {farms.map((f) => (
                    <div key={f.id} className="soft-card-sm rounded-2xl p-4 flex justify-between gap-3">
                      <div>
                        <h3 className="text-sm font-bold text-forest-950">{f.name}</h3>
                        <p className="text-xs text-forest-900/70">
                          {[f.village, f.district].filter(Boolean).join(', ') || 'Tamil Nadu'}
                        </p>
                        <p className="mt-1 text-xs font-medium text-leaf-700 tabular-nums">
                          {f.areaAcres} ac · {f.soilType} · {f.irrigationType}
                        </p>
                      </div>
                      <div className="flex items-start gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingFarmId(f.id);
                            setFarmName(f.name);
                            setFarmVillage(f.village || '');
                            setFarmDistrict(f.district || '');
                            setFarmArea(String(f.areaAcres));
                            setFarmSoil(f.soilType || '');
                            setFarmIrrig(f.irrigationType || '');
                          }}
                          className="flex h-9 w-9 items-center justify-center rounded-xl bg-mint-50 text-forest-900 cursor-pointer"
                          aria-label={et.common.edit}
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            await deleteOwned('farms', f.id);
                            setFarms((prev) => prev.filter((x) => x.id !== f.id));
                          }}
                          className="flex h-9 w-9 items-center justify-center rounded-xl bg-red-50 text-red-700 cursor-pointer"
                          aria-label={et.common.delete}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      )}

      {tab === 'fields' && (
        <div className="px-4 sm:px-6 space-y-5">
          {!user ? (
            <div className="soft-card rounded-3xl p-6 text-center text-sm text-forest-900/80">
              {et.common.signInPrompt}
            </div>
          ) : farms.length === 0 ? (
            <div className="soft-card rounded-3xl p-6 text-center text-sm text-forest-900/80">
              {et.farms.noFieldsYet}
            </div>
          ) : (
            <>
              <form onSubmit={handleSaveField} className="soft-card rounded-3xl p-5 space-y-3">
                <h2 className="text-base font-bold text-forest-950">{et.farms.addField}</h2>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <select
                    required
                    disabled={Boolean(editingFieldId)}
                    value={fieldFarmId}
                    onChange={(e) => setFieldFarmId(e.target.value)}
                    className="min-h-[42px] rounded-xl border border-forest-900/15 px-3 text-sm bg-white disabled:opacity-60"
                  >
                    <option value="">{et.farms.selectFarm}</option>
                    {farms.map((f) => (
                      <option key={f.id} value={f.id}>{f.name}</option>
                    ))}
                  </select>
                  <input
                    required
                    value={fieldName}
                    onChange={(e) => setFieldName(e.target.value)}
                    placeholder={et.farms.fieldName}
                    className="min-h-[42px] rounded-xl border border-forest-900/15 px-3 text-sm"
                  />
                  <input
                    type="number"
                    step="0.1"
                    min="0.1"
                    value={fieldArea}
                    onChange={(e) => setFieldArea(e.target.value)}
                    placeholder={et.farms.areaAcres}
                    className="min-h-[42px] rounded-xl border border-forest-900/15 px-3 text-sm"
                  />
                  <input
                    value={fieldSoil}
                    onChange={(e) => setFieldSoil(e.target.value)}
                    placeholder={et.farms.soilType}
                    className="min-h-[42px] rounded-xl border border-forest-900/15 px-3 text-sm"
                  />
                  <input
                    value={fieldCrop}
                    onChange={(e) => setFieldCrop(e.target.value)}
                    placeholder={et.farms.currentCrop}
                    className="min-h-[42px] rounded-xl border border-forest-900/15 px-3 text-sm"
                  />
                  <input
                    value={fieldNote}
                    onChange={(e) => setFieldNote(e.target.value)}
                    placeholder={et.farms.locationNote}
                    className="min-h-[42px] rounded-xl border border-forest-900/15 px-3 text-sm"
                  />
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="submit"
                    className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-forest-900 px-5 text-xs font-semibold text-white cursor-pointer"
                  >
                    <Plus className="h-4 w-4" /> {editingFieldId ? et.common.update : et.farms.saveField}
                  </button>
                  {editingFieldId && (
                    <button
                      type="button"
                      onClick={resetFieldForm}
                      className="min-h-[42px] rounded-xl bg-mint-50 px-4 text-xs font-semibold text-forest-900 cursor-pointer"
                    >
                      {et.common.cancel}
                    </button>
                  )}
                </div>
              </form>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {fields.map((fl) => {
                  const parentFarm = farms.find((f) => f.id === fl.farmId);
                  return (
                    <div key={fl.id} className="soft-card-sm rounded-2xl p-4 flex justify-between gap-3">
                      <div>
                        <p className="text-[11px] font-semibold text-leaf-700">{parentFarm?.name || 'Farm'}</p>
                        <h3 className="text-sm font-bold text-forest-950">{fl.name}</h3>
                        <p className="mt-1 text-xs text-forest-900/75 tabular-nums">
                          {fl.areaAcres} ac{fl.soilType ? ` · ${fl.soilType}` : ''}{fl.currentCrop ? ` · ${fl.currentCrop}` : ''}
                        </p>
                        {fl.locationNote && <p className="text-[11px] text-forest-900/60 mt-0.5">{fl.locationNote}</p>}
                      </div>
                      <div className="flex items-start gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingFieldId(fl.id);
                            setFieldFarmId(fl.farmId);
                            setFieldName(fl.name);
                            setFieldArea(String(fl.areaAcres));
                            setFieldSoil(fl.soilType || '');
                            setFieldCrop(fl.currentCrop || '');
                            setFieldNote(fl.locationNote || '');
                          }}
                          className="flex h-9 w-9 items-center justify-center rounded-xl bg-mint-50 text-forest-900 cursor-pointer"
                          aria-label={et.common.edit}
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            await deleteOwned('fields', fl.id);
                            setFields((prev) => prev.filter((x) => x.id !== fl.id));
                          }}
                          className="flex h-9 w-9 items-center justify-center rounded-xl bg-red-50 text-red-700 cursor-pointer"
                          aria-label={et.common.delete}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      )}

      {tab === 'activities' && (
        <div className="px-4 sm:px-6 space-y-5">
          {!user ? (
            <div className="soft-card rounded-3xl p-6 text-center text-sm text-forest-900/80">
              {et.common.signInPrompt}
            </div>
          ) : (
            <>
              <form onSubmit={handleAddActivity} className="soft-card rounded-3xl p-5 space-y-3">
                <h2 className="text-base font-bold text-forest-950">{et.farms.logActivity}</h2>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
                  <select
                    value={actType}
                    onChange={(e) => setActType(e.target.value as FarmActivityRecord['activityType'])}
                    className="min-h-[42px] rounded-xl border border-forest-900/15 px-3 text-sm bg-white"
                  >
                    <option value="irrigation">{lang === 'ta' ? 'நீர்ப்பாசனம்' : lang === 'hi' ? 'सिंचाई' : 'Irrigation'}</option>
                    <option value="fertilizer">{lang === 'ta' ? 'உரம் இடுதல்' : lang === 'hi' ? 'उर्वरक' : 'Fertilizer'}</option>
                    <option value="spray">{lang === 'ta' ? 'மருந்து தெளிப்பு' : lang === 'hi' ? 'छिड़काव' : 'Spray'}</option>
                    <option value="weeding">{lang === 'ta' ? 'களை எடுத்தல்' : lang === 'hi' ? 'निराई' : 'Weeding'}</option>
                    <option value="harvest">{lang === 'ta' ? 'அறுவடை' : lang === 'hi' ? 'कटाई' : 'Harvest'}</option>
                    <option value="soil">{lang === 'ta' ? 'மண் பரிசோதனை' : lang === 'hi' ? 'मिट्टी जांच' : 'Soil Test'}</option>
                    <option value="observation">{lang === 'ta' ? 'கண்காணிப்பு' : lang === 'hi' ? 'निरीक्षण' : 'Observation'}</option>
                  </select>
                  <input
                    required
                    value={actTitle}
                    onChange={(e) => setActTitle(e.target.value)}
                    placeholder={et.farms.activityDetails}
                    className="min-h-[42px] rounded-xl border border-forest-900/15 px-3 text-sm"
                  />
                  <input
                    value={actAmount}
                    onChange={(e) => setActAmount(e.target.value)}
                    placeholder={et.farms.quantity}
                    className="min-h-[42px] rounded-xl border border-forest-900/15 px-3 text-sm"
                  />
                  <input
                    type="date"
                    value={actDate}
                    onChange={(e) => setActDate(e.target.value)}
                    className="min-h-[42px] rounded-xl border border-forest-900/15 px-3 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-forest-900 px-5 text-xs font-semibold text-white cursor-pointer"
                >
                  <Plus className="h-4 w-4" /> {et.common.save}
                </button>
              </form>

              <div className="space-y-2.5">
                {activities.map((a) => (
                  <div key={a.id} className="soft-card-sm rounded-2xl p-4 flex items-center justify-between gap-3">
                    <div>
                      <p className="text-[11px] font-semibold uppercase text-leaf-700">
                        {a.activityType} · {a.date}
                      </p>
                      <p className="text-sm font-bold text-forest-950">{a.title}</p>
                      {a.amount && (
                        <p className="text-xs text-forest-900/70">
                          {lang === 'ta' ? 'அளவு:' : lang === 'hi' ? 'मात्रा:' : 'Qty:'} {a.amount}
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        await deleteOwned('farmActivities', a.id);
                        setActivities((prev) => prev.filter((x) => x.id !== a.id));
                      }}
                      className="flex h-9 w-9 items-center justify-center rounded-xl bg-red-50 text-red-700 cursor-pointer"
                      aria-label={et.common.delete}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      )}

      {tab === 'analytics' && (
        <div className="px-4 sm:px-6 space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            <div className="soft-card-sm rounded-2xl p-4">
              <p className="text-xs text-forest-900/60">{et.farms.trackedCrops}</p>
              <p className="text-2xl font-bold text-forest-950 tabular-nums mt-1">{crops.length}</p>
            </div>
            <div className="soft-card-sm rounded-2xl p-4">
              <p className="text-xs text-forest-900/60">{et.farms.registeredFarms}</p>
              <p className="text-2xl font-bold text-forest-950 tabular-nums mt-1">{farms.length}</p>
            </div>
            <div className="soft-card-sm rounded-2xl p-4">
              <p className="text-xs text-forest-900/60">{et.farms.fieldPlots}</p>
              <p className="text-2xl font-bold text-forest-950 tabular-nums mt-1">{fields.length}</p>
            </div>
            <div className="soft-card-sm rounded-2xl p-4">
              <p className="text-xs text-forest-900/60">{et.farms.farmActivities}</p>
              <p className="text-2xl font-bold text-forest-950 tabular-nums mt-1">{activities.length}</p>
            </div>
            <div className="soft-card-sm rounded-2xl p-4">
              <p className="text-xs text-forest-900/60">{et.farms.totalArea}</p>
              <p className="text-2xl font-bold text-forest-950 tabular-nums mt-1">
                {cropAreaChart.reduce((s, r) => s + r.acres, 0).toFixed(1)}
              </p>
            </div>
          </div>

          <div className="soft-card rounded-3xl p-5">
            <h3 className="text-sm font-bold text-forest-950 mb-4">{et.farms.areaByCrop}</h3>
            {cropAreaChart.length === 0 ? (
              <p className="text-xs text-forest-900/70">{et.common.none}</p>
            ) : (
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={cropAreaChart}>
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey="acres" fill="#15803d" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
