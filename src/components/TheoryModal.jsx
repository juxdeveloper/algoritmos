import React, { useState } from 'react';
import { PARALLEL_ALGORITHMS } from '../algorithms';
import SlideDrawer from './SlideDrawer';
import { SigmaIcon } from './SwissIcons';
import AlgorithmIcon from './AlgorithmIcon';

const OPTIMAL_CASES = {
  mergesort: 'Streaming paralelo en BD externas y memoria compartida.',
  quicksort: 'CPUs multinúcleo (memoria compartida / multiprocessing).',
  bucket: 'Motores analíticos SQL con datos de distribución uniforme.',
  radix: 'GPUs NVIDIA CUDA (CUB / Thrust) sin comparaciones.',
  samplesort: 'Clústeres HPC con memoria distribuida (MPI).',
  bitonic: 'FPGAs, ASICs y shaders de cómputo (HLSL / GLSL).'
};

const REFERENCE_TABS = [
  { id: 'brent', index: '01', label: 'Teorema de Brent' },
  { id: 'pram', index: '02', label: 'Taxonomía PRAM' },
  { id: 'zeroone', index: '03', label: 'Principio 0-1' },
  { id: 'arch', index: '04', label: 'Blelloch · MPI · Batcher' }
];

function BrentModule({ compact = false }) {
  return (
    <div className={compact ? 'grid grid-cols-1 lg:grid-cols-12 gap-3 items-center' : 'flex flex-col gap-2.5'}>
      <div className={compact ? 'lg:col-span-5' : ''}>
        <div className="bg-[#FAF8F5] border-2 border-[#111111] px-3 py-2 font-mono text-xs font-semibold text-[#111111] tracking-tight overflow-x-auto whitespace-nowrap">
          T₁ / p  ≤  T_p  ≤  (T₁ − T∞) / p + T∞  ≤  T₁ / p + T∞
        </div>
      </div>
      <ul className={`${compact ? 'lg:col-span-7 grid grid-cols-1 md:grid-cols-3 gap-2' : 'flex flex-col gap-1.5'} text-[11px] leading-snug text-[#111111]`}>
        <li className="border-l-2 border-[#1B4965] pl-2">
          <span className="font-mono font-semibold text-[#1B4965]">T₁</span>: Trabajo total (operaciones secuenciales acumuladas).
        </li>
        <li className="border-l-2 border-[#D9381E] pl-2">
          <span className="font-mono font-semibold text-[#D9381E]">T∞</span>: Lapso o camino crítico con procesadores infinitos.
        </li>
        <li className="border-l-2 border-[#2A6F4E] pl-2">
          <span className="font-mono font-semibold text-[#2A6F4E]">Cota voraz</span>: Garantía de tiempo en <span className="font-mono">p</span> núcleos ideales.
        </li>
      </ul>
    </div>
  );
}

function PramModule({ compact = false }) {
  const items = [
    {
      code: 'EREW',
      accent: 'border-[#1B4965] text-[#1B4965]',
      text: 'Lectura/escritura exclusiva; sin conflictos (ej. Bitonic / Batcher).'
    },
    {
      code: 'CREW',
      accent: 'border-[#2A6F4E] text-[#2A6F4E]',
      text: 'Lectura concurrente, escritura exclusiva (ej. MergeSort, QuickSort).'
    },
    {
      code: 'CRCW',
      accent: 'border-[#D99B26] text-[#D99B26]',
      text: 'Lectura/escritura concurrente (Common, Arbitrary, Priority).'
    }
  ];

  return (
    <div className={`grid grid-cols-1 ${compact ? 'md:grid-cols-3' : 'gap-2'} gap-2.5`}>
      {items.map((item) => (
        <div
          key={item.code}
          className={`bg-[#FAF8F5] border border-[#111111] border-l-4 ${item.accent.split(' ')[0]} px-2.5 py-1.5`}
        >
          <span className={`font-mono text-[11px] font-bold uppercase tracking-wider ${item.accent.split(' ')[1]}`}>
            {item.code}
          </span>
          <p className="text-[11px] leading-snug text-[#111111] mt-0.5">{item.text}</p>
        </div>
      ))}
    </div>
  );
}

function ZeroOneModule({ compact = false }) {
  return (
    <div className={compact ? 'grid grid-cols-1 lg:grid-cols-12 gap-3 items-center' : 'flex flex-col gap-2.5'}>
      <div className={compact ? 'lg:col-span-5' : ''}>
        <div className="bg-[#FAF8F5] border-2 border-[#111111] px-3 py-2 font-mono text-xs font-semibold text-[#111111] tracking-tight overflow-x-auto whitespace-nowrap">
          ∀ x ∈ &#123;0, 1&#125;ⁿ ordenable  ⇒  ∀ x ∈ ℝⁿ ordenable
        </div>
      </div>
      <ul className={`${compact ? 'lg:col-span-7 grid grid-cols-1 md:grid-cols-2 gap-2.5' : 'flex flex-col gap-1.5'} text-[11px] leading-snug text-[#111111]`}>
        <li className="border-l-2 border-[#D99B26] pl-2">
          <span className="font-mono font-semibold text-[#111111]">Data-oblivious</span>: Válido para redes de comparadores fijas (Bitonic).
        </li>
        <li className="border-l-2 border-[#1B4965] pl-2">
          <span className="font-mono font-semibold text-[#1B4965]">Reducción</span>: Simplifica la verificación de <span className="font-mono">n!</span> a <span className="font-mono">2ⁿ</span> casos binarios.
        </li>
      </ul>
    </div>
  );
}

function ArchModule({ compact = false }) {
  const items = [
    {
      title: 'Blelloch (Radix)',
      accent: 'border-[#1B4965] text-[#1B4965]',
      text: 'Prefix Scan en 2 fases (Up/Down-sweep) en O(log n) para scatter sin locks.'
    },
    {
      title: 'MPI (Sample Sort)',
      accent: 'border-[#2A6F4E] text-[#2A6F4E]',
      text: 'Muestreo regular de p−1 splitters + intercambio All-to-All balanceado.'
    },
    {
      title: 'Batcher (Bitonic)',
      accent: 'border-[#D9381E] text-[#D9381E]',
      text: 'Red alambrada sin saltos condicionales; cero fallos de predicción en GPU.'
    }
  ];

  return (
    <div className={`grid grid-cols-1 ${compact ? 'md:grid-cols-3' : 'gap-2'} gap-2.5`}>
      {items.map((item) => (
        <div
          key={item.title}
          className={`bg-[#FAF8F5] border border-[#111111] border-l-4 ${item.accent.split(' ')[0]} px-2.5 py-1.5`}
        >
          <span className={`font-display text-[11px] font-bold uppercase tracking-wider ${item.accent.split(' ')[1]}`}>
            {item.title}
          </span>
          <p className="text-[11px] leading-snug text-[#111111] mt-0.5">{item.text}</p>
        </div>
      ))}
    </div>
  );
}

export default function TheoryModal() {
  const [activeRef, setActiveRef] = useState('brent');
  const [drawerOpen, setDrawerOpen] = useState(false);

  const allAlgos = Object.values(PARALLEL_ALGORITHMS);

  return (
    <div className="flex-1 min-h-0 flex flex-col overflow-y-auto lg:overflow-hidden bg-[#FAF8F5] text-[#111111]">
      {/* 1. Top Strip */}
      <div className="shrink-0 bg-[#EFECE6] border-b-2 border-[#111111] px-4 py-2 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="shrink-0 px-1.5 py-0.5 bg-[#111111] text-[#F4F1EA] font-mono text-[10px] font-bold uppercase tracking-widest">
            TAB 04
          </span>
          <h2 className="font-display text-xs font-bold uppercase tracking-wider text-[#111111] truncate">
            ESPECIFICACIÓN COMPARATIVA · 6 ALGORITMOS PARALELOS
          </h2>
        </div>

        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          className="shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#FAF8F5] border border-[#111111] font-display text-[11px] font-bold uppercase tracking-wider text-[#111111] hover:bg-[#111111] hover:text-[#F4F1EA] transition-colors cursor-pointer"
        >
          <SigmaIcon className="w-3.5 h-3.5" />
          <span>Ficha Completa</span>
        </button>
      </div>

      {/* 2. Primary Viewport — 6-Algorithm Comparative Matrix */}
      <div className="flex-1 min-h-0 overflow-x-auto lg:overflow-y-hidden flex flex-col justify-center bg-[#FAF8F5] px-4 py-2">
        <div className="w-full border-2 border-[#111111] bg-[#FAF8F5]">
          <table className="w-full min-w-[920px] border-collapse text-left">
            <thead>
              <tr className="bg-[#111111] text-[#F4F1EA] font-display text-[10px] uppercase tracking-wider">
                <th className="px-3 py-2 border-r border-[#F4F1EA]/20">Algoritmo</th>
                <th className="px-3 py-2 border-r border-[#F4F1EA]/20">Modelo</th>
                <th className="px-3 py-2 border-r border-[#F4F1EA]/20">Trabajo T₁</th>
                <th className="px-3 py-2 border-r border-[#F4F1EA]/20">Lapso T∞</th>
                <th className="px-3 py-2 border-r border-[#F4F1EA]/20">Speedup</th>
                <th className="px-3 py-2 border-r border-[#F4F1EA]/20">Eficiencia</th>
                <th className="px-3 py-2 border-r border-[#F4F1EA]/20">Estabilidad</th>
                <th className="px-3 py-2">Caso Óptimo</th>
              </tr>
            </thead>
            <tbody>
              {allAlgos.map((algo, idx) => {
                const isStable = algo.stability.startsWith('Estable');
                const isConditionalStable = isStable && algo.stability !== 'Estable';
                const rowBg = idx % 2 === 0 ? 'bg-[#FAF8F5]' : 'bg-[#F4F1EA]';

                return (
                  <tr
                    key={algo.id}
                    className={`${rowBg} hover:bg-[#EFECE6] border-b border-[#111111] last:border-b-0 transition-colors`}
                  >
                    <td className="px-3 py-2.5 border-r border-[#111111]/20 align-middle">
                      <div className="flex items-center gap-2.5">
                        <AlgorithmIcon algoId={algo.id} className="w-5 h-5 shrink-0" />
                        <div className="min-w-0">
                          <div className="font-display text-xs font-bold text-[#111111] leading-tight">
                            {algo.name}
                          </div>
                          <div className="font-mono text-[10px] text-[#111111]/65 leading-tight mt-0.5">
                            {algo.subtitle}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-2.5 border-r border-[#111111]/20 text-[11px] font-medium text-[#1B4965] align-middle">
                      {algo.model}
                    </td>
                    <td className="px-3 py-2.5 border-r border-[#111111]/20 font-mono text-[11px] font-semibold text-[#111111] whitespace-nowrap align-middle">
                      {algo.work}
                    </td>
                    <td className="px-3 py-2.5 border-r border-[#111111]/20 font-mono text-[11px] font-semibold text-[#D9381E] whitespace-nowrap align-middle">
                      {algo.span}
                    </td>
                    <td className="px-3 py-2.5 border-r border-[#111111]/20 font-mono text-[11px] font-semibold text-[#2A6F4E] whitespace-nowrap align-middle">
                      {algo.speedup}
                    </td>
                    <td className="px-3 py-2.5 border-r border-[#111111]/20 font-mono text-[11px] font-semibold text-[#1B4965] whitespace-nowrap align-middle">
                      {algo.efficiency}
                    </td>
                    <td className="px-3 py-2.5 border-r border-[#111111]/20 align-middle whitespace-nowrap">
                      <span
                        title={algo.stability}
                        className={`inline-block px-1.5 py-0.5 border font-mono text-[10px] font-bold uppercase tracking-wider ${
                          isStable
                            ? 'border-[#2A6F4E] text-[#2A6F4E] bg-[#FAF8F5]'
                            : 'border-[#D9381E] text-[#D9381E] bg-[#FAF8F5]'
                        }`}
                      >
                        {isStable ? (isConditionalStable ? 'Estable*' : 'Estable') : 'Inestable'}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-[11px] leading-snug text-[#111111] align-middle">
                      {OPTIMAL_CASES[algo.id]}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. Bottom Compact Micro-Reference Strip */}
      <div className="shrink-0 border-t-2 border-[#111111] bg-[#EFECE6]">
        <div
          className="flex flex-wrap items-stretch border-b border-[#111111] bg-[#F4F1EA]"
          role="tablist"
          aria-label="Referencia teórica compacta"
        >
          {REFERENCE_TABS.map((tab) => {
            const active = activeRef === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveRef(tab.id)}
                className={`px-3.5 py-1.5 border-r border-[#111111] font-display text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5 transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#111111] text-[#F4F1EA]'
                    : 'bg-[#F4F1EA] text-[#111111] hover:bg-[#EFECE6]'
                }`}
              >
                <span className={`font-mono text-[10px] ${active ? 'text-[#D99B26]' : 'text-[#D9381E]'}`}>
                  {tab.index}
                </span>
                <span>{tab.label}</span>
              </button>
            );
          })}
          <div className="hidden xl:flex flex-1 items-center justify-end px-3 font-mono text-[10px] text-[#111111]/65 uppercase tracking-wider">
            * Bucket Sort: estable con sub-algoritmo estable
          </div>
        </div>

        <div className="px-4 py-2.5 bg-[#EFECE6]" role="tabpanel">
          {activeRef === 'brent' && <BrentModule compact />}
          {activeRef === 'pram' && <PramModule compact />}
          {activeRef === 'zeroone' && <ZeroOneModule compact />}
          {activeRef === 'arch' && <ArchModule compact />}
        </div>
      </div>

      {/* SlideDrawer — Ficha Teórica Completa (all 4 modules) */}
      <SlideDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title="Ficha Teórica Completa"
        subtitle="Modelos PRAM · Teorema de Brent · Principio 0-1 · Arquitecturas"
      >
        <div className="flex flex-col gap-4">
          <section className="border-2 border-[#111111] bg-[#F4F1EA] p-3">
            <div className="flex items-center gap-2 mb-2 pb-1.5 border-b border-[#111111]">
              <span className="font-mono text-[10px] font-bold bg-[#111111] text-[#F4F1EA] px-1.5 py-0.5">01</span>
              <h4 className="font-display text-xs font-bold uppercase tracking-wider text-[#111111]">
                Teorema de Brent
              </h4>
            </div>
            <BrentModule />
          </section>

          <section className="border-2 border-[#111111] bg-[#F4F1EA] p-3">
            <div className="flex items-center gap-2 mb-2 pb-1.5 border-b border-[#111111]">
              <span className="font-mono text-[10px] font-bold bg-[#111111] text-[#F4F1EA] px-1.5 py-0.5">02</span>
              <h4 className="font-display text-xs font-bold uppercase tracking-wider text-[#111111]">
                Taxonomía PRAM
              </h4>
            </div>
            <PramModule />
          </section>

          <section className="border-2 border-[#111111] bg-[#F4F1EA] p-3">
            <div className="flex items-center gap-2 mb-2 pb-1.5 border-b border-[#111111]">
              <span className="font-mono text-[10px] font-bold bg-[#111111] text-[#F4F1EA] px-1.5 py-0.5">03</span>
              <h4 className="font-display text-xs font-bold uppercase tracking-wider text-[#111111]">
                Principio 0-1 (Knuth)
              </h4>
            </div>
            <ZeroOneModule />
          </section>

          <section className="border-2 border-[#111111] bg-[#F4F1EA] p-3">
            <div className="flex items-center gap-2 mb-2 pb-1.5 border-b border-[#111111]">
              <span className="font-mono text-[10px] font-bold bg-[#111111] text-[#F4F1EA] px-1.5 py-0.5">04</span>
              <h4 className="font-display text-xs font-bold uppercase tracking-wider text-[#111111]">
                Blelloch · MPI · Batcher
              </h4>
            </div>
            <ArchModule />
          </section>
        </div>
      </SlideDrawer>
    </div>
  );
}
