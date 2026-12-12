import React, { useState } from 'react';
import {
  Scissors,
  ShoppingBag,
  CheckCircle2,
  FileText,
  Camera,
  ShieldCheck,
  Clock,
  Sparkles,
  Ruler,
  Search,
} from 'lucide-react';
import AvatarRenderer from './AvatarRenderer';
import { api } from '../api';

export default function TailorFeed({
  user,
  orders,
  onOrderUpdated,
  onOpenTechPack,
  onOpenStageGate,
}) {
  const [tab, setTab] = useState('open');
  const [category, setCategory] = useState('All');
  const [query, setQuery] = useState('');
  const [expandedFitId, setExpandedFitId] = useState(null);
  const [acceptingId, setAcceptingId] = useState(null);

  const openOrders = orders.filter((o) => o.status === 'OPEN');
  const myOrders = orders.filter((o) => o.tailor_id === user.id);

  const handleAccept = async (orderId) => {
    setAcceptingId(orderId);
    try {
      await api.acceptOrder(orderId, user.id);
      await onOrderUpdated();
      setTab('mine');
    } catch (err) {
      alert(err.message);
    } finally {
      setAcceptingId(null);
    }
  };

  const baseList = tab === 'open' ? openOrders : myOrders;
  const categories = ['All', ...new Set(baseList.map((o) => o.garment_type))];
  const list = baseList.filter((o) => {
    const catOk = category === 'All' || o.garment_type === category;
    const q = query.trim().toLowerCase();
    const qOk =
      !q ||
      o.title.toLowerCase().includes(q) ||
      o.fabric_type.toLowerCase().includes(q) ||
      o.customer_name.toLowerCase().includes(q);
    return catOk && qOk;
  });

  return (
    <div className="space-y-6">
      {/* Executive Karigar Header */}
      <div className="bg-[#16181D] rounded-xl p-6 text-white shadow-card border border-[#2C303A]">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-[#D4AF6A]">
              <Scissors className="w-4 h-4" /> Verified Karigar Atelier
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold mt-1">
              {user.name} — {user.city}
            </h2>
            <p className="text-xs sm:text-sm font-semibold text-stone-300 mt-1 max-w-2xl leading-relaxed">
              Procure exact fabric & notions listed on each bespoke spec, cut using your 1-Page Karigar Tech-Pack, and clear 3 AI Vision gates to release escrow.
            </p>
          </div>
          <div className="flex gap-3">
            <div className="bg-white/5 rounded-lg px-5 py-3 text-center border border-white/10">
              <div className="text-[10px] font-bold uppercase tracking-wider text-stone-300">
                Open Feed
              </div>
              <div className="font-display text-2xl font-bold tabular-nums mt-0.5">
                {openOrders.length}
              </div>
            </div>
            <div className="bg-white/5 rounded-lg px-5 py-3 text-center border border-white/10">
              <div className="text-[10px] font-bold uppercase tracking-wider text-stone-300">
                My Workbench
              </div>
              <div className="font-display text-2xl font-bold tabular-nums mt-0.5">
                {myOrders.length}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Controls Strip: Feed Switch + Search + Category Filter */}
      <div className="bg-white rounded-xl border border-[#E4E1D8] p-2.5 shadow-card flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex gap-1 bg-[#F7F6F2] p-1 rounded-lg border border-[#E4E1D8]">
          <button
            onClick={() => {
              setTab('open');
              setCategory('All');
            }}
            className={`px-4 py-1.5 rounded-md text-xs font-bold transition ${
              tab === 'open'
                ? 'bg-[#16181D] text-white'
                : 'text-[#52565E] hover:text-[#121316]'
            }`}
          >
            Live Design Feed ({openOrders.length})
          </button>
          <button
            onClick={() => {
              setTab('mine');
              setCategory('All');
            }}
            className={`px-4 py-1.5 rounded-md text-xs font-bold transition ${
              tab === 'mine'
                ? 'bg-[#165B49] text-white'
                : 'text-[#52565E] hover:text-[#121316]'
            }`}
          >
            My Workbench ({myOrders.length})
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex gap-1">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`px-2.5 py-1 rounded-md text-xs font-bold border transition ${
                  category === cat
                    ? 'bg-[#6A1B2E] text-white border-[#6A1B2E]'
                    : 'bg-[#F7F6F2] text-[#52565E] border-[#E4E1D8] hover:text-[#121316]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#52565E] absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search fabric or order..."
              className="pl-8 pr-3 py-1.5 rounded-lg border border-[#E4E1D8] bg-[#F7F6F2] text-xs font-semibold outline-none focus:border-[#16181D] w-44"
            />
          </div>
        </div>
      </div>

      {list.length === 0 && (
        <div className="bg-white rounded-xl border border-[#E4E1D8] p-10 text-center text-[#52565E] text-sm font-semibold">
          {tab === 'open'
            ? 'No matching open requests right now.'
            : 'No orders in your workbench yet. Accept one from the Live Design Feed.'}
        </div>
      )}

      <div className="space-y-4">
        {list.map((o) => {
          const fitOpen = expandedFitId === o.id;
          return (
            <div
              key={o.id}
              className="bg-white rounded-xl border border-[#E4E1D8] p-5 shadow-card grid lg:grid-cols-12 gap-5"
            >
              {/* Avatar Preview */}
              <div className="lg:col-span-2 flex flex-col items-center justify-center bg-[#F7F6F2] rounded-lg border border-[#E4E1D8] p-3">
                <AvatarRenderer
                  skinTone={o.customer_avatar?.skin_tone}
                  hairStyle={o.customer_avatar?.hair_style}
                  avatarConfig={o.customer_avatar?.avatar_config}
                  garmentType={o.garment_type}
                  fabricColor={o.fabric_color_hex}
                  neckline={o.avatar_preview?.neckline}
                  size="sm"
                />
                <span className="text-[11px] font-bold text-[#52565E] mt-1">
                  {o.customer_avatar?.body_type || 'Hourglass'}
                </span>
              </div>

              {/* Specs & Shopping Manifest */}
              <div className="lg:col-span-6 space-y-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded bg-[#F7F6F2] border border-[#E4E1D8] text-[#121316]">
                    {o.garment_type}
                  </span>
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded bg-amber-50 border border-amber-200 text-amber-900">
                    {o.status.replace('_', ' ')}
                  </span>
                  {o.is_repeat_pair && (
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-[#165B49]">
                      <Sparkles className="w-3 h-3" /> Repeat Customer • 0% Commission
                    </span>
                  )}
                </div>

                <h3 className="font-display text-xl font-bold text-[#121316]">{o.title}</h3>
                <p className="text-xs font-semibold text-[#52565E] leading-relaxed">
                  {o.design_prompt}
                </p>

                <div className="text-xs font-semibold text-[#52565E] flex flex-wrap items-center gap-3 pt-0.5">
                  <span>
                    Customer: <strong className="text-[#121316]">{o.customer_name}</strong> ({o.customer_city})
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" /> Due {o.deadline_date}
                  </span>
                  {o.measurement && (
                    <button
                      type="button"
                      onClick={() => setExpandedFitId(fitOpen ? null : o.id)}
                      className="inline-flex items-center gap-1 text-[#6A1B2E] font-bold hover:underline"
                    >
                      <Ruler className="w-3.5 h-3.5" />
                      {fitOpen ? 'Hide Fit Specs' : 'Inspect Fit Passport'}
                    </button>
                  )}
                </div>

                {fitOpen && o.measurement && (
                  <div className="p-3 rounded-lg bg-white border border-[#E4E1D8] grid grid-cols-3 sm:grid-cols-5 gap-2 text-[11px] tabular-nums">
                    <div><span className="text-[#52565E]">Neck:</span> <strong>{o.measurement.neck}"</strong></div>
                    <div><span className="text-[#52565E]">Shoulder:</span> <strong>{o.measurement.shoulder}"</strong></div>
                    <div><span className="text-[#52565E]">Chest:</span> <strong>{o.measurement.chest}"</strong></div>
                    <div><span className="text-[#52565E]">Waist:</span> <strong>{o.measurement.waist}"</strong></div>
                    <div><span className="text-[#52565E]">Hip:</span> <strong>{o.measurement.hip}"</strong></div>
                    <div><span className="text-[#52565E]">Armhole:</span> <strong>{o.measurement.armhole}"</strong></div>
                    <div><span className="text-[#52565E]">Sleeve:</span> <strong>{o.measurement.sleeve_length}"</strong></div>
                    <div><span className="text-[#52565E]">Top L:</span> <strong>{o.measurement.top_length}"</strong></div>
                    <div className="col-span-2 text-[#6A1B2E] font-bold">{o.measurement.fit_preference}</div>
                  </div>
                )}

                {/* Procurement Manifest */}
                <div className="p-3.5 rounded-lg bg-[#F7F6F2] border border-[#E4E1D8]">
                  <div className="text-[10px] font-bold uppercase tracking-widest text-[#52565E] flex items-center gap-1.5 mb-2">
                    <ShoppingBag className="w-3.5 h-3.5 text-[#6A1B2E]" /> Material & Trim Shopping Manifest
                  </div>
                  <div className="flex items-center gap-2 text-xs font-bold text-[#121316] mb-2">
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-stone-300 inline-block"
                      style={{ backgroundColor: o.fabric_color_hex }}
                    />
                    <span>{o.fabric_type}</span>
                    <span className="text-[#B6B2A8]">•</span>
                    <span className="text-[#6A1B2E] tabular-nums">
                      Est. {o.tech_pack?.yardage?.width_44_meters || 2.0}m (44" width)
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {(o.required_trims || []).map((t) => (
                      <span
                        key={t}
                        className="text-[11px] font-semibold px-2.5 py-0.5 rounded bg-white border border-[#E4E1D8] text-[#52565E]"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Payout Ledger & Actions */}
              <div className="lg:col-span-4 flex flex-col justify-between bg-[#F7F6F2] rounded-lg border border-[#E4E1D8] p-4">
                <div className="space-y-1.5 text-xs font-semibold">
                  <div className="text-[10px] font-bold uppercase tracking-widest text-[#52565E] mb-1">
                    Fixed Payout Ledger
                  </div>
                  <div className="flex justify-between text-[#52565E]">
                    <span>Material Allowance</span>
                    <span className="font-bold text-[#121316] tabular-nums">
                      ₹{o.material_budget}
                    </span>
                  </div>
                  <div className="flex justify-between text-[#52565E]">
                    <span>Stitching Fee</span>
                    <span className="font-bold text-[#121316] tabular-nums">
                      ₹{o.stitching_fee}
                    </span>
                  </div>
                  <div className="flex justify-between text-[#52565E]">
                    <span>Platform Fee ({o.platform_commission_pct}%)</span>
                    <span
                      className={`font-bold tabular-nums ${
                        o.platform_commission_pct === 0 ? 'text-[#165B49]' : 'text-red-700'
                      }`}
                    >
                      -₹{o.commission_amount}
                    </span>
                  </div>
                  <div className="border-t border-[#E4E1D8] pt-2 mt-1 flex justify-between items-baseline">
                    <span className="font-bold text-[#121316]">Your Net Payout</span>
                    <span className="font-display text-2xl font-bold text-[#165B49] tabular-nums">
                      ₹{o.tailor_net_payout}
                    </span>
                  </div>
                  {o.is_repeat_pair && (
                    <div className="text-[11px] text-[#165B49] flex items-center gap-1 pt-0.5 font-bold">
                      <ShieldCheck className="w-3.5 h-3.5 shrink-0" /> Repeat Moat saved ₹
                      {Math.round(o.stitching_fee * 0.12)}
                    </div>
                  )}
                </div>

                <div className="mt-4 space-y-2">
                  {o.status === 'OPEN' ? (
                    <button
                      onClick={() => handleAccept(o.id)}
                      disabled={acceptingId === o.id}
                      className="w-full py-2.5 rounded-lg bg-[#16181D] hover:bg-black text-white text-xs font-bold transition flex items-center justify-center gap-2"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      {acceptingId === o.id ? 'Accepting...' : 'Accept Order & Open Tech-Pack'}
                    </button>
                  ) : (
                    <>
                      <button
                        onClick={() => onOpenTechPack(o)}
                        className="w-full py-2 rounded-lg bg-white border border-[#E4E1D8] hover:bg-[#F1EFE9] text-[#121316] text-xs font-bold flex items-center justify-center gap-1.5 transition"
                      >
                        <FileText className="w-4 h-4 text-[#6A1B2E]" /> Open Karigar Tech-Pack
                      </button>
                      <button
                        onClick={() => onOpenStageGate(o)}
                        className="w-full py-2.5 rounded-lg bg-[#165B49] hover:bg-[#104739] text-white text-xs font-bold flex items-center justify-center gap-1.5 transition"
                      >
                        <Camera className="w-4 h-4" /> AI Stage-Gate Checker (
                        {(o.stage_gates || []).length}/3)
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
