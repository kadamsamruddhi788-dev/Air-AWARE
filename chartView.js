/**
 * Trend Chart Renderer (24-Hour Forecast & 7-Day Trend)
 * Uses Chart.js when loaded from CDN, with a zero-dependency Canvas 2D fallback
 * so charts still render cleanly if offline or if CDN is blocked.
 */

let chartInstance = null;

const POLLUTANT_META = {
  pm25: { color: '#ea580c', fill: 'rgba(234, 88, 12, 0.14)', unit: 'µg/m³' },
  pm10: { color: '#d97706', fill: 'rgba(217, 119, 6, 0.14)', unit: 'µg/m³' },
  no2: { color: '#0f766e', fill: 'rgba(15, 118, 110, 0.14)', unit: 'µg/m³' },
};

export function renderTrendChart({ canvas, labels, values, pollutantKey, labelTitle }) {
  if (!canvas) return;
  const meta = POLLUTANT_META[pollutantKey] || POLLUTANT_META.pm25;

  // Prefer Chart.js if loaded
  if (typeof window.Chart === 'function') {
    if (chartInstance) {
      chartInstance.destroy();
      chartInstance = null;
    }

    chartInstance = new window.Chart(canvas.getContext('2d'), {
      type: 'line',
      data: {
        labels,
        datasets: [
          {
            label: `${labelTitle} (${meta.unit})`,
            data: values,
            borderColor: meta.color,
            backgroundColor: meta.fill,
            borderWidth: 2.5,
            pointRadius: labels.length > 12 ? 2.5 : 4,
            pointHoverRadius: 5,
            fill: true,
            tension: 0.34,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: (ctx) => `${labelTitle}: ${ctx.parsed.y} ${meta.unit}`,
            },
          },
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { maxRotation: 0, autoSkip: true, maxTicksLimit: 8, color: '#64748b', font: { size: 11 } },
          },
          y: {
            beginAtZero: true,
            grid: { color: '#e2e8f0' },
            ticks: { color: '#64748b', font: { size: 11 } },
          },
        },
      },
    });
    return;
  }

  // Fallback native Canvas renderer (offline / CDN blocked)
  drawFallbackCanvasChart(canvas, labels, values, meta);
}

function drawFallbackCanvasChart(canvas, labels, values, meta) {
  const ctx = canvas.getContext('2d');
  if (!ctx || !values.length) return;

  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.parentElement.getBoundingClientRect();
  const w = Math.max(280, rect.width || 320);
  const h = 230;
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  canvas.style.width = `${w}px`;
  canvas.style.height = `${h}px`;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  ctx.clearRect(0, 0, w, h);

  const pad = { top: 18, right: 16, bottom: 32, left: 38 };
  const plotW = w - pad.left - pad.right;
  const plotH = h - pad.top - pad.bottom;
  const maxVal = Math.max(20, Math.ceil(Math.max(...values) * 1.15));

  // Horizontal grid lines
  ctx.strokeStyle = '#e2e8f0';
  ctx.fillStyle = '#64748b';
  ctx.font = '11px Inter, sans-serif';
  ctx.lineWidth = 1;
  for (let i = 0; i <= 4; i++) {
    const y = pad.top + (plotH * i) / 4;
    const val = Math.round(maxVal * (1 - i / 4));
    ctx.beginPath();
    ctx.moveTo(pad.left, y);
    ctx.lineTo(w - pad.right, y);
    ctx.stroke();
    ctx.fillText(String(val), 4, y + 4);
  }

  const pts = values.map((v, idx) => {
    const x = pad.left + (values.length > 1 ? (idx / (values.length - 1)) * plotW : plotW / 2);
    const y = pad.top + plotH - (v / maxVal) * plotH;
    return { x, y };
  });

  // Area fill
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pad.top + plotH);
  pts.forEach((p) => ctx.lineTo(p.x, p.y));
  ctx.lineTo(pts[pts.length - 1].x, pad.top + plotH);
  ctx.closePath();
  ctx.fillStyle = meta.fill;
  ctx.fill();

  // Line stroke
  ctx.beginPath();
  pts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
  ctx.strokeStyle = meta.color;
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // X labels (up to 6 evenly spaced)
  const step = Math.max(1, Math.ceil(labels.length / 6));
  ctx.fillStyle = '#64748b';
  pts.forEach((p, idx) => {
    if (idx % step === 0 || idx === labels.length - 1) {
      ctx.fillText(labels[idx] || '', Math.max(pad.left, p.x - 14), h - 10);
    }
  });
}
