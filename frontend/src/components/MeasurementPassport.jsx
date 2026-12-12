import React, { useState } from 'react';
import { Ruler, Plus, Save, Trash2, CheckCircle2, Info } from 'lucide-react';
import { api } from '../api';

const FIELDS = [
  { key: 'neck', label: 'Neck Round', guide: 'Measure comfortably around the base of the neck.' },
  { key: 'shoulder', label: 'Shoulder Width', guide: 'Tip of left shoulder bone across upper back to right.' },
  { key: 'chest', label: 'Bust / Chest', guide: 'Fullest part of chest, tape parallel to the floor.' },
  { key: 'underbust', label: 'Underbust', guide: 'Snug measurement directly beneath the bust line.' },
  { key: 'waist', label: 'Natural Waist', guide: 'Narrowest part of torso just above the navel.' },
  { key: 'hip', label: 'Full Hip', guide: 'Widest point around hips & seat.' },
  { key: 'armhole', label: 'Armhole Round', guide: 'Loop tape around shoulder joint & underarm.' },
  { key: 'sleeve_length', label: 'Sleeve Length', guide: 'Shoulder tip straight down to desired cuff.' },
  { key: 'top_length', label: 'Top / Blouse Length', guide: 'Highest shoulder point straight down.' },
  { key: 'bottom_length', label: 'Bottom / Skirt Length', guide: 'Waistband down to ankle or floor.' },
];

const EMPTY_FORM = {
  profile_name: 'New Bespoke Fit',
  unit: 'inches',
  neck: 14.0,
  shoulder: 14.5,
  chest: 36.0,
  underbust: 30.0,
  waist: 29.0,
  hip: 39.0,
  armhole: 16.0,
  sleeve_length: 11.0,
  top_length: 15.0,
  bottom_length: 39.0,
  fit_preference: 'Regular (+1.5 in ease)',
  notes: '',
};

export default function MeasurementPassport({ user, measurements, onRefresh }) {
  const [selectedId, setSelectedId] = useState(measurements[0]?.id || null);
  const [form, setForm] = useState(measurements[0] || EMPTY_FORM);
  const [activeField, setActiveField] = useState('chest');
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  const selectProfile = (m) => {
    setSelectedId(m.id);
    setForm({ ...m });
    setStatusMsg('');
  };

  const startNew = () => {
    setSelectedId(null);
    setForm({ ...EMPTY_FORM });
    setStatusMsg('');
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setStatusMsg('');
    try {
      const payload = {
        profile_name: form.profile_name,
        unit: form.unit,
        neck: Number(form.neck),
        shoulder: Number(form.shoulder),
        chest: Number(form.chest),
        underbust: Number(form.underbust),
        waist: Number(form.waist),
        hip: Number(form.hip),
        armhole: Number(form.armhole),
        sleeve_length: Number(form.sleeve_length),
        top_length: Number(form.top_length),
        bottom_length: Number(form.bottom_length),
        fit_preference: form.fit_preference,
        notes: form.notes || '',
      };
      if (selectedId) {
        await api.updateMeasurement(selectedId, payload);
        setStatusMsg('Digital Fit Passport updated!');
      } else {
        const created = await api.createMeasurement(user.id, payload);
        setSelectedId(created.id);
        setStatusMsg('New Fit Profile saved to your Digital Passport!');
      }
      onRefresh();
    } catch (err) {
      setStatusMsg(`Error: ${err.message}`);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (measurements.length <= 1) return;
    await api.deleteMeasurement(id);
    onRefresh();
    const next = measurements.find((m) => m.id !== id);
    if (next) selectProfile(next);
  };

  const activeGuide = FIELDS.find((f) => f.key === activeField);

  return (
    <div className="grid lg:grid-cols-12 gap-6">
      <div className="lg:col-span-4 space-y-5">
        <div className="bg-white rounded-xl border border-[#E4E1D8] p-5 shadow-card">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-display text-lg font-bold text-[#121316] flex items-center gap-2">
              <Ruler className="w-4 h-4 text-[#6A1B2E]" /> Saved Fit Profiles
            </h3>
            <button
              onClick={startNew}
              className="inline-flex items-center gap-1 text-xs font-bold text-[#6A1B2E] hover:underline"
            >
              <Plus className="w-3.5 h-3.5" /> New Fit
            </button>
          </div>
          <div className="space-y-2">
            {measurements.map((m) => (
              <div
                key={m.id}
                onClick={() => selectProfile(m)}
                className={`p-3.5 rounded-lg border cursor-pointer transition flex items-center justify-between ${
                  selectedId === m.id
                    ? 'border-[#16181D] bg-[#F7F6F2]'
                    : 'border-[#E4E1D8] hover:border-[#9C7A3C]'
                }`}
              >
                <div>
                  <div className="text-sm font-bold text-[#121316]">{m.profile_name}</div>
                  <div className="text-xs font-semibold text-[#52565E] mt-0.5 tabular-nums">
                    Bust {m.chest}" • Waist {m.waist}" • Hip {m.hip}"
                  </div>
                </div>
                {measurements.length > 1 && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(m.id);
                    }}
                    className="p-1.5 text-[#52565E] hover:text-red-700 rounded-md"
                    title="Delete profile"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-[#E4E1D8] p-5 shadow-card">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-bold uppercase tracking-widest text-[#6A1B2E]">
              100% Manual Tape Guide
            </span>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#F7F6F2] border border-[#E4E1D8] text-[#52565E]">
              Inches
            </span>
          </div>
          <svg viewBox="0 0 180 230" className="w-full h-52 mx-auto">
            <path
              d="M78,22 Q90,14 102,22 L100,42 L130,52 L145,105 L132,108 L122,70 L118,125 L128,210 L108,210 L102,135 L78,135 L72,210 L52,210 L62,125 L58,70 L48,108 L35,105 L50,52 L80,42 Z"
              fill="#F1EFE9"
              stroke="#B6B2A8"
              strokeWidth="1.5"
            />
            <line x1="78" y1="40" x2="102" y2="40" stroke={activeField === 'neck' ? '#6A1B2E' : '#D5D1C8'} strokeWidth={activeField === 'neck' ? 3 : 1.5} />
            <line x1="50" y1="52" x2="130" y2="52" stroke={activeField === 'shoulder' ? '#6A1B2E' : '#D5D1C8'} strokeWidth={activeField === 'shoulder' ? 3 : 1.5} />
            <line x1="58" y1="74" x2="122" y2="74" stroke={activeField === 'chest' ? '#6A1B2E' : '#D5D1C8'} strokeWidth={activeField === 'chest' ? 3 : 1.5} />
            <line x1="60" y1="86" x2="120" y2="86" stroke={activeField === 'underbust' ? '#6A1B2E' : '#D5D1C8'} strokeWidth={activeField === 'underbust' ? 3 : 1.5} />
            <line x1="62" y1="104" x2="118" y2="104" stroke={activeField === 'waist' ? '#6A1B2E' : '#D5D1C8'} strokeWidth={activeField === 'waist' ? 3 : 1.5} />
            <line x1="56" y1="126" x2="124" y2="126" stroke={activeField === 'hip' ? '#6A1B2E' : '#D5D1C8'} strokeWidth={activeField === 'hip' ? 3 : 1.5} />
            <line x1="48" y1="54" x2="36" y2="104" stroke={activeField === 'sleeve_length' ? '#6A1B2E' : '#D5D1C8'} strokeWidth={activeField === 'sleeve_length' ? 3 : 1.5} />
          </svg>
          {activeGuide && (
            <div className="mt-2 p-3 rounded-lg bg-[#F7F6F2] border border-[#E4E1D8] text-xs font-semibold text-[#52565E] flex items-start gap-2">
              <Info className="w-4 h-4 text-[#9C7A3C] shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-[#121316]">{activeGuide.label}:</span>{' '}
                {activeGuide.guide}
              </div>
            </div>
          )}
        </div>
      </div>

      <form
        onSubmit={handleSave}
        className="lg:col-span-8 bg-white rounded-xl border border-[#E4E1D8] p-6 shadow-card space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E4E1D8] pb-4">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-[#9C7A3C]">
              Bespoke Dimension Card
            </span>
            <h3 className="font-display text-2xl font-bold text-[#121316] mt-0.5">
              Digital Fit Passport
            </h3>
            <p className="text-xs font-semibold text-[#52565E] mt-0.5">
              Enter manual tape dimensions once and reuse cleanly across any tailor.
            </p>
          </div>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#16181D] hover:bg-black text-white text-xs font-bold transition"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Saving...' : selectedId ? 'Update Passport' : 'Save New Fit'}
          </button>
        </div>

        {statusMsg && (
          <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-[#165B49] text-xs font-bold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" /> {statusMsg}
          </div>
        )}

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#52565E] mb-1.5">
              Fit Profile Name
            </label>
            <input
              type="text"
              value={form.profile_name}
              onChange={(e) => setForm({ ...form, profile_name: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E4E1D8] text-sm font-semibold outline-none focus:border-[#16181D]"
              required
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#52565E] mb-1.5">
              Fit Ease Preference
            </label>
            <select
              value={form.fit_preference}
              onChange={(e) => setForm({ ...form, fit_preference: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E4E1D8] text-sm font-semibold outline-none focus:border-[#16181D]"
            >
              <option>Snug (+0.5 in ease)</option>
              <option>Regular (+1.5 in ease)</option>
              <option>Relaxed (+2.5 in ease)</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
          {FIELDS.map((f) => (
            <div key={f.key}>
              <label className="block text-[11px] font-bold text-[#52565E] mb-1">
                {f.label} (in)
              </label>
              <input
                type="number"
                step="0.1"
                min="4"
                max="80"
                value={form[f.key]}
                onFocus={() => setActiveField(f.key)}
                onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                className={`w-full px-3 py-2 rounded-lg border text-sm font-bold tabular-nums outline-none transition ${
                  activeField === f.key
                    ? 'border-[#6A1B2E] ring-2 ring-[#6A1B2E]/15 bg-[#F7F6F2]'
                    : 'border-[#E4E1D8] bg-white'
                }`}
                required
              />
            </div>
          ))}
        </div>

        <div>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-[#52565E] mb-1.5">
            Custom Ease & Karigar Notes
          </label>
          <textarea
            rows={2}
            value={form.notes || ''}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            placeholder="E.g., Keep extra 1.5 inch side margin for future alteration; prefer soft cotton lining."
            className="w-full px-3.5 py-2.5 rounded-lg border border-[#E4E1D8] text-sm font-semibold outline-none focus:border-[#16181D]"
          />
        </div>
      </form>
    </div>
  );
}
