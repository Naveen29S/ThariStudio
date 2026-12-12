import React, { useState } from 'react';
import { X, Sparkles, ShieldCheck, Ticket } from 'lucide-react';
import AvatarRenderer from './AvatarRenderer';
import { api } from '../api';

const GARMENT_TYPES = ['Blouse', 'Kurti', 'Gown', 'Lehenga', 'Suit', 'Shirt'];
const FABRICS = [
  'Pure Kanchipuram Silk',
  'Banarasi Silk Brocade',
  'Handblock Mulmul Cotton',
  'Pure Viscose Georgette',
  'Belgian Linen',
  'Silk Velvet',
];
const ALL_TRIMS = [
  'Pure Cotton Lining',
  'Concealed Side Zip',
  'Gold Zari Piping',
  'Padded Cups',
  'Handcrafted Tassels',
  'Mother-of-Pearl Buttons',
  'Can-Can Net Layer',
];
const SWATCHES = [
  { name: 'Emerald', hex: '#165B49' },
  { name: 'Oxblood', hex: '#6A1B2E' },
  { name: 'Indigo', hex: '#1E3A6D' },
  { name: 'Crimson', hex: '#9E1B32' },
  { name: 'Brass Gold', hex: '#9C7A3C' },
  { name: 'Obsidian', hex: '#1E2128' },
];

export default function CreateRequestModal({
  user,
  avatarProfile,
  measurements,
  initialLook,
  onClose,
  onCreated,
}) {
  const [title, setTitle] = useState(`${initialLook?.garment || 'Blouse'} Custom Stitch`);
  const [garmentType, setGarmentType] = useState(initialLook?.garment || 'Blouse');
  const [fabricType, setFabricType] = useState(FABRICS[0]);
  const [fabricColor, setFabricColor] = useState(initialLook?.color || '#165B49');
  const [neckline, setNeckline] = useState(initialLook?.neckline || 'Boat Neck');
  const [designPrompt, setDesignPrompt] = useState(
    'Tailored silhouette with neat piping and concealed finishing.'
  );
  const [trims, setTrims] = useState([
    'Pure Cotton Lining',
    'Concealed Side Zip',
    'Gold Zari Piping',
  ]);
  const [measurementId, setMeasurementId] = useState(measurements[0]?.id || '');
  const [materialBudget, setMaterialBudget] = useState(1600);
  const [stitchingFee, setStitchingFee] = useState(1400);
  const [deadline, setDeadline] = useState('2026-12-29');
  const [useCoupon, setUseCoupon] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const toggleTrim = (t) => {
    setTrims((prev) => (prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]));
  };

  const finalStitch =
    useCoupon && user.loyalty_credits >= 150
      ? Math.max(300, Number(stitchingFee) - 150)
      : Number(stitchingFee);
  const totalBudget = Number(materialBudget) + finalStitch;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const created = await api.createOrder({
        customer_id: user.id,
        title,
        garment_type: garmentType,
        design_prompt: designPrompt,
        avatar_preview: {
          garment: garmentType,
          color: fabricColor,
          neckline,
        },
        fabric_type: fabricType,
        fabric_color_hex: fabricColor,
        required_trims: trims,
        measurement_id: Number(measurementId),
        material_budget: Number(materialBudget),
        stitching_fee: Number(stitchingFee),
        deadline_date: deadline,
        apply_coupon: useCoupon ? 'REPEAT150' : null,
      });
      onCreated(created);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#121316]/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-xl shadow-modal max-w-4xl w-full my-6 overflow-hidden border border-[#E4E1D8]">
        <div className="bg-[#16181D] text-white px-6 py-4 flex items-center justify-between border-b border-[#2C303A]">
          <div className="flex items-center gap-2.5">
            <Sparkles className="w-5 h-5 text-[#D4AF6A]" />
            <div>
              <h3 className="font-display text-xl font-bold">Post Custom Stitch Request</h3>
              <p className="text-[11px] font-semibold text-stone-300">
                Tailor sources fabric & notions • Protected by 3-Gate AI Escrow
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 grid md:grid-cols-12 gap-6">
          <div className="md:col-span-4 bg-[#F7F6F2] rounded-xl border border-[#E4E1D8] p-4 flex flex-col items-center justify-between">
            <div className="text-[10px] font-bold uppercase tracking-widest text-[#6A1B2E] mb-2">
              Saved Avatar Lookbook
            </div>
            <AvatarRenderer
              skinTone={avatarProfile?.skin_tone}
              hairStyle={avatarProfile?.hair_style}
              avatarConfig={avatarProfile?.avatar_config}
              garmentType={garmentType}
              fabricColor={fabricColor}
              neckline={neckline}
              size="md"
            />
            <div className="mt-4 w-full text-xs font-semibold space-y-2 text-[#52565E] bg-white p-3.5 rounded-lg border border-[#E4E1D8]">
              <div className="flex justify-between">
                <span>Material Allowance</span>
                <span className="font-bold text-[#121316] tabular-nums">₹{materialBudget}</span>
              </div>
              <div className="flex justify-between">
                <span>Fixed Stitching Fee</span>
                <span className="font-bold text-[#121316] tabular-nums">₹{finalStitch}</span>
              </div>
              <div className="border-t border-[#E4E1D8] pt-2 flex justify-between items-baseline">
                <span className="font-bold text-[#121316]">Total Escrow</span>
                <span className="font-display text-xl font-bold text-[#6A1B2E] tabular-nums">
                  ₹{totalBudget}
                </span>
              </div>
              <div className="text-[11px] text-[#165B49] flex items-center gap-1.5 pt-1 font-bold">
                <ShieldCheck className="w-3.5 h-3.5 shrink-0" /> Verified before scissor cut
              </div>
            </div>
          </div>

          <div className="md:col-span-8 space-y-4">
            {error && (
              <div className="p-3 rounded-lg bg-red-50 text-red-800 text-xs font-bold border border-red-200">
                {error}
              </div>
            )}

            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#52565E] mb-1">
                  Request Title
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-lg border border-[#E4E1D8] text-sm font-semibold outline-none focus:border-[#16181D]"
                  required
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#52565E] mb-1">
                  Outfit Category
                </label>
                <select
                  value={garmentType}
                  onChange={(e) => setGarmentType(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-lg border border-[#E4E1D8] text-sm font-semibold outline-none focus:border-[#16181D]"
                >
                  {GARMENT_TYPES.map((g) => (
                    <option key={g}>{g}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#52565E] mb-1">
                  Tailor-Sourced Fabric
                </label>
                <select
                  value={fabricType}
                  onChange={(e) => setFabricType(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-lg border border-[#E4E1D8] text-sm font-semibold outline-none focus:border-[#16181D]"
                >
                  {FABRICS.map((f) => (
                    <option key={f}>{f}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#52565E] mb-1">
                  Digital Fit Passport
                </label>
                <select
                  value={measurementId}
                  onChange={(e) => setMeasurementId(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-lg border border-[#E4E1D8] text-sm font-semibold outline-none focus:border-[#16181D]"
                  required
                >
                  {measurements.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.profile_name} (Chest {m.chest}", Waist {m.waist}")
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#52565E] mb-1.5">
                  Target Fabric Swatch (CV Verified)
                </label>
                <div className="flex items-center gap-2">
                  {SWATCHES.map((s) => (
                    <button
                      type="button"
                      key={s.hex}
                      title={s.name}
                      onClick={() => setFabricColor(s.hex)}
                      className={`w-7 h-7 rounded-full border-2 transition ${
                        fabricColor === s.hex
                          ? 'border-[#121316] scale-110 ring-2 ring-[#9C7A3C]/40'
                          : 'border-white shadow-sm'
                      }`}
                      style={{ backgroundColor: s.hex }}
                    />
                  ))}
                  <input
                    type="color"
                    value={fabricColor}
                    onChange={(e) => setFabricColor(e.target.value)}
                    className="w-8 h-7 rounded cursor-pointer border border-[#E4E1D8]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#52565E] mb-1">
                  Neckline Style
                </label>
                <select
                  value={neckline}
                  onChange={(e) => setNeckline(e.target.value)}
                  className="px-3.5 py-2 rounded-lg border border-[#E4E1D8] text-sm font-semibold outline-none focus:border-[#16181D]"
                >
                  <option>Boat Neck</option>
                  <option>Sweetheart</option>
                  <option>Mandarin Collar</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#52565E] mb-1.5">
                Required Trims & Notions (Tailor Procures)
              </label>
              <div className="flex flex-wrap gap-1.5">
                {ALL_TRIMS.map((t) => (
                  <button
                    type="button"
                    key={t}
                    onClick={() => toggleTrim(t)}
                    className={`px-3 py-1 rounded-md text-xs font-bold border transition ${
                      trims.includes(t)
                        ? 'bg-[#16181D] text-white border-[#16181D]'
                        : 'bg-[#F7F6F2] text-[#52565E] border-[#E4E1D8] hover:text-[#121316]'
                    }`}
                  >
                    {trims.includes(t) ? '✓ ' : '+ '}
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#52565E] mb-1">
                Design Notes
              </label>
              <textarea
                rows={2}
                value={designPrompt}
                onChange={(e) => setDesignPrompt(e.target.value)}
                className="w-full px-3.5 py-2 rounded-lg border border-[#E4E1D8] text-sm font-semibold outline-none focus:border-[#16181D]"
              />
            </div>

            <div className="grid sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#52565E] mb-1">
                  Material Budget (₹)
                </label>
                <input
                  type="number"
                  min="300"
                  value={materialBudget}
                  onChange={(e) => setMaterialBudget(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-lg border border-[#E4E1D8] text-sm font-bold tabular-nums"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#52565E] mb-1">
                  Stitching Fee (₹)
                </label>
                <input
                  type="number"
                  min="300"
                  value={stitchingFee}
                  onChange={(e) => setStitchingFee(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-lg border border-[#E4E1D8] text-sm font-bold tabular-nums"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#52565E] mb-1">
                  Delivery Deadline
                </label>
                <input
                  type="date"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-lg border border-[#E4E1D8] text-sm font-semibold"
                />
              </div>
            </div>

            {user.loyalty_credits >= 150 && (
              <label className="flex items-center justify-between p-3 rounded-lg bg-amber-50 border border-amber-200 cursor-pointer">
                <span className="flex items-center gap-2 text-xs font-bold text-amber-950">
                  <Ticket className="w-4 h-4 text-[#9C7A3C]" />
                  Apply Repeat Loyalty Coupon{' '}
                  <code className="bg-white px-2 py-0.5 rounded border border-amber-200">
                    REPEAT150
                  </code>{' '}
                  (-₹150 off stitching)
                </span>
                <input
                  type="checkbox"
                  checked={useCoupon}
                  onChange={(e) => setUseCoupon(e.target.checked)}
                  className="w-4 h-4 accent-[#6A1B2E]"
                />
              </label>
            )}

            <div className="flex justify-end gap-3 pt-2 border-t border-[#E4E1D8]">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-lg border border-[#E4E1D8] text-xs font-bold text-[#52565E] hover:bg-[#F7F6F2]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-2.5 rounded-lg bg-[#6A1B2E] hover:bg-[#541423] text-white text-xs font-bold transition"
              >
                {submitting ? 'Publishing...' : 'Publish to Verified Tailors'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
