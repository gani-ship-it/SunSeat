import React, { Suspense, useMemo, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { ContactShadows, Html, OrbitControls, useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { Eye, Lock, RotateCcw, Unlock } from 'lucide-react';
import type { BusLayoutId, SeatCategory, SeatExposureResult } from '../types/journey';
import { normalizeBusLayoutId } from '../engine/busLayouts';
import { SeatMap2D } from './SeatMap2D';

interface Bus3DSceneProps {
  busLayout: BusLayoutId;
  seatResults: SeatExposureResult[];
  selectedSeatId: string | null;
  onSelectSeat: (seatId: string) => void;
  relativeSunAngleDeg: number;
  sunElevationDeg: number;
  isDaylight: boolean;
}

const SEAT_COLORS: Record<SeatCategory, string> = {
  recommended: '#10B981',
  moderate: '#F59E0B',
  high: '#EF4444',
  neutral: '#64748B',
};

function BusShellModel() {
  const { scene } = useGLTF('/models/bus-shell.glb');
  const cloned = useMemo(() => scene.clone(), [scene]);
  return <primitive object={cloned} />;
}

function SeatMesh({
  result,
  isSelected,
  onSelect,
}: {
  result: SeatExposureResult;
  isSelected: boolean;
  onSelect: (id: string) => void;
}) {
  const [hovered, setHovered] = useState(false);
  const { seat } = result;
  const color = SEAT_COLORS[result.category];
  const yBase = seat.y3d ?? 0.72;

  return (
    <group
      position={[seat.x3d, yBase, seat.z3d]}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(seat.id);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = 'auto';
      }}
    >
      {seat.isSleeper ? (
        <>
          {/* Full-length sleeper berth mattress */}
          <mesh position={[0, 0.1, 0]} castShadow receiveShadow>
            <boxGeometry args={[seat.side === 'right' ? 0.52 : 0.42, 0.13, 1.44]} />
            <meshStandardMaterial
              color={color}
              emissive={isSelected || hovered ? color : '#000000'}
              emissiveIntensity={isSelected ? 0.45 : hovered ? 0.25 : 0}
              roughness={0.5}
              metalness={0.05}
            />
          </mesh>
          {/* Pillow at head */}
          <mesh position={[0, 0.2, -0.53]} castShadow>
            <boxGeometry args={[seat.side === 'right' ? 0.42 : 0.34, 0.09, 0.26]} />
            <meshStandardMaterial color={isSelected ? '#FFFFFF' : '#FDF2F8'} roughness={0.65} />
          </mesh>
          {/* Side safety rail for upper deck */}
          {seat.deck === 'upper' && (
            <mesh position={[seat.side === 'left' ? 0.19 : -0.24, 0.22, 0]}>
              <boxGeometry args={[0.03, 0.12, 1.0]} />
              <meshStandardMaterial color="#FBCFE8" roughness={0.4} />
            </mesh>
          )}
        </>
      ) : (
        <>
          {/* Standard coach seat cushion */}
          <mesh position={[0, 0.14, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.39, 0.14, 0.42]} />
            <meshStandardMaterial
              color={color}
              emissive={isSelected || hovered ? color : '#000000'}
              emissiveIntensity={isSelected ? 0.45 : hovered ? 0.25 : 0}
              roughness={0.45}
              metalness={0.08}
            />
          </mesh>

          {/* Seat Backrest */}
          <mesh position={[0, 0.44, 0.16]} rotation={[-0.1, 0, 0]} castShadow>
            <boxGeometry args={[0.37, 0.52, 0.1]} />
            <meshStandardMaterial
              color={color}
              emissive={isSelected || hovered ? color : '#000000'}
              emissiveIntensity={isSelected ? 0.45 : hovered ? 0.25 : 0}
              roughness={0.5}
            />
          </mesh>

          {/* Headrest accent */}
          <mesh position={[0, 0.74, 0.17]}>
            <boxGeometry args={[0.26, 0.14, 0.08]} />
            <meshStandardMaterial color={isSelected ? '#FFFFFF' : '#FDF2F8'} roughness={0.6} />
          </mesh>
        </>
      )}

      {isSelected && (
        <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.26, 0.34, 24]} />
          <meshBasicMaterial color="#EC4899" side={THREE.DoubleSide} />
        </mesh>
      )}

      {(hovered || isSelected) && (
        <Html position={[0, seat.isSleeper ? 0.52 : 1.02, 0]} center distanceFactor={9} style={{ pointerEvents: 'none' }}>
          <div className="whitespace-nowrap rounded-lg border border-pink-400/40 bg-[#1F1221]/95 px-2.5 py-1 text-[11px] font-semibold text-white shadow-lg">
            {seat.isSleeper ? 'Berth' : 'Seat'} {seat.id}
            {seat.deck ? ` (${seat.deck})` : ''} · {result.adjustedExposureScore}% sun
          </div>
        </Html>
      )}
    </group>
  );
}

function SunIndicator3D({
  relativeSunAngleDeg,
  sunElevationDeg,
  isDaylight,
}: {
  relativeSunAngleDeg: number;
  sunElevationDeg: number;
  isDaylight: boolean;
}) {
  if (!isDaylight) return null;

  const relRad = (relativeSunAngleDeg * Math.PI) / 180;
  const elevRad = (Math.max(4, sunElevationDeg) * Math.PI) / 180;
  const radius = 8.5;
  const horiz = radius * Math.cos(elevRad);
  const sunX = Math.sin(relRad) * horiz;
  const sunZ = -Math.cos(relRad) * horiz;
  const sunY = Math.max(1.8, 1.5 + Math.sin(elevRad) * radius);

  return (
    <group>
      <directionalLight
        position={[sunX, sunY, sunZ]}
        intensity={2.4}
        color="#FDE68A"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />
      <mesh position={[sunX * 0.72, sunY * 0.85, sunZ * 0.72]}>
        <sphereGeometry args={[0.42, 20, 20]} />
        <meshBasicMaterial color="#FBBF24" />
      </mesh>
      <Html
        position={[sunX * 0.72, sunY * 0.85 + 0.7, sunZ * 0.72]}
        center
        style={{ pointerEvents: 'none' }}
      >
        <div className="rounded-full bg-amber-400 px-2 py-0.5 text-[10px] font-bold text-slate-950 shadow">
          SUN {Math.round(sunElevationDeg)}°
        </div>
      </Html>
    </group>
  );
}

class WebGLErrorBoundary extends React.Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { fallback: React.ReactNode; children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

export function Bus3DScene({
  busLayout,
  seatResults,
  selectedSeatId,
  onSelectSeat,
  relativeSunAngleDeg,
  sunElevationDeg,
  isDaylight,
}: Bus3DSceneProps) {
  const controlsRef = useRef<React.ComponentRef<typeof OrbitControls> | null>(null);
  const [viewMode, setViewMode] = useState<'3d' | '2d'>('3d');
  const [orbitEnabled, setOrbitEnabled] = useState<boolean>(true);
  const [deckFilter, setDeckFilter] = useState<'all' | 'lower' | 'upper'>('all');

  const isSleeper = normalizeBusLayoutId(busLayout) === 'sleeper-bus';
  const visibleSeats = useMemo(() => {
    if (!isSleeper || deckFilter === 'all') return seatResults;
    return seatResults.filter((sr) => (sr.seat.deck ?? 'lower') === deckFilter);
  }, [isSleeper, deckFilter, seatResults]);

  const setCameraPreset = (pos: [number, number, number], target: [number, number, number] = [0, 1.1, 0]) => {
    const ctrl = controlsRef.current;
    if (!ctrl) return;
    ctrl.object.position.set(...pos);
    ctrl.target.set(...target);
    ctrl.update();
  };

  if (viewMode === '2d') {
    return (
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-pink-800 dark:text-pink-200">
            Mobile-Friendly 2D Seat Grid
          </span>
          <button
            type="button"
            onClick={() => setViewMode('3d')}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-pink-200 bg-white px-3 py-1.5 text-xs font-semibold text-pink-700 hover:bg-pink-50 dark:border-pink-800 dark:bg-[#211224] dark:text-pink-200"
          >
            <Eye className="h-3.5 w-3.5" /> Switch to 3D Bus
          </button>
        </div>
        <SeatMap2D
          busLayout={busLayout}
          seatResults={seatResults}
          selectedSeatId={selectedSeatId}
          onSelectSeat={onSelectSeat}
        />
      </div>
    );
  }

  return (
    <WebGLErrorBoundary
      fallback={
        <SeatMap2D
          busLayout={busLayout}
          seatResults={seatResults}
          selectedSeatId={selectedSeatId}
          onSelectSeat={onSelectSeat}
        />
      }
    >
      <div className="overflow-hidden rounded-3xl border border-pink-200 bg-[#1D0F21] shadow-lg dark:border-pink-900/60">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-pink-900/50 bg-[#27142C] px-3 py-2.5 text-xs text-pink-50 sm:px-4">
          <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto">
            <button
              type="button"
              onClick={() => setCameraPreset([7.2, 6.0, -7.2])}
              className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-pink-950/80 px-2.5 py-1.5 font-medium hover:bg-pink-900"
            >
              <RotateCcw className="h-3 w-3" /> 3/4
            </button>
            <button
              type="button"
              onClick={() => setCameraPreset([0.01, 11.5, 0.01])}
              className="shrink-0 rounded-lg bg-pink-950/80 px-2.5 py-1.5 font-medium hover:bg-pink-900"
            >
              Top
            </button>
            <button
              type="button"
              onClick={() => setCameraPreset([-9.5, 3.2, 0])}
              className="shrink-0 rounded-lg bg-pink-950/80 px-2.5 py-1.5 font-medium hover:bg-pink-900"
            >
              Left
            </button>
            <button
              type="button"
              onClick={() => setCameraPreset([9.5, 3.2, 0])}
              className="shrink-0 rounded-lg bg-pink-950/80 px-2.5 py-1.5 font-medium hover:bg-pink-900"
            >
              Right
            </button>

            {isSleeper && (
              <div className="ml-1 inline-flex shrink-0 rounded-lg bg-[#1A0D1E] p-0.5">
                {(['all', 'lower', 'upper'] as const).map((deck) => (
                  <button
                    key={deck}
                    type="button"
                    onClick={() => setDeckFilter(deck)}
                    className={`rounded-md px-2 py-1 text-[11px] font-semibold capitalize ${
                      deckFilter === deck ? 'bg-pink-600 text-white' : 'text-pink-200/80'
                    }`}
                  >
                    {deck}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setOrbitEnabled((v) => !v)}
              className="inline-flex items-center gap-1 rounded-lg border border-pink-700/60 px-2.5 py-1.5 font-medium text-pink-200 hover:bg-pink-950 sm:hidden"
              title="Lock/unlock 3D rotation for easier page scrolling"
            >
              {orbitEnabled ? <Unlock className="h-3 w-3" /> : <Lock className="h-3 w-3" />}
              {orbitEnabled ? '3D' : 'Scroll'}
            </button>
            <button
              type="button"
              onClick={() => setViewMode('2d')}
              className="rounded-lg bg-pink-600 px-2.5 py-1.5 font-semibold text-white hover:bg-pink-500"
            >
              2D Grid
            </button>
          </div>
        </div>

        <div className="relative h-[340px] w-full sm:h-[460px]">
          <Canvas
            frameloop="demand"
            shadows
            dpr={[1, 1.75]}
            camera={{ position: [7.2, 6.0, -7.2], fov: 42, near: 0.1, far: 100 }}
          >
            <color attach="background" args={['#1A0D1E']} />
            <ambientLight intensity={0.8} />
            <hemisphereLight args={['#FDF2F8', '#27142C', 0.65]} />

            <SunIndicator3D
              relativeSunAngleDeg={relativeSunAngleDeg}
              sunElevationDeg={sunElevationDeg}
              isDaylight={isDaylight}
            />

            <Suspense fallback={null}>
              <BusShellModel />
              {visibleSeats.map((sr) => (
                <SeatMesh
                  key={sr.seat.id}
                  result={sr}
                  isSelected={selectedSeatId === sr.seat.id}
                  onSelect={onSelectSeat}
                />
              ))}
              <ContactShadows position={[0, 0.01, 0]} opacity={0.45} scale={18} blur={2} far={4} />
            </Suspense>

            <Html position={[0, 0.25, -6.3]} center style={{ pointerEvents: 'none' }}>
              <span className="rounded bg-pink-600 px-2 py-0.5 text-[10px] font-bold tracking-wider text-white uppercase">
                Front ↑
              </span>
            </Html>
            <Html position={[0, 0.25, 6.3]} center style={{ pointerEvents: 'none' }}>
              <span className="rounded bg-pink-950/90 px-2 py-0.5 text-[10px] font-bold tracking-wider text-pink-200 uppercase">
                Rear
              </span>
            </Html>
            <Html position={[-2.1, 0.25, 0]} center style={{ pointerEvents: 'none' }}>
              <span className="rounded bg-pink-950/90 px-2 py-0.5 text-[10px] font-bold tracking-wider text-pink-200 uppercase">
                Left
              </span>
            </Html>
            <Html position={[2.1, 0.25, 0]} center style={{ pointerEvents: 'none' }}>
              <span className="rounded bg-pink-950/90 px-2 py-0.5 text-[10px] font-bold tracking-wider text-pink-200 uppercase">
                Right
              </span>
            </Html>

            <OrbitControls
              ref={controlsRef}
              enabled={orbitEnabled}
              makeDefault
              target={[0, 1.1, 0]}
              minDistance={4.5}
              maxDistance={18}
              maxPolarAngle={Math.PI / 2.08}
            />
          </Canvas>

          <div className="pointer-events-none absolute right-2.5 bottom-2.5 left-2.5 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#140B16]/85 px-3 py-2 text-[11px] text-pink-100 backdrop-blur-sm">
            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
              <span className="flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-sm bg-emerald-500" /> Best
              </span>
              <span className="flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-sm bg-amber-500" /> Moderate
              </span>
              <span className="flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-sm bg-rose-500" /> Sunny
              </span>
              <span className="flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-sm bg-slate-500" /> Night
              </span>
            </div>
            <span className="text-[10px] text-pink-200/75">
              Tap {isSleeper ? 'berth' : 'seat'} to inspect · Drag to rotate
            </span>
          </div>
        </div>
      </div>
    </WebGLErrorBoundary>
  );
}

useGLTF.preload('/models/bus-shell.glb');
