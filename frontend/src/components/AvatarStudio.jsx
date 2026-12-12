import React, { useState, useEffect } from 'react';
import {
  Camera,
  Sparkles,
  Save,
  CheckCircle2,
  Palette,
  Sliders,
  ArrowRight,
  FlaskConical,
} from 'lucide-react';
import AvatarRenderer from './AvatarRenderer';
import { api } from '../api';
import { generateSampleBodyFile } from '../utils/sampleImages';

const BODY_TYPES = ['Hourglass', 'Pear', 'Athletic', 'Rectangle', 'Apple'];
const HAIR_STYLES = ['Classic Braid', 'Open Waves', 'Low Bun'];
const SKIN_TONES = ['#F5D0B5', '#DFAC84', '#C68642', '#9D6133', '#6E3F22'];
const GARMENTS = ['Blouse', 'Kurti', 'Gown', 'Lehenga', 'Suit'];
const SWATCHES = [
  { name: 'Emerald Zari', hex: '#165B49' },
  { name: 'Oxblood Silk', hex: '#6A1B2E' },
  { name: 'Indigo Mulmul', hex: '#1E3A6D' },
  { name: 'Antique Brass', hex: '#9C7A3C' },
  { name: 'Obsidian Velvet', hex: '#1E2128' },
];

export default function AvatarStudio({ user, avatarProfile, onProfileUpdated, onCreateRequest }) {
  const [bodyType, setBodyType] = useState(avatarProfile?.body_type || 'Hourglass');
  const [skinTone, setSkinTone] = useState(avatarProfile?.skin_tone || '#C68642');
  const [hairStyle, setHairStyle] = useState(avatarProfile?.hair_style || 'Classic Braid');
  const [config, setConfig] = useState(
    avatarProfile?.avatar_config || {
      shoulder_width: 48,
      waist_curve: 34,
      hip_width: 52,
      height_scale: 1.0,
      undertone: 'Warm Golden',
      shoulder_hip_ratio: 0.96,
    }
  );
  const [previewGarment, setPreviewGarment] = useState('Blouse');
  const [previewColor, setPreviewColor] = useState('#165B49');
  const [previewNeck, setPreviewNeck] = useState('Boat Neck');
  const [analyzing, setAnalyzing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [toast, setToast] = useState('');

  useEffect(() => {
    if (avatarProfile) {
      setBodyType(avatarProfile.body_type || 'Hourglass');
      setSkinTone(avatarProfile.skin_tone || '#C68642');
      setHairStyle(avatarProfile.hair_style || 'Classic Braid');
      if (avatarProfile.avatar_config) setConfig(avatarProfile.avatar_config);
    }
  }, [avatarProfile]);

  const runAnalysisOnFile = async (file) => {
    setAnalyzing(true);
    setToast('');
    try {
      const res = await api.analyzeAvatarPhoto(user.id, file);
      setAnalysisResult(res.analysis);
      setBodyType(res.profile.body_type);
      setSkinTone(res.profile.skin_tone);
      setConfig(res.profile.avatar_config);
      onProfileUpdated(res.profile);
      setToast(
        `AI Silhouette Engine classified ${res.analysis.body_type} profile (${res.analysis.confidence}% confidence)`
      );
    } catch (err) {
      setToast(`Error: ${err.message}`);
    } finally {
      setAnalyzing(false);
    }
  };

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (file) await runAnalysisOnFile(file);
  };

  const handleSampleTest = async (preset = 'Pear') => {
    const sampleFile = await generateSampleBodyFile(preset);
    await runAnalysisOnFile(sampleFile);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const updated = await api.updateAvatar(user.id, {
        body_type: bodyType,
        skin_tone: skinTone,
        hair_style: hairStyle,
        avatar_config: config,
      });
      onProfileUpdated(updated);
      setToast('Permanent Avatar saved to your profile.');
    } catch (err) {
      setToast(`Error: ${err.message}`);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid lg:grid-cols-12 gap-6">
      {/* Left: Couture Lookbook Stage */}
      <div className="lg:col-span-5 bg-white rounded-xl border border-[#E4E1D8] p-6 shadow-card flex flex-col items-center">
        <div className="w-full flex items-center justify-between mb-3">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#121316] bg-[#F7F6F2] border border-[#E4E1D8] px-3 py-1 rounded-md">
            <Sparkles className="w-3.5 h-3.5 text-[#9C7A3C]" /> Permanent Avatar
          </span>
          <span className="text-xs font-bold text-[#6A1B2E]">{bodyType} Silhouette</span>
        </div>

        <div className="w-full py-3 flex justify-center rounded-xl bg-[#F7F6F2] border border-[#E4E1D8]">
          <AvatarRenderer
            skinTone={skinTone}
            hairStyle={hairStyle}
            avatarConfig={config}
            garmentType={previewGarment}
            fabricColor={previewColor}
            neckline={previewNeck}
            size="lg"
          />
        </div>

        <div className="w-full mt-5 pt-4 border-t border-[#E4E1D8] space-y-3.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#52565E]">
              Live Outfit & Swatch Try-On
            </span>
            <span className="text-xs font-bold text-[#121316]">
              {SWATCHES.find((s) => s.hex === previewColor)?.name || 'Custom Shade'}
            </span>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {GARMENTS.map((g) => (
              <button
                key={g}
                onClick={() => setPreviewGarment(g)}
                className={`px-3 py-1 rounded-md text-xs font-bold transition ${
                  previewGarment === g
                    ? 'bg-[#16181D] text-white'
                    : 'bg-[#F7F6F2] text-[#52565E] border border-[#E4E1D8] hover:text-[#121316]'
                }`}
              >
                {g}
              </button>
            ))}
          </div>

          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              {SWATCHES.map((s) => (
                <button
                  key={s.hex}
                  title={s.name}
                  onClick={() => setPreviewColor(s.hex)}
                  className={`w-7 h-7 rounded-full border-2 transition ${
                    previewColor === s.hex
                      ? 'border-[#121316] scale-110 ring-2 ring-[#9C7A3C]/40'
                      : 'border-white shadow-sm'
                  }`}
                  style={{ backgroundColor: s.hex }}
                />
              ))}
            </div>
            <select
              value={previewNeck}
              onChange={(e) => setPreviewNeck(e.target.value)}
              className="text-xs px-3 py-1.5 rounded-lg border border-[#E4E1D8] bg-[#F7F6F2] font-bold outline-none"
            >
              <option>Boat Neck</option>
              <option>Sweetheart</option>
              <option>Mandarin Collar</option>
            </select>
          </div>
        </div>

        <button
          onClick={() =>
            onCreateRequest({ garment: previewGarment, color: previewColor, neckline: previewNeck })
          }
          className="mt-5 w-full py-3 rounded-lg bg-[#6A1B2E] hover:bg-[#541423] text-white font-bold text-sm transition inline-flex items-center justify-center gap-2"
        >
          Stitch This Look — Create Request <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Right: Body-Type Analyzer & Proportion Customizer */}
      <div className="lg:col-span-7 space-y-5">
        {toast && (
          <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-[#165B49] text-xs font-bold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{toast}</span>
          </div>
        )}

        <div className="bg-white rounded-xl border border-[#E4E1D8] p-6 shadow-card">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-[#9C7A3C]">
                Step 01 • One-Time Calibration
              </span>
              <h3 className="font-display text-2xl font-bold text-[#121316] mt-0.5">
                AI Body-Type & Undertone Analyzer
              </h3>
              <p className="text-xs font-semibold text-[#52565E] mt-1 max-w-lg leading-relaxed">
                Upload a full-body reference photo once. Our OpenCV contour engine classifies silhouette proportions and skin undertone permanently.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => handleSampleTest('Pear')}
                disabled={analyzing}
                className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-lg border border-[#E4E1D8] bg-[#F7F6F2] hover:bg-[#F1EFE9] text-[#121316] text-xs font-bold transition"
                title="Synthesizes a sample silhouette PNG and runs real backend OpenCV analysis"
              >
                <FlaskConical className="w-3.5 h-3.5 text-[#9C7A3C]" />
                Test Sample Photo
              </button>
              <label className="cursor-pointer shrink-0 inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#16181D] hover:bg-black text-white text-xs font-bold transition">
                <Camera className="w-4 h-4" />
                {analyzing ? 'Analyzing...' : 'Upload Body Photo'}
                <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
              </label>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3.5 rounded-lg bg-[#F7F6F2] border border-[#E4E1D8]">
              <div className="text-[10px] text-[#52565E] uppercase tracking-wider font-bold">
                Body Type
              </div>
              <div className="font-display text-xl font-bold text-[#6A1B2E] mt-0.5">{bodyType}</div>
            </div>
            <div className="p-3.5 rounded-lg bg-[#F7F6F2] border border-[#E4E1D8]">
              <div className="text-[10px] text-[#52565E] uppercase tracking-wider font-bold">
                Shoulder / Hip
              </div>
              <div className="font-display text-xl font-bold text-[#121316] mt-0.5 tabular-nums">
                {analysisResult?.shoulder_hip_ratio || config.shoulder_hip_ratio || '0.96'}
              </div>
            </div>
            <div className="p-3.5 rounded-lg bg-[#F7F6F2] border border-[#E4E1D8]">
              <div className="text-[10px] text-[#52565E] uppercase tracking-wider font-bold">
                Undertone
              </div>
              <div className="font-display text-lg font-bold text-[#121316] mt-0.5">
                {analysisResult?.undertone || config.undertone || 'Warm Golden'}
              </div>
            </div>
            <div className="p-3.5 rounded-lg bg-[#F7F6F2] border border-[#E4E1D8]">
              <div className="text-[10px] text-[#52565E] uppercase tracking-wider font-bold">
                Saved Refs
              </div>
              <div className="font-display text-xl font-bold text-[#121316] mt-0.5 tabular-nums">
                {(avatarProfile?.reference_photos || []).length} stored
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-[#E4E1D8] p-6 shadow-card space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-[#9C7A3C]">
                Step 02 • Fine-Tune Twin
              </span>
              <h3 className="font-display text-2xl font-bold text-[#121316] flex items-center gap-2 mt-0.5">
                <Sliders className="w-4 h-4 text-[#6A1B2E]" /> Customize Persistent Mini-Avatar
              </h3>
            </div>
            <button
              onClick={handleSave}
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#16181D] hover:bg-black text-white text-xs font-bold transition"
            >
              <Save className="w-3.5 h-3.5" />
              {saving ? 'Saving...' : 'Save Permanent Avatar'}
            </button>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#52565E] mb-2">
                Silhouette Preset
              </label>
              <div className="flex flex-wrap gap-1.5">
                {BODY_TYPES.map((bt) => (
                  <button
                    key={bt}
                    onClick={() => setBodyType(bt)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition ${
                      bodyType === bt
                        ? 'bg-[#6A1B2E] text-white border-[#6A1B2E]'
                        : 'bg-[#F7F6F2] text-[#52565E] border-[#E4E1D8] hover:text-[#121316]'
                    }`}
                  >
                    {bt}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#52565E] mb-2">
                Hairstyle
              </label>
              <div className="flex flex-wrap gap-1.5">
                {HAIR_STYLES.map((hs) => (
                  <button
                    key={hs}
                    onClick={() => setHairStyle(hs)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition ${
                      hairStyle === hs
                        ? 'bg-[#6A1B2E] text-white border-[#6A1B2E]'
                        : 'bg-[#F7F6F2] text-[#52565E] border-[#E4E1D8] hover:text-[#121316]'
                    }`}
                  >
                    {hs}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div>
            <label className="text-[11px] font-bold uppercase tracking-wider text-[#52565E] mb-2 flex items-center gap-1.5">
              <Palette className="w-3.5 h-3.5 text-[#9C7A3C]" /> Skin Tone Complexion
            </label>
            <div className="flex items-center gap-3">
              {SKIN_TONES.map((tone) => (
                <button
                  key={tone}
                  onClick={() => setSkinTone(tone)}
                  className={`w-8 h-8 rounded-full border-2 transition ${
                    skinTone === tone
                      ? 'border-[#16181D] scale-110 ring-2 ring-[#9C7A3C]/40'
                      : 'border-[#E4E1D8]'
                  }`}
                  style={{ backgroundColor: tone }}
                />
              ))}
            </div>
          </div>

          <div className="grid sm:grid-cols-3 gap-4 pt-3 border-t border-[#E4E1D8]">
            {[
              { key: 'shoulder_width', label: 'Shoulder Width', min: 38, max: 60 },
              { key: 'waist_curve', label: 'Waist Contour', min: 28, max: 54 },
              { key: 'hip_width', label: 'Hip Contour', min: 42, max: 62 },
            ].map((slider) => (
              <div key={slider.key} className="bg-[#F7F6F2] p-3 rounded-lg border border-[#E4E1D8]">
                <div className="flex justify-between text-xs font-bold text-[#52565E] mb-1.5">
                  <span>{slider.label}</span>
                  <span className="font-display text-base text-[#121316] tabular-nums">
                    {config[slider.key] ?? 45}
                  </span>
                </div>
                <input
                  type="range"
                  min={slider.min}
                  max={slider.max}
                  value={config[slider.key] ?? 45}
                  onChange={(e) =>
                    setConfig({ ...config, [slider.key]: Number(e.target.value) })
                  }
                  className="w-full accent-[#6A1B2E] cursor-pointer"
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
