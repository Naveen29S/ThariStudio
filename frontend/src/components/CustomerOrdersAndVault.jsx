import React from 'react';
import {
  ShieldCheck,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Ticket,
  Award,
  FileText,
  Plus,
} from 'lucide-react';
import AvatarRenderer from './AvatarRenderer';

const STATUS_STEPS = ['OPEN', 'ACCEPTED', 'FABRIC_VERIFIED', 'CUTTING_VERIFIED', 'COMPLETED'];

const STATUS_BADGE = {
  OPEN: 'bg-amber-50 text-amber-900 border-amber-200',
  ACCEPTED: 'bg-slate-100 text-slate-900 border-slate-300',
  FABRIC_VERIFIED: 'bg-sky-50 text-sky-900 border-sky-200',
  CUTTING_VERIFIED: 'bg-indigo-50 text-indigo-900 border-indigo-200',
  COMPLETED: 'bg-emerald-50 text-[#165B49] border-emerald-200',
};

const GATE_LABEL = {
  RAW_FABRIC: 'Gate 1: Raw Fabric & Trims',
  PRE_CUT_CHALK: 'Gate 2: Pre-Cut Chalk Pattern',
  FINAL_STITCHED: 'Gate 3: Final Stitched Outfit',
};

export default function CustomerOrdersAndVault({
  orders,
  loyalty,
  onOpenTechPack,
  onOpenCreate,
}) {
  return (
    <div className="space-y-6">
      {/* Executive Obsidian Loyalty Vault */}
      <div className="bg-[#16181D] rounded-xl p-6 text-white shadow-card border border-[#2C303A]">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-[#D4AF6A]">
              <ShieldCheck className="w-4 h-4" /> Anti-Leakage Loyalty Vault & Escrow
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold mt-1">
              0% Repeat Commission & AI Cut Protection
            </h2>
            <p className="text-xs sm:text-sm font-semibold text-stone-300 mt-1 max-w-2xl leading-relaxed">
              Re-booking verified artisans inside தறி Studio unlocks 0% commission for your tailor, automatic ₹150 loyalty credits, and OpenCV stage-gate verification before every cut.
            </p>
          </div>
          <button
            onClick={onOpenCreate}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#D4AF6A] hover:bg-[#e1be7b] text-[#121316] font-bold text-xs transition"
          >
            <Plus className="w-4 h-4" /> New Stitch Request
          </button>
        </div>

        <div className="grid sm:grid-cols-4 gap-3 mt-5">
          <div className="bg-white/5 rounded-lg p-4 border border-white/10">
            <div className="text-[10px] font-bold uppercase tracking-wider text-stone-300 flex items-center gap-1.5">
              <Award className="w-3.5 h-3.5 text-[#D4AF6A]" /> Loyalty Credits
            </div>
            <div className="font-display text-2xl font-bold mt-1 tabular-nums">
              ₹{loyalty?.loyalty_credits ?? 0}
            </div>
          </div>
          <div className="bg-white/5 rounded-lg p-4 border border-white/10">
            <div className="text-[10px] font-bold uppercase tracking-wider text-stone-300 flex items-center gap-1.5">
              <Ticket className="w-3.5 h-3.5 text-[#D4AF6A]" /> Active Coupon
            </div>
            <div className="font-display text-xl font-bold mt-1">
              {loyalty?.active_coupon || 'Earn ₹150 next'}
            </div>
          </div>
          <div className="bg-white/5 rounded-lg p-4 border border-white/10">
            <div className="text-[10px] font-bold uppercase tracking-wider text-stone-300">
              0%-Fee Tailors
            </div>
            <div className="font-display text-2xl font-bold mt-1 tabular-nums">
              {(loyalty?.matched_repeat_tailors || []).length}
            </div>
          </div>
          <div className="bg-white/5 rounded-lg p-4 border border-white/10">
            <div className="text-[10px] font-bold uppercase tracking-wider text-stone-300">
              Completed Orders
            </div>
            <div className="font-display text-2xl font-bold mt-1 tabular-nums">
              {loyalty?.completed_orders ?? 0}
            </div>
          </div>
        </div>

        {(loyalty?.matched_repeat_tailors || []).length > 0 && (
          <div className="mt-4 pt-3.5 border-t border-white/10 flex flex-wrap items-center gap-2 text-xs">
            <span className="text-stone-300 font-bold">Unlocked 0%-Commission Artisans:</span>
            {loyalty.matched_repeat_tailors.map((t) => (
              <span
                key={t.id}
                className="px-3 py-1 rounded-md bg-white/10 border border-white/15 font-bold text-white"
              >
                {t.name} ({t.city}) ★ {t.rating} • 0% Fee
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Orders List */}
      <div className="space-y-4">
        <h3 className="font-display text-2xl font-bold text-[#121316]">
          Bespoke Orders & Live AI Gates ({orders.length})
        </h3>

        {orders.map((o) => {
          const stepIdx = Math.max(0, STATUS_STEPS.indexOf(o.status));
          return (
            <div
              key={o.id}
              className="bg-white rounded-xl border border-[#E4E1D8] p-5 shadow-card space-y-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div className="bg-[#F7F6F2] rounded-lg p-2 border border-[#E4E1D8] shrink-0">
                    <AvatarRenderer
                      skinTone={o.customer_avatar?.skin_tone}
                      hairStyle={o.customer_avatar?.hair_style}
                      avatarConfig={o.customer_avatar?.avatar_config}
                      garmentType={o.garment_type}
                      fabricColor={o.fabric_color_hex}
                      neckline={o.avatar_preview?.neckline}
                      size="sm"
                    />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded border ${
                          STATUS_BADGE[o.status] || 'bg-stone-100 text-stone-700 border-stone-200'
                        }`}
                      >
                        {o.status.replace('_', ' ')}
                      </span>
                      {o.is_repeat_pair && (
                        <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded bg-emerald-50 text-[#165B49] border border-emerald-200">
                          0% Repeat Moat Active
                        </span>
                      )}
                      <span className="text-xs font-semibold text-[#52565E] flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" /> Due {o.deadline_date}
                      </span>
                    </div>
                    <h4 className="font-display text-xl font-bold text-[#121316] mt-1.5">
                      {o.title}
                    </h4>
                    <p className="text-xs font-semibold text-[#52565E] mt-0.5">
                      <span className="text-[#121316]">{o.fabric_type}</span> •{' '}
                      <span
                        className="inline-block w-2.5 h-2.5 rounded-full align-middle mr-1 border border-stone-300"
                        style={{ backgroundColor: o.fabric_color_hex }}
                      />
                      {o.tailor_name
                        ? `Assigned to ${o.tailor_name} (★ ${o.tailor_rating})`
                        : 'Awaiting Verified Tailor Match'}
                    </p>
                    <div className="flex flex-wrap gap-1.5 mt-2.5">
                      {(o.required_trims || []).map((t) => (
                        <span
                          key={t}
                          className="text-[11px] font-semibold px-2.5 py-0.5 rounded bg-[#F7F6F2] border border-[#E4E1D8] text-[#52565E]"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="text-right space-y-1.5">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-[#52565E]">
                    Fixed Total Escrow
                  </div>
                  <div className="font-display text-2xl font-bold text-[#6A1B2E] tabular-nums">
                    ₹{o.total_price}
                  </div>
                  <div className="text-xs font-semibold text-[#52565E] tabular-nums">
                    Material ₹{o.material_budget} + Stitch ₹{o.stitching_fee}
                  </div>
                  <button
                    onClick={() => onOpenTechPack(o)}
                    className="mt-1 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-[#E4E1D8] bg-[#F7F6F2] hover:bg-[#F1EFE9] text-xs font-bold text-[#121316] transition"
                  >
                    <FileText className="w-3.5 h-3.5 text-[#6A1B2E]" /> View Karigar Tech-Pack
                  </button>
                </div>
              </div>

              {/* Clean Order Stage Stepper */}
              <div className="grid grid-cols-5 gap-1.5 pt-2">
                {STATUS_STEPS.map((st, idx) => {
                  const done = idx <= stepIdx;
                  return (
                    <div key={st} className="space-y-1">
                      <div
                        className={`h-1.5 rounded-full ${
                          done ? 'bg-[#165B49]' : 'bg-[#E4E1D8]'
                        }`}
                      />
                      <div
                        className={`text-[10px] font-bold uppercase truncate ${
                          done ? 'text-[#121316]' : 'text-[#52565E]/60'
                        }`}
                      >
                        {st.replace('_', ' ')}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Stage-Gate Photos & AI Scores */}
              <div className="border-t border-[#E4E1D8] pt-3.5">
                <div className="text-[10px] font-bold uppercase tracking-widest text-[#52565E] mb-2.5 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#9C7A3C]" /> AI Visual Quality Stage-Gates
                </div>
                {o.stage_gates && o.stage_gates.length > 0 ? (
                  <div className="grid sm:grid-cols-3 gap-3">
                    {o.stage_gates.map((g) => (
                      <div
                        key={g.id}
                        className="rounded-lg border border-[#E4E1D8] bg-[#F7F6F2] p-3 flex gap-3 items-start"
                      >
                        <img
                          src={g.photo_url}
                          alt={g.gate_stage}
                          className="w-16 h-16 rounded-md object-cover border border-[#E4E1D8] shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-[#121316] truncate">
                            {GATE_LABEL[g.gate_stage] || g.gate_stage}
                          </div>
                          <div className="mt-1 flex items-center gap-1.5">
                            <span
                              className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded ${
                                g.ai_verdict === 'PASSED'
                                  ? 'bg-emerald-100 text-[#165B49]'
                                  : 'bg-amber-100 text-amber-900'
                              }`}
                            >
                              {g.ai_verdict === 'PASSED' ? (
                                <CheckCircle2 className="w-3 h-3" />
                              ) : (
                                <AlertTriangle className="w-3 h-3" />
                              )}
                              {g.ai_match_score}% {g.ai_verdict}
                            </span>
                          </div>
                          <p className="text-[11px] font-semibold text-[#52565E] mt-1 line-clamp-2">
                            {g.ai_feedback_notes}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-xs font-semibold text-[#52565E]">
                    Tailor has not uploaded Stage-Gate verification photos yet. Escrow stays protected until all 3 CV gates pass.
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
