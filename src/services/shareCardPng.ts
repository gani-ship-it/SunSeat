import type { JourneyAnalysis, SeatCategory } from '../types/journey';
import type { SavedJourneyQuery } from './storage';
import { getBusLayout } from '../engine/busLayouts';
import { format24hTo12h } from '../components/TimePicker12h';

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines = 3
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length >= maxLines) break;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  return lines;
}

const SEAT_FILL: Record<SeatCategory, string> = {
  recommended: '#D1FAE5',
  moderate: '#FEF3C7',
  high: '#FFE4E6',
  neutral: '#E2E8F0',
};

const SEAT_STROKE: Record<SeatCategory, string> = {
  recommended: '#059669',
  moderate: '#D97706',
  high: '#E11D48',
  neutral: '#64748B',
};

const SEAT_TEXT: Record<SeatCategory, string> = {
  recommended: '#065F46',
  moderate: '#92400E',
  high: '#9F1239',
  neutral: '#334155',
};

export async function generateSeatCardPngBlob(
  query: SavedJourneyQuery,
  analysis: JourneyAnalysis
): Promise<{ blob: Blob; fileName: string }> {
  const W = 900;
  const H = 1125;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context is unavailable');

  // Background
  ctx.fillStyle = '#FFF9FB';
  ctx.fillRect(0, 0, W, H);

  // Subtle top pink hero band
  const grad = ctx.createLinearGradient(0, 0, W, 275);
  grad.addColorStop(0, '#DB2777');
  grad.addColorStop(1, '#E11D48');
  drawRoundedRect(ctx, 36, 36, W - 72, 240, 32);
  ctx.fillStyle = grad;
  ctx.fill();

  const fromName = query.from.shortName || query.from.label.split(',')[0];
  const toName = query.to.shortName || query.to.label.split(',')[0];
  const layout = getBusLayout(query.busLayout);
  const formattedTime = format24hTo12h(query.departureTime);
  const viaList = (query.via || []).map((v) => v.shortName || v.label.split(',')[0]);

  // Brand tag
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  drawRoundedRect(ctx, 68, 66, 175, 36, 18);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 17px system-ui, -apple-system, sans-serif';
  ctx.fillText('SUNSEAT PICK', 92, 90);

  // Date & Time top right
  ctx.fillStyle = '#FCE7F3';
  ctx.font = '600 18px system-ui, -apple-system, sans-serif';
  const dateBadge =
    query.expectedArrivalDate && query.expectedArrivalDate !== query.departureDate
      ? `${query.departureDate} ${formattedTime} → ${query.expectedArrivalDate}`
      : `${query.departureDate} · ${formattedTime}`;
  const dateW = ctx.measureText(dateBadge).width;
  ctx.fillText(dateBadge, W - 68 - dateW, 90);

  // Route Headline
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 38px system-ui, -apple-system, sans-serif';
  const routeTitle = `${fromName} → ${toName}`;
  ctx.fillText(routeTitle.slice(0, 34), 68, 155);

  // Subline (via + bus type + distance)
  ctx.fillStyle = '#FCE7F3';
  ctx.font = '500 20px system-ui, -apple-system, sans-serif';
  const subParts = [
    viaList.length > 0 ? `via ${viaList.join(', ')}` : '',
    layout.name,
    `${analysis.distanceKm} km`,
  ].filter(Boolean);
  ctx.fillText(subParts.join(' · '), 68, 198);

  // Recommendation highlight chip
  const winnerLabel = analysis.isNightJourney
    ? 'NIGHT JOURNEY — ZERO DIRECT SUN'
    : analysis.recommendedSide === 'neutral'
      ? 'BALANCED EXPOSURE — PREFER AISLE'
      : `BEST SIDE: ${analysis.recommendedSide.toUpperCase()} SIDE`;
  ctx.fillStyle = '#FFFFFF';
  drawRoundedRect(ctx, 68, 222, W - 136, 76, 20);
  ctx.fill();
  ctx.strokeStyle = '#FBCFE8';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#059669';
  ctx.font = 'bold 26px system-ui, -apple-system, sans-serif';
  ctx.fillText(winnerLabel, 94, 269);

  // Exposure Comparison Cards (Left vs Right)
  const cardY = 324;
  const cardW = (W - 72 - 20) / 2;
  const sides: Array<{ title: string; pct: number; best: boolean; x: number; barColor: string }> = [
    {
      title: 'LEFT SIDE SUN',
      pct: analysis.leftOverallExposure,
      best: analysis.recommendedSide === 'left',
      x: 36,
      barColor: '#F59E0B',
    },
    {
      title: 'RIGHT SIDE SUN',
      pct: analysis.rightOverallExposure,
      best: analysis.recommendedSide === 'right',
      x: 36 + cardW + 20,
      barColor: '#E11D48',
    },
  ];

  sides.forEach((s) => {
    drawRoundedRect(ctx, s.x, cardY, cardW, 114, 22);
    ctx.fillStyle = s.best ? '#ECFDF5' : '#FFFFFF';
    ctx.fill();
    ctx.strokeStyle = s.best ? '#10B981' : '#FBCFE8';
    ctx.lineWidth = s.best ? 2.5 : 1.5;
    ctx.stroke();

    ctx.fillStyle = '#6B7280';
    ctx.font = 'bold 16px system-ui, -apple-system, sans-serif';
    ctx.fillText(s.title, s.x + 24, cardY + 36);

    ctx.fillStyle = '#1F1221';
    ctx.font = 'bold 34px system-ui, -apple-system, sans-serif';
    ctx.fillText(`${s.pct}%`, s.x + 24, cardY + 78);

    // Progress bar
    drawRoundedRect(ctx, s.x + 120, cardY + 58, cardW - 144, 14, 7);
    ctx.fillStyle = '#FCE7F3';
    ctx.fill();

    const fillW = Math.max(8, ((cardW - 144) * s.pct) / 100);
    drawRoundedRect(ctx, s.x + 120, cardY + 58, fillW, 14, 7);
    ctx.fillStyle = s.best ? '#10B981' : s.barColor;
    ctx.fill();
  });

  // Mini Seat Grid Box
  const gridY = 458;
  const gridH = 420;
  drawRoundedRect(ctx, 36, gridY, W - 72, gridH, 26);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.strokeStyle = '#FBCFE8';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = '#9D174D';
  ctx.font = 'bold 17px system-ui, -apple-system, sans-serif';
  const isSleeper = layout.id === 'sleeper-bus';
  ctx.fillText(
    isSleeper ? 'SLEEPER BERTH MAP (LOWER DECK PREVIEW)' : 'COACH SEAT MAP (GREEN = RECOMMENDED)',
    64,
    gridY + 38
  );

  // Filter to lower deck for sleeper preview so rows fit crisply
  const seatsToDraw = isSleeper
    ? analysis.seatResults.filter((sr) => (sr.seat.deck ?? 'lower') === 'lower')
    : analysis.seatResults;

  const byRow = new Map<number, typeof seatsToDraw>();
  seatsToDraw.forEach((sr) => {
    const arr = byRow.get(sr.seat.row) ?? [];
    arr.push(sr);
    byRow.set(sr.seat.row, arr);
  });
  const rows = Array.from(byRow.entries()).sort((a, b) => a[0] - b[0]);

  const innerX = 88;
  const innerW = W - 176;
  const startY = gridY + 68;
  const availH = gridH - 96;
  const rowH = Math.min(54, availH / Math.max(1, rows.length));
  const seatBoxH = Math.max(24, rowH - 8);
  const seatBoxW = isSleeper ? 120 : 112;

  rows.forEach(([, rowSeats], rIdx) => {
    const y = startY + rIdx * rowH;
    const left = rowSeats.filter((s) => s.seat.side === 'left').sort((a, b) => a.seat.colIndex - b.seat.colIndex);
    const right = rowSeats.filter((s) => s.seat.side === 'right').sort((a, b) => a.seat.colIndex - b.seat.colIndex);

    left.forEach((sr, i) => {
      const sx = innerX + i * (seatBoxW + 12);
      drawRoundedRect(ctx, sx, y, seatBoxW, seatBoxH, 8);
      ctx.fillStyle = SEAT_FILL[sr.category];
      ctx.fill();
      ctx.strokeStyle = SEAT_STROKE[sr.category];
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = SEAT_TEXT[sr.category];
      ctx.font = 'bold 14px monospace';
      ctx.fillText(sr.seat.id, sx + seatBoxW / 2 - ctx.measureText(sr.seat.id).width / 2, y + seatBoxH / 2 + 5);
    });

    right.forEach((sr, i) => {
      const sx = innerX + innerW - (right.length - i) * (seatBoxW + 12) + 12;
      drawRoundedRect(ctx, sx, y, seatBoxW, seatBoxH, 8);
      ctx.fillStyle = SEAT_FILL[sr.category];
      ctx.fill();
      ctx.strokeStyle = SEAT_STROKE[sr.category];
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = SEAT_TEXT[sr.category];
      ctx.font = 'bold 14px monospace';
      ctx.fillText(sr.seat.id, sx + seatBoxW / 2 - ctx.measureText(sr.seat.id).width / 2, y + seatBoxH / 2 + 5);
    });
  });

  // Booking Cheat Sheet Box
  const tipY = 898;
  drawRoundedRect(ctx, 36, tipY, W - 72, 134, 24);
  ctx.fillStyle = '#FDF2F8';
  ctx.fill();
  ctx.strokeStyle = '#F9A8D4';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = '#BE185D';
  ctx.font = 'bold 16px system-ui, -apple-system, sans-serif';
  ctx.fillText(`TOP SEATS: ${analysis.topRecommendedSeatIds.slice(0, 5).join(', ')}`, 64, tipY + 38);

  ctx.fillStyle = '#1F1221';
  ctx.font = '500 18px system-ui, -apple-system, sans-serif';
  const tipLines = wrapTextLines(ctx, analysis.bookingCheatSheet, W - 130, 2);
  tipLines.forEach((line, idx) => {
    ctx.fillText(line, 64, tipY + 74 + idx * 28);
  });

  // Footer watermark
  ctx.fillStyle = '#6B7280';
  ctx.font = '500 16px system-ui, -apple-system, sans-serif';
  ctx.fillText(
    'Generated by SunSeat · Route & astronomical solar estimates',
    36,
    H - 40
  );

  const safeSlug = `${fromName}-${toName}`.replace(/[^a-z0-9]+/gi, '-').toLowerCase();
  const fileName = `sunseat-${safeSlug}.png`;

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((b) => {
      if (b) resolve(b);
      else reject(new Error('Failed to encode PNG image'));
    }, 'image/png');
  });

  return { blob, fileName };
}
