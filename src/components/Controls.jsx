import React from 'react';
import { PARALLEL_ALGORITHMS } from '../algorithms';
import { WORKER_COLORS } from '../constants/theme';
import SettingsPopover from './SettingsPopover';
import {
  PlayIcon,
  PauseIcon,
  StepBackIcon,
  StepForwardIcon,
  ResetIcon,
  CodeBracketIcon,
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
  onOpenTheoryDrawer,
  onLoadClassicExample,
}) {
  const currentAlgoMeta =
    PARALLEL_ALGORITHMS[selectedAlgo] || PARALLEL_ALGORITHMS.mergesort;
  const safeTotal = Math.max(1, totalSteps || 1);

  return (
    <section className="shrink-0 bg-[#EFECE6] border-b-2 border-[#111111] px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-[#111111]">
      {/* Left group */}
      <div className="flex flex-wrap items-center gap-2">
        {/* 1. Algorithm selector */}
        <select
          aria-label="Seleccionar algoritmo paralelo"
          value={selectedAlgo}
          onChange={(e) => setSelectedAlgo(e.target.value)}
          className="border-2 border-[#111111] bg-[#FAF8F5] px-2.5 py-1.5 font-display text-xs font-bold uppercase text-[#111111] rounded-none focus:outline-none cursor-pointer"
        >
          {Object.values(PARALLEL_ALGORITHMS).map((algo) => (
            <option key={algo.id} value={algo.id}>
              {algo.name}
            </option>
          ))}
        </select>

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
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 border-2 border-[#111111] bg-[#FAF8F5] text-[#111111] font-mono text-xs font-bold rounded-none hover:bg-[#111111] hover:text-[#F4F1EA] transition-colors"
        >
          <CodeBracketIcon className="w-3.5 h-3.5" />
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
