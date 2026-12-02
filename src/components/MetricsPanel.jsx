import React from 'react';
import { PARALLEL_ALGORITHMS } from '../algorithms';
import { getWorkerColor, getWorkerTextColor } from '../constants/theme';
import { CodeBracketIcon, SigmaIcon } from './SwissIcons';

const STATE_LABELS = {
  idle: 'INACTIVO',
  comparing: 'COMP',
  swapping: 'SWAP',
  merging: 'MERGE',
  partitioning: 'PART',
};

export function AlgoTheoryDrawerContent({ selectedAlgo }) {
  const algo = PARALLEL_ALGORITHMS[selectedAlgo] || PARALLEL_ALGORITHMS.mergesort;

  const specs = [
    { label: 'Modelo Paralelo', val: algo.model },
    { label: 'Trabajo Secuencial T₁(n)', val: algo.work },
    { label: 'Lapso Crítico T∞(n)', val: algo.span },
    { label: 'Speedup Asintótico Sp', val: algo.speedup },
    { label: 'Eficiencia Ep', val: algo.efficiency },
    { label: 'Estabilidad', val: algo.stability },
  ];

  return (
    <div className="space-y-4">
      <div className="border-2 border-[#111111] bg-[#EFECE6] p-3">
        <div className="font-display text-[10px] font-bold uppercase tracking-wider text-[#57554F]">
          Resumen Técnico
        </div>
        <p className="text-xs text-[#111111] mt-1 leading-relaxed">{algo.description}</p>
      </div>

      <div className="border-2 border-[#111111] bg-[#FAF8F5]">
        <div className="px-3 py-1.5 bg-[#111111] text-[#F4F1EA] font-display text-[10px] font-bold uppercase tracking-wider">
          Especificación Teórica · Brent / PRAM
        </div>
        <table className="w-full border-collapse text-xs">
          <tbody>
            {specs.map((row, idx) => (
              <tr
                key={row.label}
                className={idx < specs.length - 1 ? 'border-b border-[#111111]' : ''}
              >
                <td className="px-3 py-2 text-[#57554F] font-medium">{row.label}</td>
                <td className="px-3 py-2 font-mono font-bold text-right text-[#111111]">
                  {row.val}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="border-2 border-[#111111] bg-[#FAF8F5]">
        <div className="px-3 py-1.5 bg-[#EFECE6] border-b-2 border-[#111111] font-display text-[10px] font-bold uppercase tracking-wider text-[#111111]">
          Principios de Arquitectura
        </div>
        <ul className="divide-y divide-[#111111] text-xs">
          {(algo.keyInsights || []).map((insight, idx) => (
            <li key={idx} className="px-3 py-2 flex items-start gap-2">
              <span className="font-mono text-[10px] font-bold px-1 bg-[#111111] text-[#F4F1EA] mt-0.5 shrink-0">
                0{idx + 1}
              </span>
              <span className="text-[#111111] leading-snug">{insight}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default function MetricsPanel({
  selectedAlgo,
  step,
  numWorkers,
  arraySize,
  onOpenCodeDrawer,
  onOpenTheoryDrawer,
}) {
  const algo = PARALLEL_ALGORITHMS[selectedAlgo] || PARALLEL_ALGORITHMS.mergesort;

  const activeWorkersArr = step?.activeWorkers || [];
  const activeCount = activeWorkersArr.filter((w) => w.state && w.state !== 'idle').length;
  const cpuUtil = numWorkers > 0 ? Math.round((activeCount / numWorkers) * 100) : 0;

  const spanVal = step?.metrics?.parallelDepth ?? step?.stepIndex ?? 0;
  const comparisons = step?.metrics?.totalComparisons ?? 0;
  const swaps = step?.metrics?.totalSwaps ?? 0;

  // Preserve exact estimated speedup & efficiency formulas
  let estSpeedup = numWorkers * 0.85;
  if (selectedAlgo === 'bitonic') {
    estSpeedup = Math.min(numWorkers, arraySize / 2);
  } else if (selectedAlgo === 'quicksort') {
    estSpeedup = Math.min(numWorkers, Math.log2(numWorkers + 1) * 1.5);
  }
  const efficiency = numWorkers > 0 ? Math.round((estSpeedup / numWorkers) * 100) : 0;

  const metricCells = [
    {
      label: 'Núcleos Activos',
      value: `${activeCount}/${numWorkers}`,
      sub: `${cpuUtil}% CPU`,
      accent: activeCount > 0 ? '#D9381E' : '#111111',
    },
    {
      label: 'Span T∞',
      value: `${spanVal}`,
      sub: 'profundidad',
      accent: '#1B4965',
    },
    {
      label: 'Comparaciones',
      value: `${comparisons}`,
      sub: 'ops totales',
      accent: '#111111',
    },
    {
      label: 'Intercambios',
      value: `${swaps}`,
      sub: 'swaps / escrit.',
      accent: '#111111',
    },
    {
      label: 'Speedup Sp',
      value: `${estSpeedup.toFixed(1)}×`,
      sub: `P=${numWorkers}`,
      accent: '#2A6F4E',
    },
    {
      label: 'Eficiencia Ep',
      value: `${efficiency}%`,
      sub: 'Sp / P',
      accent: efficiency >= 75 ? '#2A6F4E' : '#D99B26',
    },
  ];

  return (
    <aside className="lg:w-[272px] xl:w-[292px] shrink-0 bg-[#F4F1EA] flex flex-col justify-between min-h-0 overflow-y-auto lg:overflow-hidden">
      <div className="flex flex-col min-h-0">
        {/* Section Header */}
        <div className="px-3 py-2 bg-[#EFECE6] border-b-2 border-[#111111] flex items-center justify-between">
          <span className="font-display text-[11px] font-bold uppercase tracking-wider">
            Telemetría en Vivo
          </span>
          <span className="font-mono text-[10px] font-bold text-[#57554F]">
            N={arraySize} · P={numWorkers}
          </span>
        </div>

        {/* 2x3 Compact Exposed-Grid Metric Cells */}
        <div className="grid grid-cols-2 border-b-2 border-[#111111] bg-[#FAF8F5]">
          {metricCells.map((cell, idx) => (
            <div
              key={cell.label}
              className={[
                'p-2.5 flex flex-col justify-between',
                idx % 2 === 0 ? 'border-r border-[#111111]' : '',
                idx < 4 ? 'border-b border-[#111111]' : '',
              ].join(' ')}
            >
              <span className="font-display text-[9px] font-bold uppercase tracking-wider text-[#57554F]">
                {cell.label}
              </span>
              <span
                className="font-mono-num text-lg font-bold leading-tight mt-0.5"
                style={{ color: cell.accent }}
              >
                {cell.value}
              </span>
              <span className="font-mono text-[10px] text-[#57554F]">{cell.sub}</span>
            </div>
          ))}
        </div>

        {/* Worker Core State Matrix */}
        <div className="border-b-2 border-[#111111] p-2.5 bg-[#F4F1EA]">
          <div className="font-display text-[10px] font-bold uppercase tracking-wider text-[#57554F] mb-1.5">
            Estado de Hilos / Núcleos
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            {Array.from({ length: numWorkers }, (_, wid) => {
              const wObj = activeWorkersArr.find((w) => w.workerId === wid);
              const state = wObj?.state || 'idle';
              const isBusy = state !== 'idle';
              const ink = getWorkerColor(wid);
              const txtOnInk = getWorkerTextColor(wid);
              return (
                <div
                  key={wid}
                  className="flex items-center justify-between border border-[#111111] bg-[#FAF8F5] px-1.5 py-1 font-mono text-[10px]"
                >
                  <span
                    className="px-1 font-bold"
                    style={{ backgroundColor: ink, color: txtOnInk }}
                  >
                    P{wid}
                  </span>
                  <span
                    className={
                      isBusy ? 'font-bold text-[#111111]' : 'text-[#57554F]'
                    }
                  >
                    {STATE_LABELS[state] || state.toUpperCase()}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Ultra-compact Complexity Strip */}
        <div className="p-2.5 bg-[#FAF8F5] border-b-2 lg:border-b-0 border-[#111111] text-[11px]">
          <div className="font-display text-[10px] font-bold uppercase tracking-wider text-[#57554F] mb-1">
            Complejidad Asintótica
          </div>
          <div className="space-y-1 font-mono text-[11px]">
            <div className="flex justify-between gap-2">
              <span className="text-[#57554F]">Trabajo T₁</span>
              <span className="font-bold">{algo.work}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-[#57554F]">Lapso T∞</span>
              <span className="font-bold text-[#1B4965]">{algo.span}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-[#57554F]">Modelo</span>
              <span className="font-bold truncate max-w-[155px]" title={algo.model}>
                {algo.model}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Quick Drawer Triggers */}
      <div className="shrink-0 p-2.5 bg-[#EFECE6] border-t-2 border-[#111111] grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={onOpenCodeDrawer}
          className="inline-flex items-center justify-center gap-1.5 px-2 py-2 border-2 border-[#111111] bg-[#FAF8F5] shadow-brutal font-mono text-[11px] font-bold hover:bg-[#111111] hover:text-[#F4F1EA] transition-colors"
        >
          <CodeBracketIcon className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">Python</span>
        </button>
        <button
          type="button"
          onClick={onOpenTheoryDrawer}
          className="inline-flex items-center justify-center gap-1.5 px-2 py-2 border-2 border-[#111111] bg-[#FAF8F5] shadow-brutal font-mono text-[11px] font-bold hover:bg-[#111111] hover:text-[#F4F1EA] transition-colors"
        >
          <SigmaIcon className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">Teoría</span>
        </button>
      </div>
    </aside>
  );
}
