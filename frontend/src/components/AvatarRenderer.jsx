import React from 'react';

export default function AvatarRenderer({
  skinTone = '#C68642',
  hairStyle = 'Classic Braid',
  avatarConfig = {},
  garmentType = 'Blouse',
  fabricColor = '#0F5E4D',
  neckline = 'Boat Neck',
  size = 'md',
}) {
  const sh = Number(avatarConfig.shoulder_width ?? 48);
  const wa = Number(avatarConfig.waist_curve ?? 34);
  const hi = Number(avatarConfig.hip_width ?? 52);
  const scale = Number(avatarConfig.height_scale ?? 1.0);

  const cx = 100;
  const shHalf = sh * 0.58;
  const waHalf = wa * 0.52;
  const hiHalf = hi * 0.56;

  const dims = size === 'sm' ? 'w-24 h-36' : size === 'lg' ? 'w-56 h-80' : 'w-40 h-60';

  const isLongTop = garmentType === 'Kurti' || garmentType === 'Suit';
  const isFullGown = garmentType === 'Gown' || garmentType === 'Lehenga';
  const gradId = `fabricGrad-${fabricColor.replace('#', '')}-${size}`;

  return (
    <div className={`relative flex items-center justify-center ${dims} select-none`}>
      <svg
        viewBox="0 0 200 300"
        className="w-full h-full drop-shadow-sm"
        aria-label="Customizable Customer Avatar"
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={fabricColor} stopOpacity="1" />
            <stop offset="65%" stopColor={fabricColor} stopOpacity="0.88" />
            <stop offset="100%" stopColor="#181512" stopOpacity="0.34" />
          </linearGradient>
          <radialGradient id={`studioGlow-${size}`} cx="50%" cy="38%" r="55%">
            <stop offset="0%" stopColor="#F5EFE5" />
            <stop offset="100%" stopColor="#EAE0CF" stopOpacity="0.28" />
          </radialGradient>
        </defs>

        {/* Studio Podium Halo */}
        <ellipse cx="100" cy="152" rx="80" ry="126" fill={`url(#studioGlow-${size})`} />
        <ellipse cx="100" cy="276" rx="46" ry="7.5" fill="#181512" fillOpacity="0.14" />

        <g transform={`translate(100, 150) scale(1, ${scale}) translate(-100, -150)`}>
          {hairStyle === 'Open Waves' && (
            <path
              d="M72,56 Q62,92 68,124 Q82,130 100,130 Q118,130 132,124 Q138,92 128,56 Z"
              fill="#231915"
            />
          )}
          {hairStyle === 'Classic Braid' && (
            <path
              d="M93,86 L90,152 Q100,162 110,152 L107,86 Z"
              fill="#1E1511"
            />
          )}

          {/* Neck & Legs */}
          <rect x="92" y="70" width="16" height="18" rx="6" fill={skinTone} />
          <path
            d={`M${cx - hiHalf * 0.55},185 L${cx - 16},268 L${cx - 5},268 L${cx - 4},190 Z`}
            fill={skinTone}
          />
          <path
            d={`M${cx + hiHalf * 0.55},185 L${cx + 16},268 L${cx + 5},268 L${cx + 4},190 Z`}
            fill={skinTone}
          />

          {/* Arms */}
          <path
            d={`M${cx - shHalf},92 Q${cx - shHalf - 16},135 ${cx - shHalf - 10},176 L${cx - shHalf - 1},176 Q${cx - shHalf - 4},136 ${cx - shHalf + 8},102 Z`}
            fill={skinTone}
          />
          <path
            d={`M${cx + shHalf},92 Q${cx + shHalf + 16},135 ${cx + shHalf + 10},176 L${cx + shHalf + 1},176 Q${cx + shHalf + 4},136 ${cx + shHalf - 8},102 Z`}
            fill={skinTone}
          />

          {/* Base Silhouette */}
          <path
            d={`
              M ${cx - shHalf},90
              Q ${cx - shHalf * 0.9},118 ${cx - waHalf},138
              Q ${cx - hiHalf},164 ${cx - hiHalf * 0.85},192
              L ${cx + hiHalf * 0.85},192
              Q ${cx + hiHalf},164 ${cx + waHalf},138
              Q ${cx + shHalf * 0.9},118 ${cx + shHalf},90
              Z
            `}
            fill={skinTone}
            fillOpacity="0.92"
          />

          {/* Garment Drape */}
          <path
            d={`
              M ${cx - shHalf - 2},90
              L ${cx - 13},84
              Q ${cx},${neckline === 'Sweetheart' ? 105 : neckline === 'Boat Neck' ? 92 : 98} ${cx + 13},84
              L ${cx + shHalf + 2},90
              Q ${cx + shHalf * 0.92},118 ${cx + waHalf + 2},138
              ${
                isLongTop
                  ? `L ${cx + hiHalf + 10},205 L ${cx - hiHalf - 10},205`
                  : `L ${cx + waHalf + 2},144 L ${cx - waHalf - 2},144`
              }
              Q ${cx - shHalf * 0.92},118 ${cx - shHalf - 2},90
              Z
            `}
            fill={`url(#${gradId})`}
            stroke="#B8863B"
            strokeWidth="1.2"
          />

          {garmentType !== 'Gown' && (
            <>
              <path
                d={`M${cx - shHalf - 2},90 L${cx - shHalf - 13},122 L${cx - shHalf + 2},126 L${cx - shHalf + 7},98 Z`}
                fill={fabricColor}
                stroke="#B8863B"
                strokeWidth="0.9"
              />
              <path
                d={`M${cx + shHalf + 2},90 L${cx + shHalf + 13},122 L${cx + shHalf - 2},126 L${cx + shHalf - 7},98 Z`}
                fill={fabricColor}
                stroke="#B8863B"
                strokeWidth="0.9"
              />
            </>
          )}

          {isFullGown && (
            <path
              d={`
                M ${cx - waHalf - 2},140
                L ${cx + waHalf + 2},140
                Q ${cx + hiHalf + 22},205 ${cx + hiHalf + 30},258
                Q ${cx},266 ${cx - hiHalf - 30},258
                Q ${cx - hiHalf - 22},205 ${cx - waHalf - 2},140
                Z
              `}
              fill={`url(#${gradId})`}
              stroke="#B8863B"
              strokeWidth="1.2"
            />
          )}

          {garmentType === 'Blouse' && (
            <path
              d={`
                M ${cx - waHalf - 1},148
                L ${cx + waHalf + 1},148
                L ${cx + hiHalf + 10},252
                L ${cx - hiHalf - 10},252
                Z
              `}
              fill="#F2ECE1"
              fillOpacity="0.7"
              stroke="#B8863B"
              strokeWidth="0.8"
              strokeDasharray="3 2"
            />
          )}

          <ellipse cx="100" cy="54" rx="18" ry="22" fill={skinTone} />
          <path
            d="M81,52 Q82,28 100,28 Q118,28 119,52 Q112,38 100,40 Q88,38 81,52 Z"
            fill="#1E1511"
          />
          {hairStyle === 'Low Bun' && <circle cx="100" cy="27" r="9" fill="#1E1511" />}
          <circle cx="93" cy="54" r="1.6" fill="#2A1D17" />
          <circle cx="107" cy="54" r="1.6" fill="#2A1D17" />
          <path d="M95,64 Q100,68 105,64" stroke="#631A37" strokeWidth="1.5" fill="none" strokeLinecap="round" />
        </g>
      </svg>
    </div>
  );
}
