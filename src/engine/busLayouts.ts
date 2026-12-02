import type { BusLayoutConfig, BusLayoutId, BusSeatDef, SeatDeck } from '../types/journey';

/**
 * Coordinates match public/models/bus-shell.glb:
 * Bus width: ~2.5m (X from -1.25 left to +1.25 right)
 * Bus passenger cabin Z: from -4.2 (row 1 front) to +4.8 (rear)
 */
function buildNormalSeats(): BusSeatDef[] {
  const rows = 10;
  const seats: BusSeatDef[] = [];
  const zStart = -3.85;
  const zEnd = 4.65;
  const rowStep = (zEnd - zStart) / (rows - 1);

  const leftCols = [
    { letter: 'A', role: 'window' as const, lateralNorm: -1.0, x3d: -0.92 },
    { letter: 'B', role: 'aisle' as const, lateralNorm: -0.45, x3d: -0.46 },
  ];
  const rightCols = [
    { letter: 'C', role: 'aisle' as const, lateralNorm: 0.45, x3d: 0.46 },
    { letter: 'D', role: 'window' as const, lateralNorm: 1.0, x3d: 0.92 },
  ];

  for (let r = 0; r < rows; r++) {
    const rowNum = r + 1;
    const z3d = Number((zStart + r * rowStep).toFixed(3));

    leftCols.forEach((col, idx) => {
      seats.push({
        id: `${rowNum}${col.letter}`,
        row: rowNum,
        colIndex: idx,
        side: 'left',
        role: col.role,
        lateralNorm: col.lateralNorm,
        x3d: col.x3d,
        y3d: 0.72,
        z3d,
        isFrontRow: rowNum === 1,
        isSleeper: false,
      });
    });

    rightCols.forEach((col, idx) => {
      seats.push({
        id: `${rowNum}${col.letter}`,
        row: rowNum,
        colIndex: leftCols.length + idx,
        side: 'right',
        role: col.role,
        lateralNorm: col.lateralNorm,
        x3d: col.x3d,
        y3d: 0.72,
        z3d,
        isFrontRow: rowNum === 1,
        isSleeper: false,
      });
    });
  }
  return seats;
}

function buildSleeperBerths(): BusSeatDef[] {
  const bays = 5;
  const seats: BusSeatDef[] = [];
  const zStart = -3.35;
  const zEnd = 4.05;
  const bayStep = (zEnd - zStart) / (bays - 1);

  const decks: Array<{ deck: SeatDeck; prefix: string; y3d: number }> = [
    { deck: 'lower', prefix: 'L', y3d: 0.74 },
    { deck: 'upper', prefix: 'U', y3d: 1.56 },
  ];

  const leftCols = [
    { letter: 'A', role: 'window' as const, lateralNorm: -1.0, x3d: -0.9 },
    { letter: 'B', role: 'aisle' as const, lateralNorm: -0.42, x3d: -0.4 },
  ];
  const rightCols = [{ letter: 'C', role: 'window' as const, lateralNorm: 1.0, x3d: 0.85 }];

  decks.forEach(({ deck, prefix, y3d }) => {
    for (let r = 0; r < bays; r++) {
      const bayNum = r + 1;
      const z3d = Number((zStart + r * bayStep).toFixed(3));

      leftCols.forEach((col, idx) => {
        seats.push({
          id: `${prefix}${bayNum}${col.letter}`,
          row: bayNum,
          colIndex: idx,
          side: 'left',
          role: col.role,
          lateralNorm: col.lateralNorm,
          x3d: col.x3d,
          y3d,
          z3d,
          isFrontRow: bayNum === 1,
          isSleeper: true,
          deck,
        });
      });

      rightCols.forEach((col, idx) => {
        seats.push({
          id: `${prefix}${bayNum}${col.letter}`,
          row: bayNum,
          colIndex: leftCols.length + idx,
          side: 'right',
          role: col.role,
          lateralNorm: col.lateralNorm,
          x3d: col.x3d,
          y3d,
          z3d,
          isFrontRow: bayNum === 1,
          isSleeper: true,
          deck,
        });
      });
    }
  });

  return seats;
}

export const BUS_LAYOUTS: Record<BusLayoutId, BusLayoutConfig> = {
  'normal-bus': {
    id: 'normal-bus',
    name: 'Normal Bus',
    subtitle: '40 seats · Daily & regular seater coach (2+2)',
    rows: 10,
    seatsPerRowLabel: '2 Left + Aisle + 2 Right',
    seats: buildNormalSeats(),
  },
  'sleeper-bus': {
    id: 'sleeper-bus',
    name: 'Sleeper Bus',
    subtitle: '30 berths · Long-distance 2+1 (Lower & Upper deck)',
    rows: 5,
    seatsPerRowLabel: '2 Left + Aisle + 1 Right · Lower & Upper',
    seats: buildSleeperBerths(),
  },
};

export function normalizeBusLayoutId(raw?: string | null): BusLayoutId {
  if (raw === 'sleeper-bus' || raw === '2+1-sleeper') return 'sleeper-bus';
  return 'normal-bus';
}

export function getBusLayout(id: BusLayoutId | string): BusLayoutConfig {
  return BUS_LAYOUTS[normalizeBusLayoutId(id)];
}
