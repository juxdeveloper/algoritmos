import React, { useState, useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';
import { PARALLEL_ALGORITHMS } from '../algorithms';
import { getWorkerColor, SWISS_INKS } from '../constants/theme';
import { PlayIcon, PauseIcon, ResetIcon } from './SwissIcons';
import SettingsPopover from './SettingsPopover';
import AlgorithmIcon from './AlgorithmIcon';

const ALGO_ORDER = ['mergesort', 'quicksort', 'bucket', 'radix', 'samplesort', 'bitonic'];

const SHORT_NAMES = {
  mergesort: 'MergeSort',
  quicksort: 'QuickSort',
  bucket: 'Bucket Sort',
  radix: 'Radix Sort',
  samplesort: 'Sample Sort',
  bitonic: 'Bitonic Sort',
};

const SWISS_CONFETTI_COLORS = ['#D9381E', '#D99B26', '#1B4965', '#2A6F4E', '#111111'];

function getRankBadgeStyle(rank) {
  if (rank === 1) return { backgroundColor: SWISS_INKS.vermilion, color: SWISS_INKS.sheet };
  if (rank === 2) return { backgroundColor: SWISS_INKS.ochre, color: SWISS_INKS.ink };
  if (rank === 3) return { backgroundColor: SWISS_INKS.cobalt, color: SWISS_INKS.sheet };
  return { backgroundColor: SWISS_INKS.forest, color: SWISS_INKS.sheet };
}

function getGridClasses(count) {
  if (count <= 2) return 'grid-cols-1 lg:grid-cols-2 lg:h-full';
  if (count === 3) return 'grid-cols-1 md:grid-cols-3 lg:h-full';
  if (count === 4) return 'grid-cols-1 md:grid-cols-2 lg:grid-rows-2 lg:h-full';
  return 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 lg:grid-rows-2 lg:h-full';
}

export default function RaceArena() {
  const [arraySize, setArraySize] = useState(16);
  const [numWorkers, setNumWorkers] = useState(4);
  const [distribution, setDistribution] = useState('random');
  const [speed, setSpeed] = useState(1.5);

  const [selectedAlgos, setSelectedAlgos] = useState(ALGO_ORDER);

  const [initialData, setInitialData] = useState([]);
  const [raceStates, setRaceStates] = useState({});
  const [isPlaying, setIsPlaying] = useState(false);
  const [raceRankings, setRaceRankings] = useState([]);
  const timerRef = useRef(null);
  const confettiFiredRef = useRef(false);

  // Generate initial dataset based on distribution
  const generateData = (size, dist) => {
    let arr = [];
    if (dist === 'reversed') {
      arr = Array.from({ length: size }, (_, i) => size - i);
    } else if (dist === 'nearlySorted') {
      arr = Array.from({ length: size }, (_, i) => i + 1);
      for (let i = 0; i < Math.max(1, Math.floor(size * 0.15)); i++) {
        const a = Math.floor(Math.random() * size);
        const b = Math.floor(Math.random() * size);
        [arr[a], arr[b]] = [arr[b], arr[a]];
      }
    } else if (dist === 'duplicates') {
      arr = Array.from({ length: size }, () => Math.floor(Math.random() * 5) + 1);
    } else if (dist === 'alternating') {
      arr = Array.from({ length: size }, (_, i) => (i % 2 === 0 ? i * 2 + 5 : size * 2 - i * 2));
    } else {
      arr = Array.from({ length: size }, () => Math.floor(Math.random() * 95) + 5);
    }
    return arr;
  };

  // Initialize or reset race on the same dataset
  const initializeRace = (data) => {
    const dataToUse = data || initialData;
    const states = {};

    selectedAlgos.forEach((algoId) => {
      const algoDef = PARALLEL_ALGORITHMS[algoId];
      if (algoDef) {
        const steps = algoDef.generate(dataToUse, numWorkers);
        states[algoId] = {
          steps,
          currentIndex: 0,
          currentStep: steps[0],
          isFinished: false,
          finishRank: null,
          totalSteps: steps.length,
        };
      }
    });

    confettiFiredRef.current = false;
    setRaceStates(states);
    setRaceRankings([]);
  };

  // Re-generate fresh data
  const handleShuffle = () => {
    setIsPlaying(false);
    const newData = generateData(arraySize, distribution);
    setInitialData(newData);
    initializeRace(newData);
  };

  // Reset indices to 0 on the same dataset
  const handleReset = () => {
    setIsPlaying(false);
    initializeRace();
  };

  // Re-initialize when parameters change
  useEffect(() => {
    setIsPlaying(false);
    const data = generateData(arraySize, distribution);
    setInitialData(data);
    initializeRace(data);
  }, [arraySize, distribution, numWorkers, selectedAlgos]);

  // Synchronized tick loop
  useEffect(() => {
    if (!isPlaying) {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }

    const intervalMs = Math.max(25, Math.floor(350 / speed));

    timerRef.current = setInterval(() => {
      setRaceStates((prev) => {
        let allDone = true;
        const next = { ...prev };
        const finishedThisTick = [];

        for (const algoId of Object.keys(next)) {
          const racer = next[algoId];
          if (!racer.isFinished) {
            if (racer.currentIndex < racer.totalSteps - 1) {
              allDone = false;
              const nextIdx = racer.currentIndex + 1;
              next[algoId] = {
                ...racer,
                currentIndex: nextIdx,
                currentStep: racer.steps[nextIdx],
              };
            } else {
              finishedThisTick.push(algoId);
            }
          }
        }

        if (finishedThisTick.length > 0) {
          setRaceRankings((prevRank) => {
            const newRank = [...prevRank];
            finishedThisTick.forEach((id) => {
              if (!newRank.includes(id)) {
                newRank.push(id);
                next[id] = {
                  ...next[id],
                  isFinished: true,
                  finishRank: newRank.length,
                };
              }
            });
            if (newRank.length >= 1 && !confettiFiredRef.current) {
              confettiFiredRef.current = true;
              confetti({
                particleCount: 80,
                spread: 70,
                origin: { y: 0.6 },
                colors: SWISS_CONFETTI_COLORS,
              });
            }
            return newRank;
          });
        }

        if (allDone) {
          setIsPlaying(false);
        }

        return next;
      });
    }, intervalMs);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPlaying, speed]);

  const toggleAlgoSelection = (algoId) => {
    if (selectedAlgos.includes(algoId)) {
      if (selectedAlgos.length > 1) {
        setSelectedAlgos(selectedAlgos.filter((id) => id !== algoId));
      }
    } else {
      setSelectedAlgos(ALGO_ORDER.filter((id) => id === algoId || selectedAlgos.includes(id)));
    }
  };

  return (
    <div className="flex-1 min-h-0 flex flex-col overflow-hidden bg-[#F4F1EA]">
      {/* Top Bar */}
      <header className="shrink-0 bg-[#EFECE6] border-b-2 border-[#111111] px-3 py-2 flex flex-wrap items-center justify-between gap-2">
        {/* Left: Multi-toggle algorithm chips */}
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Algoritmos en pista">
          {ALGO_ORDER.map((algoId) => {
            const active = selectedAlgos.includes(algoId);
            const isOnlyActive = active && selectedAlgos.length === 1;
            return (
              <button
                key={algoId}
                type="button"
                onClick={() => toggleAlgoSelection(algoId)}
                aria-pressed={active}
                disabled={isOnlyActive}
                className={[
                  'inline-flex items-center gap-1.5 rounded-none px-2.5 py-1 font-mono text-[11px] font-bold uppercase tracking-tight transition-opacity',
                  active
                    ? 'bg-[#111111] text-[#F4F1EA] border-2 border-[#111111]'
                    : 'bg-[#FAF8F5] text-[#111111] border-2 border-[#111111] opacity-60 hover:opacity-100',
                  isOnlyActive ? 'cursor-not-allowed' : 'cursor-pointer',
                ].join(' ')}
              >
                <AlgorithmIcon algoId={algoId} className="w-3.5 h-3.5 shrink-0" inverted={active} />
                <span>{SHORT_NAMES[algoId] || PARALLEL_ALGORITHMS[algoId]?.name}</span>
              </button>
            );
          })}
        </div>

        {/* Right: Playback controls & Settings Popover */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsPlaying((prev) => !prev)}
            className={[
              'rounded-none inline-flex items-center gap-1.5 px-3 py-1.5 border-2 border-[#111111] font-mono text-xs font-bold uppercase transition-colors cursor-pointer',
              isPlaying
                ? 'bg-[#D9381E] text-[#FAF8F5]'
                : 'bg-[#111111] text-[#F4F1EA] hover:bg-[#D9381E] hover:text-[#FAF8F5]',
            ].join(' ')}
          >
            {isPlaying ? <PauseIcon className="w-3.5 h-3.5" /> : <PlayIcon className="w-3.5 h-3.5" />}
            <span>{isPlaying ? 'Pausar' : 'Iniciar Carrera'}</span>
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="rounded-none inline-flex items-center gap-1.5 px-2.5 py-1.5 border-2 border-[#111111] bg-[#FAF8F5] text-[#111111] font-mono text-xs font-bold uppercase hover:bg-[#111111] hover:text-[#F4F1EA] transition-colors cursor-pointer"
          >
            <ResetIcon className="w-3.5 h-3.5" />
            <span>Reiniciar</span>
          </button>

          <SettingsPopover
            showWorkersInPopover={true}
            align="right"
            arraySize={arraySize}
            setArraySize={setArraySize}
            suitableSizes={[8, 16, 32, 64]}
            numWorkers={numWorkers}
            setNumWorkers={setNumWorkers}
            distribution={distribution}
            setDistribution={setDistribution}
            speed={speed}
            setSpeed={setSpeed}
            onShuffle={handleShuffle}
          />
        </div>
      </header>

      {/* Main Stage */}
      <main className="flex-1 min-h-0 p-2.5 overflow-y-auto lg:overflow-hidden">
        <div className={`grid gap-2.5 ${getGridClasses(selectedAlgos.length)}`}>
          {selectedAlgos.map((algoId) => {
            const algo = PARALLEL_ALGORITHMS[algoId];
            const racer = raceStates[algoId];
            if (!algo || !racer) return null;

            const step = racer.currentStep || {};
            const currentArray = step.array || initialData;
            const maxVal = Math.max(...currentArray, 1);
            const totalSteps = racer.totalSteps || 1;
            const progressPct = Math.round((racer.currentIndex / Math.max(1, totalSteps - 1)) * 100);

            const comps = step.metrics?.totalComparisons || 0;
            const swaps = step.metrics?.totalSwaps || 0;
            const work = comps + swaps;
            const span = step.metrics?.parallelDepth ?? step.stepIndex ?? 0;
            const rank = raceRankings.indexOf(algoId) + 1;
            const isFinished = racer.isFinished || rank > 0;

            return (
              <article
                key={algoId}
                className="rounded-none border-2 border-[#111111] bg-[#FAF8F5] flex flex-col min-h-[210px] lg:min-h-0 overflow-hidden"
              >
                {/* 1. Card Header */}
                <div className="shrink-0 px-2.5 py-1.5 border-b-2 border-[#111111] bg-[#EFECE6] flex items-center justify-between gap-2">
                  <div className="min-w-0 flex items-center gap-1.5">
                    <AlgorithmIcon algoId={algoId} className="w-4 h-4 shrink-0" />
                    <h3 className="font-display text-xs font-bold uppercase truncate text-[#111111]">
                      {SHORT_NAMES[algoId] || algo.name}
                    </h3>
                    <span className="font-mono text-[10px] text-[#57554F] truncate">
                      {algo.model}
                    </span>
                  </div>

                  {rank > 0 ? (
                    <span
                      className="rounded-none shrink-0 px-1.5 py-0.5 border border-[#111111] font-mono text-[10px] font-bold uppercase"
                      style={getRankBadgeStyle(rank)}
                    >
                      #{rank}
                    </span>
                  ) : (
                    <span className="shrink-0 font-mono text-xs font-bold text-[#111111]">
                      {progressPct}%
                    </span>
                  )}
                </div>

                {/* 2. Horizontal Progress / Timeline Race Track */}
                <div className="shrink-0 px-2.5 pt-2 pb-1">
                  <div className="h-2.5 w-full border border-[#111111] bg-[#EFECE6] relative overflow-hidden rounded-none">
                    <div
                      className={[
                        'h-full transition-all duration-100 rounded-none',
                        isFinished ? 'bg-[#2A6F4E]' : 'bg-[#111111]',
                      ].join(' ')}
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                </div>

                {/* 3. Compact Classic Vertical Sorting Bars */}
                <div className="flex-1 min-h-[60px] px-2.5 py-1 flex items-end gap-[2px]">
                  {currentArray.map((v, i) => {
                    const heightPct = Math.max(8, Math.round((v / maxVal) * 100));
                    const isSwapping = step.swapsInStep?.some(([a, b]) => a === i || b === i);
                    const isComparing = step.comparisonsInStep?.some(([a, b]) => a === i || b === i);

                    const owner = step.activeWorkers?.find((w) => w.indices?.includes(i));
                    const workerIdx = owner
                      ? owner.workerId
                      : Math.floor((i * numWorkers) / Math.max(1, currentArray.length));

                    let barColor = getWorkerColor(workerIdx);
                    if (isFinished) {
                      barColor = SWISS_INKS.forest;
                    } else if (isSwapping) {
                      barColor = SWISS_INKS.vermilion;
                    } else if (isComparing) {
                      barColor = SWISS_INKS.ochre;
                    }

                    return (
                      <div
                        key={i}
                        className="flex-1 border border-[#111111] rounded-none"
                        style={{
                          height: `${heightPct}%`,
                          backgroundColor: barColor,
                        }}
                      />
                    );
                  })}
                </div>

                {/* 4. Concise Inline Telemetry Footer */}
                <footer className="shrink-0 border-t-2 border-[#111111] bg-[#F4F1EA] text-[10px] font-mono text-[#111111]">
                  <div className="grid grid-cols-4 divide-x divide-[#111111]">
                    <div className="px-2 py-1 truncate">
                      Paso {racer.currentIndex + 1}/{totalSteps}
                    </div>
                    <div className="px-2 py-1 truncate">
                      T₁ {work}
                    </div>
                    <div className="px-2 py-1 truncate">
                      T∞ {span}
                    </div>
                    <div className="px-2 py-1 truncate">
                      Comp {comps}
                    </div>
                  </div>
                  <div className="px-2.5 py-1 border-t border-[#111111] bg-[#FAF8F5] text-[10px] text-[#57554F] truncate">
                    {step.stageName || 'Listo para iniciar'}
                  </div>
                </footer>
              </article>
            );
          })}
        </div>
      </main>
    </div>
  );
}
