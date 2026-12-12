import React, { useState } from 'react';
import { X, Printer, Languages, Ruler } from 'lucide-react';

export default function KarigarTechPackModal({ order, onClose }) {
  const [lang, setLang] = useState('en');
  const tp = order?.tech_pack || {};
  const specs = tp.pattern_specs || {};
  const yardage = tp.yardage || {};
  const labels = (tp.i18n_labels && tp.i18n_labels[lang]) || {
    title: 'Digital Karigar Tech-Pack & Cutting Pattern',
    front_panel: 'Front Bodice / Panel',
    back_panel: 'Back Panel',
    sleeve_panel: 'Sleeve Cap & Drop',
    neck_depth: 'Neckline Depth',
    chest_cut: 'Chest Cut (w/ Ease)',
    waist_cut: 'Waist Cut (w/ Darts)',
    shoulder_span: 'Shoulder Span',
    seam_allowance: 'Seam Allowance',
    fabric_44: '44" Width Requirement',
    fabric_60: '60" Width Requirement',
    trims_title: 'Mandatory Trims & Notions Checklist',
    cutting_notes: 'Master Cutting Instructions',
    dart_note: 'Mark 1.0" bust/waist darts cleanly before cutting.',
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#121316]/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-xl shadow-modal max-w-5xl w-full my-6 overflow-hidden border border-[#E4E1D8]">
        <div className="bg-[#16181D] text-white px-6 py-4 flex flex-wrap items-center justify-between gap-3 border-b border-[#2C303A]">
          <div className="flex items-center gap-3">
            <img
              src="/logo-mark.png"
              alt="தறி Studio"
              className="w-9 h-9 rounded-full object-contain bg-[#FAF7F2] shrink-0"
            />
            <span className="font-display text-lg font-bold">
              தறி Studio • 1-Page Digital Karigar Tech-Pack
            </span>
          </div>
          <div className="flex items-center gap-2">
            <div className="inline-flex items-center bg-white/10 rounded-lg p-1 text-xs">
              <Languages className="w-3.5 h-3.5 mx-1.5 text-[#D4AF6A]" />
              {[
                { id: 'en', name: 'English' },
                { id: 'ta', name: 'தமிழ்' },
                { id: 'hi', name: 'हिन्दी' },
              ].map((l) => (
                <button
                  key={l.id}
                  onClick={() => setLang(l.id)}
                  className={`px-2.5 py-1 rounded font-bold transition ${
                    lang === l.id
                      ? 'bg-[#D4AF6A] text-[#121316]'
                      : 'text-stone-300 hover:text-white'
                  }`}
                >
                  {l.name}
                </button>
              ))}
            </div>
            <button
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#165B49] hover:bg-[#104739] text-xs font-bold transition"
            >
              <Printer className="w-4 h-4" /> Print / PDF
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div id="karigar-tech-pack-printable" className="p-6 space-y-5 bg-white">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E4E1D8] pb-4">
            <div className="flex items-center gap-3.5">
              <img
                src="/logo-mark.png"
                alt="தறி Studio"
                className="w-12 h-12 rounded-full object-contain border border-[#E4E1D8] shrink-0"
              />
              <div>
                <div className="text-[11px] font-bold uppercase tracking-widest text-[#6A1B2E]">
                  தறி Studio • Order #{order.id}
                </div>
                <h2 className="font-display text-2xl font-bold text-[#121316] mt-0.5">
                  {labels.title}
                </h2>
                <p className="text-xs sm:text-sm font-semibold text-[#52565E] mt-0.5">
                  {order.title} • <strong className="text-[#121316]">{order.garment_type}</strong> •{' '}
                  {order.fabric_type}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 bg-[#F7F6F2] px-4 py-2.5 rounded-lg border border-[#E4E1D8]">
              <span
                className="w-6 h-6 rounded-full border border-stone-300"
                style={{ backgroundColor: order.fabric_color_hex }}
              />
              <div className="text-xs">
                <div className="font-bold text-[#121316]">Customer: {order.customer_name}</div>
                <div className="font-semibold text-[#52565E] tabular-nums">
                  Ease: +{tp.ease_inches ?? 1.5}" • {order.measurement?.fit_preference}
                </div>
              </div>
            </div>
          </div>

          <div className="grid lg:grid-cols-12 gap-5">
            <div className="lg:col-span-8 bg-[#F7F6F2] rounded-xl border border-[#E4E1D8] p-4">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#52565E] mb-2 flex items-center gap-1.5">
                <Ruler className="w-3.5 h-3.5 text-[#6A1B2E]" /> Parametric 2D Flat-Lay Pattern (Quarter-Fold +{' '}
                {tp.seam_allowance_inches ?? 0.75}" Seam)
              </div>
              <svg
                viewBox="0 0 660 270"
                className="w-full h-64 bg-white rounded-lg border border-[#E4E1D8]"
              >
                <defs>
                  <pattern id="grid20" width="20" height="20" patternUnits="userSpaceOnUse">
                    <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#F1EFE9" strokeWidth="1" />
                  </pattern>
                </defs>
                <rect width="660" height="270" fill="url(#grid20)" />

                <g transform="translate(30, 24)">
                  <text x="75" y="12" textAnchor="middle" fontSize="11" fontWeight="700" fill="#6A1B2E">
                    {labels.front_panel}
                  </text>
                  <path
                    d="M 20,25 L 55,25 Q 75,68 95,25 L 130,25 Q 115,65 142,88 L 132,205 L 18,205 L 8,88 Q 35,65 20,25 Z"
                    fill={order.fabric_color_hex}
                    fillOpacity="0.14"
                    stroke="#6A1B2E"
                    strokeWidth="2"
                  />
                  <path
                    d="M 26,31 L 58,31 Q 75,62 92,31 L 124,31 Q 110,67 135,90 L 126,198 L 24,198 L 15,90 Q 40,67 26,31 Z"
                    fill="none"
                    stroke="#9C7A3C"
                    strokeWidth="1.2"
                    strokeDasharray="4 3"
                  />
                  <path d="M 48,205 L 55,148 L 62,205" fill="none" stroke="#165B49" strokeWidth="1.5" />
                  <path d="M 88,205 L 95,148 L 102,205" fill="none" stroke="#165B49" strokeWidth="1.5" />
                  <text x="75" y="92" textAnchor="middle" fontSize="10" fontWeight="700" fill="#121316">
                    Chest Q: {specs.front_chest_quarter_in || 9.9}"
                  </text>
                  <text x="75" y="130" textAnchor="middle" fontSize="10" fontWeight="700" fill="#165B49">
                    Neck Depth: {specs.front_neck_depth_in || 6.2}"
                  </text>
                  <text x="75" y="224" textAnchor="middle" fontSize="10" fontWeight="700" fill="#121316">
                    Waist Q: {specs.front_waist_quarter_in || 8.9}" | L: {specs.top_length_in || 15}"
                  </text>
                </g>

                <g transform="translate(245, 24)">
                  <text x="75" y="12" textAnchor="middle" fontSize="11" fontWeight="700" fill="#6A1B2E">
                    {labels.back_panel}
                  </text>
                  <path
                    d="M 20,25 L 52,25 Q 75,92 98,25 L 130,25 Q 115,65 142,88 L 132,205 L 18,205 L 8,88 Q 35,65 20,25 Z"
                    fill="#165B49"
                    fillOpacity="0.10"
                    stroke="#165B49"
                    strokeWidth="2"
                  />
                  <text x="75" y="112" textAnchor="middle" fontSize="10" fontWeight="700" fill="#121316">
                    Back Neck: {specs.back_neck_depth_in || 8.5}"
                  </text>
                  <text x="75" y="152" textAnchor="middle" fontSize="10" fontWeight="700" fill="#6A1B2E">
                    Shoulder: {specs.shoulder_span_in || 14.5}"
                  </text>
                  <text x="75" y="224" textAnchor="middle" fontSize="10" fontWeight="700" fill="#121316">
                    Armhole Curve: {specs.armhole_curve_in || 8.0}"
                  </text>
                </g>

                <g transform="translate(460, 34)">
                  <text x="80" y="12" textAnchor="middle" fontSize="11" fontWeight="700" fill="#6A1B2E">
                    {labels.sleeve_panel}
                  </text>
                  <path
                    d="M 15,85 Q 80,10 145,85 L 130,190 L 30,190 Z"
                    fill="#9C7A3C"
                    fillOpacity="0.16"
                    stroke="#9C7A3C"
                    strokeWidth="2"
                  />
                  <line x1="80" y1="36" x2="80" y2="85" stroke="#6A1B2E" strokeDasharray="3 2" />
                  <text x="80" y="116" textAnchor="middle" fontSize="10" fontWeight="700" fill="#121316">
                    Cap Height: {specs.sleeve_cap_height_in || 3.8}"
                  </text>
                  <text x="80" y="145" textAnchor="middle" fontSize="10" fontWeight="700" fill="#121316">
                    Length: {specs.sleeve_length_in || 11.0}"
                  </text>
                  <text x="80" y="210" textAnchor="middle" fontSize="10" fontWeight="700" fill="#121316">
                    Seam Margin: +{tp.seam_allowance_inches ?? 0.75}"
                  </text>
                </g>
              </svg>
            </div>

            <div className="lg:col-span-4 space-y-4">
              <div className="p-4 rounded-lg bg-emerald-50 border border-emerald-200">
                <div className="text-[10px] font-bold uppercase tracking-widest text-[#165B49] mb-2">
                  Fabric Meter Calculator
                </div>
                <div className="space-y-2 text-xs font-semibold">
                  <div className="flex justify-between items-baseline">
                    <span className="text-emerald-950">{labels.fabric_44}</span>
                    <span className="font-display text-xl font-bold text-[#165B49] tabular-nums">
                      {yardage.width_44_meters || 2.1} m
                    </span>
                  </div>
                  <div className="flex justify-between items-baseline">
                    <span className="text-emerald-950">{labels.fabric_60}</span>
                    <span className="font-display text-xl font-bold text-[#165B49] tabular-nums">
                      {yardage.width_60_meters || 1.65} m
                    </span>
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-lg bg-[#F7F6F2] border border-[#E4E1D8]">
                <div className="text-[10px] font-bold uppercase tracking-widest text-[#52565E] mb-2">
                  {labels.trims_title}
                </div>
                <ul className="space-y-1.5 text-xs font-semibold text-[#121316]">
                  {(tp.trims_checklist || order.required_trims || []).map((t) => (
                    <li key={t} className="flex items-center gap-2">
                      <span className="w-3.5 h-3.5 rounded border border-[#B6B2A8] bg-white inline-block shrink-0" />
                      <span>{t}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="p-4 rounded-lg bg-amber-50 border border-amber-200 text-xs font-semibold text-amber-950">
                <div className="font-bold mb-1">{labels.cutting_notes}</div>
                <p>{labels.dart_note}</p>
                {order.measurement?.notes && (
                  <p className="mt-1.5 font-bold">Customer Note: {order.measurement.notes}</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
