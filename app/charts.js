// charts.js — one job: draw the site's charts on canvas, no library.
// Every chart is drawn from the numbers it is given, with plain canvas calls.
function setup(canvas, height) {
  const ratio = window.devicePixelRatio || 1;
  const width = canvas.clientWidth || canvas.parentElement.clientWidth || 600;
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  const ctx = canvas.getContext('2d');
  ctx.scale(ratio, ratio);
  ctx.font = '12px "Segoe UI", system-ui, sans-serif';
  return { ctx, width, height };
}

function niceMax(value) {
  if (value <= 0) return 100;
  const step = 10 ** Math.floor(Math.log10(value));
  return Math.ceil(value / step) * step;
}

export function drawBars(canvas, rows, { height = 240, format = (v) => '$' + Math.round(v).toLocaleString('en-US') } = {}) {
  const { ctx, width } = setup(canvas, height);
  const pad = { left: 56, right: 12, top: 14, bottom: 26 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;
  const max = niceMax(Math.max(...rows.map((r) => r.value), 1));
  ctx.clearRect(0, 0, width, height);
  // Gridlines and y labels.
  ctx.strokeStyle = '#e3ddcb';
  ctx.fillStyle = '#5d6f66';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  for (let i = 0; i <= 4; i++) {
    const y = pad.top + (plotH * i) / 4;
    const value = max - (max * i) / 4;
    ctx.beginPath();
    ctx.moveTo(pad.left, y);
    ctx.lineTo(width - pad.right, y);
    ctx.stroke();
    ctx.fillText(format(value), pad.left - 8, y);
  }
  // Bars.
  const slot = plotW / rows.length;
  const barW = Math.min(44, slot * 0.6);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  rows.forEach((row, i) => {
    const x = pad.left + slot * i + (slot - barW) / 2;
    const h = (row.value / max) * plotH;
    ctx.fillStyle = row.color || '#1e7a4c';
    ctx.fillRect(x, pad.top + plotH - h, barW, h);
    ctx.fillStyle = '#22302a';
    ctx.fillText(row.label, pad.left + slot * i + slot / 2, pad.top + plotH + 8);
  });
}

export function drawDonut(canvas, slices, { height = 260 } = {}) {
  const { ctx, width } = setup(canvas, height);
  const cx = width / 2;
  const cy = height / 2;
  const outer = Math.min(width, height) / 2 - 14;
  const inner = outer * 0.62;
  const total = slices.reduce((s, x) => s + x.value, 0);
  ctx.clearRect(0, 0, width, height);
  if (total <= 0) {
    ctx.fillStyle = '#5d6f66';
    ctx.textAlign = 'center';
    ctx.fillText('No spending yet', cx, cy);
    return;
  }
  let angle = -Math.PI / 2;
  for (const slice of slices) {
    const sweep = (slice.value / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, outer, angle, angle + sweep);
    ctx.closePath();
    ctx.fillStyle = slice.color;
    ctx.fill();
    angle += sweep;
  }
  ctx.globalCompositeOperation = 'destination-out';
  ctx.beginPath();
  ctx.arc(cx, cy, inner, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = '#22302a';
  ctx.font = 'bold 20px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('$' + Math.round(total).toLocaleString('en-US'), cx, cy - 8);
  ctx.font = '12px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = '#5d6f66';
  ctx.fillText('spent in November', cx, cy + 14);
}

export function drawLines(canvas, series, labels, { height = 240 } = {}) {
  const { ctx, width } = setup(canvas, height);
  const pad = { left: 56, right: 16, top: 14, bottom: 26 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;
  const all = series.flatMap((s) => s.values);
  const max = niceMax(Math.max(...all, 1));
  ctx.clearRect(0, 0, width, height);
  ctx.strokeStyle = '#e3ddcb';
  ctx.fillStyle = '#5d6f66';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  for (let i = 0; i <= 4; i++) {
    const y = pad.top + (plotH * i) / 4;
    const value = max - (max * i) / 4;
    ctx.beginPath();
    ctx.moveTo(pad.left, y);
    ctx.lineTo(width - pad.right, y);
    ctx.stroke();
    ctx.fillText('$' + Math.round(value).toLocaleString('en-US'), pad.left - 8, y);
  }
  const xAt = (i) => pad.left + (plotW * i) / (labels.length - 1);
  const yAt = (v) => pad.top + plotH - (v / max) * plotH;
  for (const line of series) {
    ctx.beginPath();
    line.values.forEach((v, i) => {
      if (i === 0) ctx.moveTo(xAt(i), yAt(v));
      else ctx.lineTo(xAt(i), yAt(v));
    });
    ctx.strokeStyle = line.color;
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.lineWidth = 1;
    for (let i = 0; i < line.values.length; i++) {
      ctx.beginPath();
      ctx.arc(xAt(i), yAt(line.values[i]), 3.5, 0, Math.PI * 2);
      ctx.fillStyle = line.color;
      ctx.fill();
    }
  }
  ctx.fillStyle = '#22302a';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  labels.forEach((label, i) => ctx.fillText(label, xAt(i), pad.top + plotH + 8));
}
