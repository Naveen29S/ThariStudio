import React, { useState } from 'react';
import {
  X,
  Upload,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  ShieldCheck,
  FlaskConical,
} from 'lucide-react';
import { api } from '../api';
import { generateSampleGateFile } from '../utils/sampleImages';

const GATES = [
  {
    id: 'RAW_FABRIC',
    title: 'Gate 1: Raw Fabric & Trims Purchased',
    desc: 'Photo of purchased cloth + lining/trims under daylight. OpenCV verifies dye color & weave texture match.',
  },
  {
    id: 'PRE_CUT_CHALK',
    title: 'Gate 2: Pre-Cut Chalk Pattern Marking',
    desc: 'Photo of chalk markings on folded fabric BEFORE cutting. OpenCV verifies symmetry & dart contours.',
  },
  {
    id: 'FINAL_STITCHED',
    title: 'Gate 3: Final Stitched Garment',
    desc: 'Full front flat-lay/mannequin photo before dispatch. OpenCV scores finish match to release escrow.',
  },
];

export default function StageGateQualityModal({ order, onClose, onGateVerified }) {
  const [uploadingStage, setUploadingStage] = useState(null);
  const [error, setError] = useState('');

  const gateMap = {};
  (order.stage_gates || []).forEach((g) => {
    gateMap[g.gate_stage] = g;
  });

  const submitGateFile = async (gateStage, file) => {
    if (!file) return;
    setUploadingStage(gateStage);
    setError('');
    try {
      const res = await api.uploadStageGate(order.id, gateStage, file);
      onGateVerified(res.order);
    } catch (err) {
      setError(err.message);
    } finally {
      setUploadingStage(null);
    }
  };

  const handleSampleTest = async (gateStage, mismatch = false) => {
    const file = await generateSampleGateFile(gateStage, order.fabric_color_hex, mismatch);
    await submitGateFile(gateStage, file);
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#121316]/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-xl shadow-modal max-w-4xl w-full my-6 overflow-hidden border border-[#E4E1D8]">
        <div className="bg-[#16181D] text-white px-6 py-4 flex items-center justify-between border-b border-[#2C303A]">
          <div>
            <div className="text-[10px] font-bold uppercase tracking-widest text-[#D4AF6A] flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" /> OpenCV Visual Quality Diff Console
            </div>
            <h3 className="font-display text-xl font-bold mt-0.5">
              3-Gate Verification — {order.title}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          {error && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-800 text-xs font-bold">
              {error}
            </div>
          )}

          {/* Target Swatch Reference Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-lg bg-[#F7F6F2] border border-[#E4E1D8]">
            <div className="flex items-center gap-3">
              <div
                className="w-10 h-10 rounded-lg border border-stone-300 shadow-inner"
                style={{ backgroundColor: order.fabric_color_hex }}
              />
              <div className="text-xs">
                <div className="font-bold text-[#121316]">
                  Target Spec: {order.fabric_type} ({order.fabric_color_hex})
                </div>
                <div className="font-semibold text-[#52565E] mt-0.5 tabular-nums">
                  Garment: {order.garment_type} • Net Escrow Payout: ₹{order.tailor_net_payout}
                </div>
              </div>
            </div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-md bg-white border border-[#E4E1D8] text-[#121316]">
              <ShieldCheck className="w-4 h-4 text-[#165B49]" />
              Status: {order.status.replace('_', ' ')}
            </div>
          </div>

          {/* 3 Mandatory Gates */}
          <div className="space-y-3">
            {GATES.map((gate) => {
              const result = gateMap[gate.id];
              const isUploading = uploadingStage === gate.id;

              return (
                <div
                  key={gate.id}
                  className="rounded-xl border border-[#E4E1D8] p-4 flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between bg-white"
                >
                  <div className="flex items-start gap-3.5 flex-1">
                    {result ? (
                      <img
                        src={result.photo_url}
                        alt={gate.id}
                        className="w-20 h-20 rounded-lg object-cover border border-[#E4E1D8] shrink-0"
                      />
                    ) : (
                      <div className="w-20 h-20 rounded-lg border-2 border-dashed border-[#E4E1D8] bg-[#F7F6F2] flex items-center justify-center text-[#52565E] text-[11px] font-bold text-center p-2 shrink-0">
                        Awaiting Photo
                      </div>
                    )}
                    <div className="flex-1">
                      <h4 className="font-display text-base font-bold text-[#121316]">
                        {gate.title}
                      </h4>
                      <p className="text-xs font-semibold text-[#52565E] mt-0.5">{gate.desc}</p>

                      {result && (
                        <div className="mt-2 space-y-1">
                          <span
                            className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded ${
                              result.ai_verdict === 'PASSED'
                                ? 'bg-emerald-100 text-[#165B49]'
                                : 'bg-amber-100 text-amber-900'
                            }`}
                          >
                            {result.ai_verdict === 'PASSED' ? (
                              <CheckCircle2 className="w-3.5 h-3.5" />
                            ) : (
                              <AlertTriangle className="w-3.5 h-3.5" />
                            )}
                            AI Match: {result.ai_match_score}% — {result.ai_verdict}
                          </span>
                          <p className="text-xs font-semibold text-[#52565E]">
                            {result.ai_feedback_notes}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5 shrink-0 w-full sm:w-auto">
                    <label className="cursor-pointer inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-[#16181D] hover:bg-black text-white text-xs font-bold transition">
                      <Upload className="w-3.5 h-3.5" />
                      {isUploading ? 'Running AI CV...' : result ? 'Re-Upload Photo' : 'Upload & Verify'}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => submitGateFile(gate.id, e.target.files?.[0])}
                        className="hidden"
                      />
                    </label>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        disabled={isUploading}
                        onClick={() => handleSampleTest(gate.id, false)}
                        className="flex-1 inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-md border border-[#E4E1D8] bg-[#F7F6F2] hover:bg-[#F1EFE9] text-[11px] font-bold text-[#165B49] transition"
                        title="Test OpenCV checker with a sample matching image"
                      >
                        <FlaskConical className="w-3 h-3" /> Test Pass
                      </button>
                      {gate.id === 'RAW_FABRIC' && (
                        <button
                          type="button"
                          disabled={isUploading}
                          onClick={() => handleSampleTest(gate.id, true)}
                          className="flex-1 inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-md border border-amber-200 bg-amber-50 hover:bg-amber-100 text-[11px] font-bold text-amber-900 transition"
                          title="Test OpenCV checker with an off-shade fabric photo"
                        >
                          Test Warn
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
