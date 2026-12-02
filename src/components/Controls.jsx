import React, { useState, useEffect, useRef } from 'react';
import { PARALLEL_ALGORITHMS } from '../algorithms';
import { WORKER_COLORS } from '../constants/theme';
import SettingsPopover from './SettingsPopover';
import AlgorithmIcon from './AlgorithmIcon';
import {
  PlayIcon,
  PauseIcon,
  StepBackIcon,
  StepForwardIcon,
  ResetIcon,
  PythonLogoIcon,
  SigmaIcon,
} from './SwissIcons';

export { WORKER_COLORS };

export default function Controls({
  selectedAlgo,
  setSelectedAlgo,
  arraySize,
  setArraySize,
  numWorkers,
  setNumWorkers,
  distribution,
  setDistribution,
  isPlaying,
  setIsPlaying,
  currentStepIndex,
  totalSteps,
  onStepBack,
  onStepForward,
  onReset,
  onShuffle,
  speed,
  setSpeed,
  onOpenCodeDrawer,
  codeWindowOpen = false,
  onOpenTheoryDrawer,
  onLoadClassicExample,
}) {
  const currentAlgoMeta =
    PARALLEL_ALGORITHMS[selectedAlgo] || PARALLEL_ALGORITHMS.mergesort;
  const safeTotal = Math.max(1, totalSteps || 1);

  const [algoMenuOpen, setAlgoMenuOpen] = useState(false);
  const algoMenuRef = useRef(null);

  useEffect(() => {
    if (!algoMenuOpen) return;
    const handleClickOutside = (e) => {
      if (algoMenuRef.current && !algoMenuRef.current.contains(e.target)) {
        setAlgoMenuOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setAlgoMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [algoMenuOpen]);

  return (
    <section className="shrink-0 bg-[#EFECE6] border-b-2 border-[#111111] px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-[#111111]">
      {/* Left group */}
      <div className="flex flex-wrap items-center gap-2">
        {/* 1. Algorithm selector */}
        <div ref={algoMenuRef} className="relative">
          <button
            type="button"
            aria-label="Seleccionar algoritmo paralelo"
            aria-haspopup="listbox"
            aria-expanded={algoMenuOpen}
            onClick={() => setAlgoMenuOpen((prev) => !prev)}
            className="inline-flex items-center gap-2 border-2 border-[#111111] bg-[#FAF8F5] px-2.5 py-1.5 font-display text-xs font-bold uppercase text-[#111111] rounded-none hover:bg-[#EFECE6] focus:outline-none cursor-pointer"
          >
            <AlgorithmIcon algoId={selectedAlgo} className="w-4 h-4 shrink-0" />
            <span>{currentAlgoMeta.name}</span>
            <svg
              viewBox="0 0 12 12"
              fill="none"
              className={`w-3 h-3 shrink-0 transition-transform ${algoMenuOpen ? 'rotate-180' : ''}`}
              aria-hidden="true"
            >
              <path d="M2 4L6 8L10 4" stroke="currentColor" strokeWidth="2" strokeLinecap="square" />
            </svg>
          </button>

          {algoMenuOpen && (
            <ul
              role="listbox"
              aria-label="Algoritmos paralelos"
              className="absolute left-0 top-full mt-1 z-50 min-w-[240px] border-2 border-[#111111] bg-[#FAF8F5] shadow-brutal rounded-none"
            >
              {Object.values(PARALLEL_ALGORITHMS).map((algo, idx) => {
                const isSelected = algo.id === selectedAlgo;
                return (
                  <li
                    key={algo.id}
                    className={idx > 0 ? 'border-t border-[#111111]/20' : ''}
                  >
                    <button
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onClick={() => {
                        setSelectedAlgo(algo.id);
                        setAlgoMenuOpen(false);
                      }}
                      className={[
                        'w-full flex items-center gap-2 px-2.5 py-2 text-left font-display text-xs font-bold uppercase rounded-none transition-colors cursor-pointer',
                        isSelected
                          ? 'bg-[#111111] text-[#F4F1EA]'
                          : 'bg-[#FAF8F5] text-[#111111] hover:bg-[#EFECE6]',
                      ].join(' ')}
                    >
                      <AlgorithmIcon
                        algoId={algo.id}
                        className="w-4 h-4 shrink-0"
                        inverted={isSelected}
                      />
                      <span className="truncate">{algo.name}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* 2. Core count P segmented control */}
        <div
          className="inline-flex border-2 border-[#111111] bg-[#FAF8F5] rounded-none"
          role="group"
          aria-label="Número de núcleos P"
        >
          {[2, 4, 8].map((p, i) => {
            const active = numWorkers === p;
            return (
              <button
                key={p}
                type="button"
                onClick={() => setNumWorkers(p)}
                className={[
                  'px-2 py-1.5 font-mono text-xs font-bold rounded-none transition-colors',
                  i < 2 ? 'border-r border-[#111111]' : '',
                  active
                    ? 'bg-[#111111] text-[#F4F1EA]'
                    : 'bg-[#FAF8F5] text-[#111111] hover:bg-[#EFECE6]',
                ].join(' ')}
              >
                P={p}
              </button>
            );
          })}
        </div>

        {/* 3. Playback cluster */}
        <div className="inline-flex items-center gap-1">
          <button
            type="button"
            onClick={() => setIsPlaying(!isPlaying)}
            title="Reproducir o pausar (Espacio)"
            className={[
              'inline-flex items-center gap-1.5 px-3 py-1.5 border-2 border-[#111111] font-mono text-xs font-bold uppercase rounded-none transition-colors',
              isPlaying
                ? 'bg-[#D9381E] text-[#FAF8F5]'
                : 'bg-[#111111] text-[#F4F1EA] hover:bg-[#D9381E] hover:text-[#FAF8F5]',
            ].join(' ')}
          >
            {isPlaying ? (
              <PauseIcon className="w-3.5 h-3.5" />
            ) : (
              <PlayIcon className="w-3.5 h-3.5" />
            )}
            <span>{isPlaying ? 'Pausar' : 'Iniciar'}</span>
          </button>

          <button
            type="button"
            onClick={onStepBack}
            disabled={currentStepIndex <= 0}
            title="Paso anterior (Flecha Izq)"
            aria-label="Paso anterior"
            className="inline-flex items-center justify-center p-1.5 border-2 border-[#111111] bg-[#FAF8F5] text-[#111111] rounded-none hover:bg-[#111111] hover:text-[#F4F1EA] disabled:opacity-40 disabled:pointer-events-none transition-colors"
          >
            <StepBackIcon className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={onStepForward}
            disabled={currentStepIndex >= safeTotal - 1}
            title="Paso siguiente (Flecha Der)"
            aria-label="Paso siguiente"
            className="inline-flex items-center justify-center p-1.5 border-2 border-[#111111] bg-[#FAF8F5] text-[#111111] rounded-none hover:bg-[#111111] hover:text-[#F4F1EA] disabled:opacity-40 disabled:pointer-events-none transition-colors"
          >
            <StepForwardIcon className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={onReset}
            title="Reiniciar simulación (R)"
            aria-label="Reiniciar simulación"
            className="inline-flex items-center justify-center p-1.5 border-2 border-[#111111] bg-[#FAF8F5] text-[#111111] rounded-none hover:bg-[#111111] hover:text-[#F4F1EA] transition-colors"
          >
            <ResetIcon className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* 4. Step counter readout */}
        <div className="font-mono text-xs font-bold px-2 py-1 border border-[#111111] bg-[#FAF8F5] text-[#111111] rounded-none">
          Paso {currentStepIndex + 1}/{safeTotal}
        </div>

        {/* 5. Settings popover */}
        <SettingsPopover
          arraySize={arraySize}
          setArraySize={setArraySize}
          suitableSizes={currentAlgoMeta.suitableSizes}
          distribution={distribution}
          setDistribution={setDistribution}
          speed={speed}
          setSpeed={setSpeed}
          onShuffle={onShuffle}
          numWorkers={numWorkers}
          setNumWorkers={setNumWorkers}
          onLoadClassicExample={onLoadClassicExample}
        />
      </div>

      {/* Right group: Drawer Triggers */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onOpenCodeDrawer}
          aria-pressed={codeWindowOpen}
          className={[
            'inline-flex items-center gap-1.5 px-2.5 py-1.5 border-2 border-[#111111] font-mono text-xs font-bold rounded-none transition-colors',
            codeWindowOpen
              ? 'bg-[#111111] text-[#F4F1EA]'
              : 'bg-[#FAF8F5] text-[#111111] hover:bg-[#111111] hover:text-[#F4F1EA]',
          ].join(' ')}
        >
          <PythonLogoIcon className="w-4 h-4 shrink-0" />
          <span>Código Python</span>
        </button>

        <button
          type="button"
          onClick={onOpenTheoryDrawer}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 border-2 border-[#111111] bg-[#FAF8F5] text-[#111111] font-mono text-xs font-bold rounded-none hover:bg-[#111111] hover:text-[#F4F1EA] transition-colors"
        >
          <SigmaIcon className="w-3.5 h-3.5" />
          <span>Ficha Teórica</span>
        </button>
      </div>
    </section>
  );
}
