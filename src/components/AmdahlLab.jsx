import React, { useState } from 'react';
import SlideDrawer from './SlideDrawer';
import { LockGilIcon } from './SwissIcons';

const GIL_SECTIONS = {
  gil: {
    id: 'gil',
    tabLabel: '01 GIL & Hilos',
    title: '01 · GIL & Hilos en CPython',
    accent: '#D9381E',
    bullets: [
      'CPython usa un mutex global (GIL): solo un hilo ejecuta bytecode a la vez.',
      'En ordenamiento CPU-bound, threading agrega contención y resulta más lento que ejecución serial.',
    ],
    drawerBullets: [
      'El GIL protege el conteo de referencias interno de CPython mediante exclusión mutua.',
      'Múltiples hilos compiten por el mismo cerrojo en comparaciones e intercambios intensivos.',
      'El cambio de contexto sin paralelismo real degrada el rendimiento respecto al código secuencial.',
    ],
  },
  mp: {
    id: 'mp',
    tabLabel: '02 Multiprocessing',
    title: '02 · Multiprocessing & ProcessPoolExecutor',
    accent: '#2A6F4E',
    bullets: [
      'multiprocessing crea procesos aislados, cada uno con intérprete, memoria y GIL propios.',
      'ProcessPoolExecutor explota núcleos físicos reales sin colisión de cerrojos en tareas intensivas.',
    ],
    drawerBullets: [
      'Cada proceso hijo ejecuta su propio intérprete CPython en un núcleo físico independiente.',
      'El espacio de memoria virtual separado elimina la contención por el GIL global.',
      'Ideal para particiones grandes de MergeSort, QuickSort o SampleSort en múltiples cores.',
    ],
  },
  ipc: {
    id: 'ipc',
    tabLabel: '03 Umbral IPC',
    title: '03 · Costo IPC & Umbral Secuencial',
    accent: '#D99B26',
    bullets: [
      'Transferir subarreglos exige serialización pickle y copias IPC entre procesos del sistema.',
      'Si N < 10 000, el overhead supera la ganancia; aplicar QuickSort serial inmediato.',
    ],
    drawerBullets: [
      'Enviar listas por pipes o colas implica serialización (pickle) y llamadas al kernel.',
      'Crear procesos para subarreglos pequeños infla κ y desploma la eficiencia E(p).',
      'Regla práctica (Tarea 6 EDA II): usar corte secuencial cuando len(arr) < 10_000.',
    ],
  },
};

export default function AmdahlLab() {
  const [parallelFraction, setParallelFraction] = useState(0.85);
  const [numCores, setNumCores] = useState(8);
  const [overhead, setOverhead] = useState(0.02);
  const [gilTab, setGilTab] = useState('gil');
  const [gilDrawerOpen, setGilDrawerOpen] = useState(false);

  // Exact mathematical model
  const S_serial = 1 - parallelFraction;
  const speedupAmdahl =
    1 / (S_serial + parallelFraction / numCores + overhead * ((numCores - 1) / numCores));
  const maxTheoreticalSpeedup = 1 / S_serial;
  const efficiency = (speedupAmdahl / numCores) * 100;
  const gustafsonSpeedup = numCores - S_serial * (numCores - 1);
  const karpFlatt =
    numCores > 1 ? (1 / speedupAmdahl - 1 / numCores) / (1 - 1 / numCores) : S_serial;

  // Responsive SVG geometry (viewBox 640x245)
  const svgWidth = 640;
  const svgHeight = 245;
  const padLeft = 48;
  const padRight = 22;
  const padTop = 18;
  const padBottom = 28;
  const chartW = svgWidth - padLeft - padRight;
  const chartH = svgHeight - padTop - padBottom;

  const rawYMax = Math.max(
    10,
    speedupAmdahl * 1.25,
    maxTheoreticalSpeedup <= 64 ? maxTheoreticalSpeedup * 1.2 : 32
  );
  const maxPlotY = Math.min(68, Math.ceil(rawYMax / 2) * 2);

  const scaleX = (c) => padLeft + ((c - 1) / 63) * chartW;
  const scaleY = (s) => padTop + chartH - (Math.min(Math.max(s, 0), maxPlotY) / maxPlotY) * chartH;

  const amdahlPoints = [];
  for (let c = 1; c <= 64; c++) {
    const s = 1 / (S_serial + parallelFraction / c + overhead * ((c - 1) / c));
    amdahlPoints.push(`${scaleX(c).toFixed(1)},${scaleY(s).toFixed(1)}`);
  }

  const idealEnd = Math.min(64, maxPlotY);
  const opX = scaleX(numCores);
  const opY = scaleY(speedupAmdahl);
  const labelAnchorLeft = numCores > 46;
  const opLabelX = labelAnchorLeft ? opX - 10 : opX + 10;
  const opLabelY = Math.max(padTop + 12, opY - 9);

  const activeSection = GIL_SECTIONS[gilTab];

  return (
    <div className="flex-1 min-h-0 flex flex-col lg:flex-row overflow-y-auto lg:overflow-hidden bg-[#F4F1EA] text-[#111111]">
      {/* Left Column: Parameters, 2x2 Metrics & GIL Drawer Trigger */}
      <aside className="lg:w-[320px] xl:w-[345px] shrink-0 border-b-2 lg:border-b-0 lg:border-r-2 border-[#111111] bg-[#EFECE6] p-3 flex flex-col justify-between gap-3">
        <div className="flex flex-col gap-3">
          <div className="pb-2 border-b-2 border-[#111111] flex items-center justify-between">
            <h2 className="font-display text-xs font-bold uppercase tracking-wider text-[#111111]">
              PARÁMETROS DE ESCALABILIDAD
            </h2>
            <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 bg-[#111111] text-[#F4F1EA]">
              TAB 03
            </span>
          </div>

          {/* Slider 1: Parallel Fraction P */}
          <div className="flex flex-col gap-1">
            <div className="flex items-baseline justify-between gap-2">
              <label
                htmlFor="amdahl-p-slider"
                className="font-sans text-[11px] font-bold uppercase tracking-wide text-[#111111]"
              >
                Fracción Paralelizable (P)
              </label>
              <span className="font-mono text-xs font-bold text-[#1B4965]">
                {(parallelFraction * 100).toFixed(1)}%
              </span>
            </div>
            <input
              id="amdahl-p-slider"
              type="range"
              min="0.5"
              max="0.999"
              step="0.005"
              value={parallelFraction}
              onChange={(e) => setParallelFraction(Number(e.target.value))}
              className="swiss-slider w-full"
            />
            <div className="flex items-center justify-between font-mono text-[10px] text-[#57554F]">
              <span>50%</span>
              <span className="font-bold text-[#D9381E]">
                α = {(S_serial * 100).toFixed(1)}% serial
              </span>
              <span>99.9%</span>
            </div>
          </div>

          {/* Slider 2: Number of Cores p */}
          <div className="flex flex-col gap-1">
            <div className="flex items-baseline justify-between gap-2">
              <label
                htmlFor="amdahl-cores-slider"
                className="font-sans text-[11px] font-bold uppercase tracking-wide text-[#111111]"
              >
                Núcleos (p)
              </label>
              <span className="font-mono text-xs font-bold text-[#111111]">
                {numCores} cores
              </span>
            </div>
            <input
              id="amdahl-cores-slider"
              type="range"
              min="1"
              max="64"
              step="1"
              value={numCores}
              onChange={(e) => setNumCores(Number(e.target.value))}
              className="swiss-slider w-full"
            />
            <div className="flex items-center justify-between font-mono text-[10px] text-[#57554F]">
              <span>1 core</span>
              <span>16</span>
              <span>32</span>
              <span>64 cores</span>
            </div>
          </div>

          {/* Slider 3: IPC Overhead k */}
          <div className="flex flex-col gap-1">
            <div className="flex items-baseline justify-between gap-2">
              <label
                htmlFor="amdahl-kappa-slider"
                className="font-sans text-[11px] font-bold uppercase tracking-wide text-[#111111]"
              >
                Sobrecarga IPC (κ)
              </label>
              <span className="font-mono text-xs font-bold text-[#D99B26]">
                {(overhead * 100).toFixed(1)}%
              </span>
            </div>
            <input
              id="amdahl-kappa-slider"
              type="range"
              min="0"
              max="0.1"
              step="0.005"
              value={overhead}
              onChange={(e) => setOverhead(Number(e.target.value))}
              className="swiss-slider w-full"
            />
            <div className="flex items-center justify-between font-mono text-[10px] text-[#57554F]">
              <span>0.0% PRAM</span>
              <span>5.0% IPC</span>
              <span>10.0%</span>
            </div>
          </div>

          {/* Compact 2x2 Metric Grid */}
          <div className="grid grid-cols-2 border-2 border-[#111111] bg-[#FAF8F5]">
            <div className="p-2.5 border-r-2 border-b-2 border-[#111111]">
              <div className="font-mono text-[10px] uppercase tracking-wider text-[#57554F]">
                Speedup Real
              </div>
              <div className="font-mono text-lg font-bold leading-tight mt-0.5 text-[#1B4965]">
                {speedupAmdahl.toFixed(2)}×
              </div>
            </div>
            <div className="p-2.5 border-b-2 border-[#111111]">
              <div className="font-mono text-[10px] uppercase tracking-wider text-[#57554F]">
                Límite Amdahl
              </div>
              <div className="font-mono text-lg font-bold leading-tight mt-0.5 text-[#D9381E]">
                {maxTheoreticalSpeedup.toFixed(1)}×
              </div>
            </div>
            <div className="p-2.5 border-r-2 border-[#111111]">
              <div className="font-mono text-[10px] uppercase tracking-wider text-[#57554F]">
                Eficiencia (Ep)
              </div>
              <div className="font-mono text-lg font-bold leading-tight mt-0.5 text-[#2A6F4E]">
                {efficiency.toFixed(1)}%
              </div>
            </div>
            <div className="p-2.5">
              <div className="font-mono text-[10px] uppercase tracking-wider text-[#57554F]">
                Karp-Flatt (e)
              </div>
              <div className="font-mono text-lg font-bold leading-tight mt-0.5 text-[#111111]">
                {karpFlatt.toFixed(3)}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Drawer Trigger */}
        <button
          type="button"
          onClick={() => setGilDrawerOpen(true)}
          className="w-full py-2 px-3 border-2 border-[#111111] bg-[#FAF8F5] shadow-brutal hover:bg-[#111111] hover:text-[#F4F1EA] font-mono text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <LockGilIcon className="w-4 h-4 shrink-0" />
          <span>[ Python GIL &amp; IPC ]</span>
        </button>
      </aside>

      {/* Right Main Stage */}
      <section className="flex-1 min-w-0 min-h-0 flex flex-col bg-[#FAF8F5]">
        {/* Top: High-Contrast Swiss Technical SVG Plot */}
        <div className="flex-1 min-h-[210px] p-3 flex flex-col">
          <div className="shrink-0 flex flex-wrap items-center justify-between gap-2 mb-2 pb-1.5 border-b border-[#111111]/25">
            <h3 className="font-display text-xs font-bold uppercase tracking-wider text-[#111111]">
              CURVA DE ESCALABILIDAD · SPEEDUP S(p) VS NÚCLEOS (1–64)
            </h3>
            <div className="flex flex-wrap items-center gap-3 font-mono text-[10px] font-bold">
              <span className="inline-flex items-center gap-1.5 text-[#111111]">
                <span className="inline-block w-4 h-0.5 bg-[#111111]" />
                Speedup Real
              </span>
              <span className="inline-flex items-center gap-1.5 text-[#57554F]">
                <span className="inline-block w-4 border-t-2 border-dashed border-[#57554F]" />
                Lineal Ideal
              </span>
              <span className="inline-flex items-center gap-1.5 text-[#D9381E]">
                <span className="inline-block w-4 border-t-2 border-dashed border-[#D9381E]" />
                Límite Amdahl
              </span>
            </div>
          </div>

          <div className="flex-1 min-h-0 flex items-center justify-center">
            <svg
              viewBox={`0 0 ${svgWidth} ${svgHeight}`}
              className="w-full h-full max-h-[380px]"
              role="img"
              aria-label="Gráfica técnica de Speedup de Amdahl frente al número de núcleos"
            >
              {/* Archival Plot Background */}
              <rect
                x={padLeft}
                y={padTop}
                width={chartW}
                height={chartH}
                fill="#F4F1EA"
              />

              {/* Horizontal Gridlines & Y-Axis Ticks */}
              {[0, 0.25, 0.5, 0.75, 1].map((pct, idx) => {
                const y = padTop + chartH * (1 - pct);
                const val = (pct * maxPlotY).toFixed(0);
                return (
                  <g key={idx}>
                    <line
                      x1={padLeft}
                      y1={y}
                      x2={svgWidth - padRight}
                      y2={y}
                      stroke={pct === 0 ? '#111111' : '#D8D4CA'}
                      strokeWidth={pct === 0 ? '1.5' : '1'}
                    />
                    <text
                      x={padLeft - 7}
                      y={y + 3.5}
                      fill="#111111"
                      fontSize="10"
                      textAnchor="end"
                      fontFamily="monospace"
                      fontWeight="600"
                    >
                      {val}×
                    </text>
                  </g>
                );
              })}

              {/* Vertical Gridlines & X-Axis Ticks */}
              {[1, 8, 16, 24, 32, 48, 64].map((core) => {
                const x = scaleX(core);
                return (
                  <g key={core}>
                    <line
                      x1={x}
                      y1={padTop}
                      x2={x}
                      y2={padTop + chartH}
                      stroke={core === 1 ? '#111111' : '#D8D4CA'}
                      strokeWidth={core === 1 ? '1.5' : '1'}
                    />
                    <text
                      x={x}
                      y={svgHeight - 9}
                      fill="#111111"
                      fontSize="10"
                      textAnchor="middle"
                      fontFamily="monospace"
                      fontWeight="600"
                    >
                      {core}p
                    </text>
                  </g>
                );
              })}

              {/* Stark Plot Frame Axes */}
              <rect
                x={padLeft}
                y={padTop}
                width={chartW}
                height={chartH}
                fill="none"
                stroke="#111111"
                strokeWidth="1.5"
              />

              {/* Ideal Linear Curve S = c */}
              <line
                x1={scaleX(1)}
                y1={scaleY(1)}
                x2={scaleX(idealEnd)}
                y2={scaleY(idealEnd)}
                stroke="#57554F"
                strokeWidth="1.5"
                strokeDasharray="5,4"
              />

              {/* Vermilion Horizontal Asymptote: Max Theoretical Speedup */}
              {maxTheoreticalSpeedup <= maxPlotY ? (
                <g>
                  <line
                    x1={padLeft}
                    y1={scaleY(maxTheoreticalSpeedup)}
                    x2={svgWidth - padRight}
                    y2={scaleY(maxTheoreticalSpeedup)}
                    stroke="#D9381E"
                    strokeWidth="1.5"
                    strokeDasharray="6,4"
                  />
                  <text
                    x={svgWidth - padRight - 6}
                    y={Math.max(padTop + 11, scaleY(maxTheoreticalSpeedup) - 5)}
                    fill="#D9381E"
                    fontSize="10"
                    textAnchor="end"
                    fontFamily="monospace"
                    fontWeight="700"
                  >
                    Límite {maxTheoreticalSpeedup.toFixed(1)}×
                  </text>
                </g>
              ) : (
                <text
                  x={svgWidth - padRight - 6}
                  y={padTop + 12}
                  fill="#D9381E"
                  fontSize="10"
                  textAnchor="end"
                  fontFamily="monospace"
                  fontWeight="700"
                >
                  ↑ Límite {maxTheoreticalSpeedup.toFixed(1)}×
                </text>
              )}

              {/* Solid Real Speedup Curve */}
              <polyline
                points={amdahlPoints.join(' ')}
                fill="none"
                stroke="#111111"
                strokeWidth="2.5"
              />

              {/* Crosshairs for Active Operating Point */}
              <line
                x1={opX}
                y1={opY}
                x2={opX}
                y2={padTop + chartH}
                stroke="#D9381E"
                strokeWidth="1.25"
                strokeDasharray="3,3"
              />
              <line
                x1={padLeft}
                y1={opY}
                x2={opX}
                y2={opY}
                stroke="#D9381E"
                strokeWidth="1.25"
                strokeDasharray="3,3"
              />

              {/* Active Operating Point Vermilion Square Marker */}
              <rect
                x={opX - 4.5}
                y={opY - 4.5}
                width="9"
                height="9"
                fill="#D9381E"
                stroke="#111111"
                strokeWidth="1.5"
              />

              {/* Active Operating Point Crisp Monospace Badge */}
              <g transform={`translate(${labelAnchorLeft ? opX - 102 : opX + 10}, ${Math.min(padTop + chartH - 22, opY + 6)})`}>
                <rect
                  x="0"
                  y="0"
                  width="92"
                  height="18"
                  fill="#FAF8F5"
                  stroke="#111111"
                  strokeWidth="1.25"
                />
                <text
                  x="46"
                  y="12.5"
                  fill="#111111"
                  fontSize="10"
                  textAnchor="middle"
                  fontFamily="monospace"
                  fontWeight="700"
                >
                  ({numCores}c, {speedupAmdahl.toFixed(2)}×)
                </text>
              </g>
            </svg>
          </div>
        </div>

        {/* Middle: Side-by-Side Compact Formula Blocks */}
        <div className="shrink-0 border-t-2 border-[#111111] grid grid-cols-1 md:grid-cols-2 bg-[#F4F1EA]">
          <div className="p-2.5 md:border-r-2 border-b-2 md:border-b-0 border-[#111111] flex flex-col gap-1">
            <div className="flex items-center justify-between gap-2">
              <span className="font-display text-[11px] font-bold uppercase tracking-wider text-[#111111]">
                Ley de Amdahl{' '}
                <span className="font-mono font-normal text-[#57554F]">(Tamaño fijo)</span>
              </span>
              <span className="font-mono text-xs font-bold text-[#1B4965]">
                S_A({numCores}) = {speedupAmdahl.toFixed(2)}×
              </span>
            </div>
            <div className="font-mono text-[11px] px-2 py-1 bg-[#FAF8F5] border border-[#111111] text-[#111111]">
              S(p) = 1 / ((1 − P) + P/p + κ(p−1)/p)
            </div>
          </div>

          <div className="p-2.5 flex flex-col gap-1">
            <div className="flex items-center justify-between gap-2">
              <span className="font-display text-[11px] font-bold uppercase tracking-wider text-[#111111]">
                Ley de Gustafson{' '}
                <span className="font-mono font-normal text-[#57554F]">(Carga escalable)</span>
              </span>
              <span className="font-mono text-xs font-bold text-[#2A6F4E]">
                S_G({numCores}) = {gustafsonSpeedup.toFixed(2)}×
              </span>
            </div>
            <div className="font-mono text-[11px] px-2 py-1 bg-[#FAF8F5] border border-[#111111] text-[#111111]">
              S_G(p) = p − α(p − 1)
            </div>
          </div>
        </div>

        {/* Bottom: Compact Interactive 3-Tab Micro-Strip */}
        <div className="shrink-0 border-t-2 border-[#111111] bg-[#EFECE6]">
          <div className="flex border-b border-[#111111]">
            {Object.values(GIL_SECTIONS).map((sec, index) => {
              const isActive = gilTab === sec.id;
              return (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => setGilTab(sec.id)}
                  className={`flex-1 py-1.5 px-2 font-mono text-[11px] font-bold uppercase tracking-wide transition-colors cursor-pointer ${
                    index > 0 ? 'border-l border-[#111111]' : ''
                  } ${
                    isActive
                      ? 'bg-[#111111] text-[#F4F1EA]'
                      : 'bg-[#EFECE6] text-[#111111] hover:bg-[#FAF8F5]'
                  }`}
                >
                  {sec.tabLabel}
                </button>
              );
            })}
          </div>

          <div className="px-3 py-2 bg-[#FAF8F5] flex flex-col gap-1">
            {activeSection.bullets.map((bullet, idx) => (
              <div
                key={idx}
                className="flex items-start gap-2 font-sans text-xs leading-snug text-[#111111]"
              >
                <span
                  className="mt-1.5 w-1.5 h-1.5 shrink-0"
                  style={{ backgroundColor: activeSection.accent }}
                />
                <span>{bullet}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Slide-Over Drawer: Python GIL & IPC Technical Reference */}
      <SlideDrawer
        open={gilDrawerOpen}
        onClose={() => setGilDrawerOpen(false)}
        title="Python GIL, Multiprocessing & Umbral IPC"
        subtitle="Referencia técnica · Tarea 6 EDA II"
      >
        <div className="flex flex-col gap-4">
          {Object.values(GIL_SECTIONS).map((sec) => (
            <div
              key={sec.id}
              className="border-2 border-[#111111] bg-[#F4F1EA] p-3 flex flex-col gap-2"
            >
              <div className="flex items-center gap-2 pb-1.5 border-b border-[#111111]/30">
                <span
                  className="w-2.5 h-2.5 shrink-0"
                  style={{ backgroundColor: sec.accent }}
                />
                <h4 className="font-display text-xs font-bold uppercase tracking-wider text-[#111111]">
                  {sec.title}
                </h4>
              </div>
              <ul className="flex flex-col gap-1.5">
                {sec.drawerBullets.map((item, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-2 font-sans text-xs leading-relaxed text-[#111111]"
                  >
                    <span className="font-mono font-bold text-[#57554F]">▪</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          {/* Python Threshold Rule Block */}
          <div className="border-2 border-[#111111] bg-[#111111] text-[#F4F1EA] p-3 flex flex-col gap-2">
            <div className="flex items-center justify-between border-b border-[#F4F1EA]/25 pb-1.5">
              <span className="font-display text-xs font-bold uppercase tracking-wider text-[#D99B26]">
                REGLA DE CORTE · TAREA 6 EDA II
              </span>
              <span className="font-mono text-[10px] text-[#EFECE6]/80">
                umbral = 10_000
              </span>
            </div>
            <pre className="font-mono text-[11px] leading-relaxed overflow-x-auto text-[#FAF8F5]">
{`UMBRAL_SERIAL = 10_000  # elementos

def quicksort_paralelo(arr, pool):
    if len(arr) < UMBRAL_SERIAL:
        return quicksort_serial(arr)  # evita pickle/IPC
    # particionar y despachar subproblemas al ProcessPoolExecutor`}
            </pre>
          </div>
        </div>
      </SlideDrawer>
    </div>
  );
}
