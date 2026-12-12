export async function generateSampleBodyFile(type = 'Hourglass') {
  const canvas = document.createElement('canvas');
  canvas.width = 240;
  canvas.height = 360;
  const ctx = canvas.getContext('2d');

  // Neutral studio background
  ctx.fillStyle = '#EFECE6';
  ctx.fillRect(0, 0, 240, 360);

  // Skin-tone face patch in upper center (12%-24% height, 42%-58% width)
  ctx.fillStyle = '#C68642';
  ctx.beginPath();
  ctx.ellipse(120, 66, 18, 24, 0, 0, Math.PI * 2);
  ctx.fill();

  // Silhouette proportions by type
  const dims =
    type === 'Pear'
      ? { sh: 38, wa: 28, hi: 54 }
      : type === 'Athletic'
      ? { sh: 56, wa: 36, hi: 40 }
      : { sh: 46, wa: 29, hi: 48 };

  ctx.fillStyle = '#2B303A';
  ctx.beginPath();
  ctx.moveTo(120 - dims.sh, 95);
  ctx.quadraticCurveTo(120 - dims.sh * 0.7, 145, 120 - dims.wa, 165);
  ctx.quadraticCurveTo(120 - dims.hi, 200, 120 - dims.hi * 0.9, 240);
  ctx.lineTo(120 + dims.hi * 0.9, 240);
  ctx.quadraticCurveTo(120 + dims.hi, 200, 120 + dims.wa, 165);
  ctx.quadraticCurveTo(120 + dims.sh * 0.7, 145, 120 + dims.sh, 95);
  ctx.closePath();
  ctx.fill();

  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
  return new File([blob], `sample-${type.toLowerCase()}.png`, { type: 'image/png' });
}

export async function generateSampleGateFile(gateStage, hexColor, mismatch = false) {
  const canvas = document.createElement('canvas');
  canvas.width = 320;
  canvas.height = 320;
  const ctx = canvas.getContext('2d');

  const baseColor = mismatch ? '#D97706' : hexColor || '#0F5E4D';
  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, 320, 320);

  // Subtle woven textile cross-hatch
  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 320; i += 8) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 320);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(320, i);
    ctx.stroke();
  }

  if (gateStage === 'PRE_CUT_CHALK') {
    // Symmetric tailor chalk pattern markings
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 3;
    ctx.setLineDash([7, 4]);
    ctx.beginPath();
    ctx.moveTo(75, 50);
    ctx.lineTo(125, 50);
    ctx.quadraticCurveTo(160, 105, 195, 50);
    ctx.lineTo(245, 50);
    ctx.lineTo(260, 145);
    ctx.lineTo(240, 275);
    ctx.lineTo(80, 275);
    ctx.lineTo(60, 145);
    ctx.closePath();
    ctx.stroke();
    ctx.setLineDash([]);
    // Darts
    ctx.beginPath();
    ctx.moveTo(118, 275);
    ctx.lineTo(125, 195);
    ctx.lineTo(132, 275);
    ctx.moveTo(188, 275);
    ctx.lineTo(195, 195);
    ctx.lineTo(202, 275);
    ctx.stroke();
  } else if (gateStage === 'FINAL_STITCHED') {
    // Clean symmetric garment silhouette
    ctx.strokeStyle = 'rgba(235, 210, 155, 0.9)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(85, 55);
    ctx.lineTo(130, 55);
    ctx.quadraticCurveTo(160, 95, 190, 55);
    ctx.lineTo(235, 55);
    ctx.lineTo(255, 130);
    ctx.lineTo(225, 270);
    ctx.lineTo(95, 270);
    ctx.lineTo(65, 130);
    ctx.closePath();
    ctx.stroke();
  }

  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
  return new File([blob], `sample-${gateStage.toLowerCase()}.png`, { type: 'image/png' });
}
