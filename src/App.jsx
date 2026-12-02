import React, { useState, useEffect, useRef, useCallback } from 'react';
import Header from './components/Header';
import Controls from './components/Controls';
import MergeSortTree from './components/MergeSortTree';
import BucketSortBins from './components/BucketSortBins';
import QuickSortVisualizer from './components/QuickSortVisualizer';
import RadixVisualizer from './components/RadixVisualizer';
import SampleSortVisualizer from './components/SampleSortVisualizer';
import BitonicVisualizer from './components/BitonicVisualizer';
import AlgorithmIcon from './components/AlgorithmIcon';
import { GitHubLogoIcon } from './components/SwissIcons';
import MetricsPanel, { AlgoTheoryDrawerContent } from './components/MetricsPanel';
import FloatingCodeWindow from './components/FloatingCodeWindow';
import SlideDrawer from './components/SlideDrawer';
import RaceArena from './components/RaceArena';
import AmdahlLab from './components/AmdahlLab';
import TheoryModal from './components/TheoryModal';
import { PARALLEL_ALGORITHMS } from './algorithms';
import { getWorkerColor, getWorkerTextColor } from './constants/theme';

const CLASSIC_EXAMPLES = {
  bitonic: { data: [27, 32, 18, 24, 22, 4, 43, 30], size: 8, workers: null },
  quicksort: { data: [8, 3, 1, 7, 5, 2, 9], size: 7, workers: 2 },
  radix: { data: [42, 15, 82, 31, 95, 21, 65, 12], size: 8, workers: 2 },
  samplesort: { data: [7, 1, 5, 3, 8, 2, 6, 4], size: 8, workers: 2 },
};

export default function App() {
  const [activeTab, setActiveTab] = useState('simulator'); // 'simulator' | 'race' | 'amdahl' | 'theory'

  // Simulator state
  const [selectedAlgo, setSelectedAlgo] = useState('mergesort');
  const [arraySize, setArraySize] = useState(16);
  const [numWorkers, setNumWorkers] = useState(4);
  const [distribution, setDistribution] = useState('random');
  const [speed, setSpeed] = useState(1.5);
  const [isPlaying, setIsPlaying] = useState(false);

  // Progressive disclosure drawers
  const [codeDrawerOpen, setCodeDrawerOpen] = useState(false);
  const [theoryDrawerOpen, setTheoryDrawerOpen] = useState(false);

  // Generated animation steps
  const [steps, setSteps] = useState([]);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);

  // Timer ref for playback
  const playbackTimerRef = useRef(null);
  const pendingCustomRunRef = useRef(null);

  // Helper to generate initial data
  const generateInitialData = useCallback((size, dist) => {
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
      arr = Array.from({ length: size }, () => Math.floor(Math.random() * 6) + 1);
    } else if (dist === 'alternating') {
      arr = Array.from({ length: size }, (_, i) => (i % 2 === 0 ? i * 2 + 5 : size * 2 - i * 2));
    } else {
      arr = Array.from({ length: size }, () => Math.floor(Math.random() * 95) + 5);
    }
    return arr;
  }, []);

  // Re-generate steps when algorithm, size, workers, or distribution changes
  const regenerateSteps = useCallback((customData = null) => {
    const algoDef = PARALLEL_ALGORITHMS[selectedAlgo] || PARALLEL_ALGORITHMS.mergesort;
    const pending = pendingCustomRunRef.current;

    let validSize = arraySize;
    const isPendingSize = !customData && pending && pending.size === arraySize;
    const isCustomSize = customData && customData.length === arraySize;
    if (!isPendingSize && !isCustomSize && !algoDef.suitableSizes.includes(validSize)) {
      validSize = algoDef.defaultSize || algoDef.suitableSizes[0];
      setArraySize(validSize);
    }

    let data = null;
    if (customData) {
      pendingCustomRunRef.current = null;
      data = customData;
    } else if (pending) {
      const sizeMatches = pending.size === validSize;
      const workersMatches = pending.workers == null || pending.workers === numWorkers;
      if (sizeMatches && workersMatches) {
        data = pending.data;
        pendingCustomRunRef.current = null;
      }
    }

    if (!data) {
      data = generateInitialData(validSize, distribution);
    }

    try {
      const generated = algoDef.generate(data, numWorkers);
      setSteps(generated);
      setCurrentStepIndex(0);
      setIsPlaying(false);
    } catch (err) {
      console.error('Error generating algorithm steps:', err);
    }
  }, [selectedAlgo, arraySize, numWorkers, distribution, generateInitialData]);

  // Handle algorithm switch
  const handleSelectAlgo = (newAlgoId) => {
    pendingCustomRunRef.current = null;
    setSelectedAlgo(newAlgoId);
    const newAlgoDef = PARALLEL_ALGORITHMS[newAlgoId];
    if (newAlgoDef?.hasBitonicView || newAlgoDef?.hasGuidedView) {
      setArraySize(newAlgoDef.defaultSize || 8);
      return;
    }
    if (newAlgoDef && !newAlgoDef.suitableSizes.includes(arraySize)) {
      setArraySize(newAlgoDef.defaultSize || 16);
    }
  };

  useEffect(() => {
    regenerateSteps();
  }, [selectedAlgo, arraySize, numWorkers, distribution]);

  // Playback timer loop
  useEffect(() => {
    if (!isPlaying) {
      if (playbackTimerRef.current) clearInterval(playbackTimerRef.current);
      return;
    }

    const intervalMs = Math.max(30, Math.floor(400 / speed));
    playbackTimerRef.current = setInterval(() => {
      setCurrentStepIndex((prev) => {
        if (prev < steps.length - 1) {
          return prev + 1;
        } else {
          setIsPlaying(false);
          return prev;
        }
      });
    }, intervalMs);

    return () => {
      if (playbackTimerRef.current) clearInterval(playbackTimerRef.current);
    };
  }, [isPlaying, speed, steps.length]);

  // Step navigation controls
  const handleStepBack = () => {
    setIsPlaying(false);
    setCurrentStepIndex((prev) => Math.max(0, prev - 1));
  };

  const handleStepForward = () => {
    setIsPlaying(false);
    setCurrentStepIndex((prev) => Math.min(steps.length - 1, prev + 1));
  };

  const handleReset = () => {
    setIsPlaying(false);
    setCurrentStepIndex(0);
  };

  const handleSelectStep = (idx) => {
    setIsPlaying(false);
    setCurrentStepIndex(Math.max(0, Math.min(steps.length - 1, idx)));
  };

  const handleShuffle = () => {
    pendingCustomRunRef.current = null;
    setIsPlaying(false);
    const newData = generateInitialData(arraySize, distribution);
    regenerateSteps(newData);
  };

  const handleLoadClassicExample = (algoId = selectedAlgo) => {
    const preset = CLASSIC_EXAMPLES[algoId];
    if (!preset) return;
    setIsPlaying(false);
    const needSizeChange = preset.size !== arraySize;
    const needWorkersChange = preset.workers != null && preset.workers !== numWorkers;
    if (needSizeChange || needWorkersChange) {
      pendingCustomRunRef.current = preset;
      if (needSizeChange) setArraySize(preset.size);
      if (needWorkersChange) setNumWorkers(preset.workers);
    } else {
      regenerateSteps(preset.data);
    }
  };

  // Keyboard navigation shortcuts (active on simulator tab)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (activeTab !== 'simulator') return;
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;

      if (e.code === 'Space') {
        e.preventDefault();
        setIsPlaying((p) => !p);
      } else if (e.code === 'ArrowRight') {
        e.preventDefault();
        handleStepForward();
      } else if (e.code === 'ArrowLeft') {
        e.preventDefault();
        handleStepBack();
      } else if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        handleReset();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeTab, steps.length]);

  const currentStep = steps[currentStepIndex] || null;
  const currentAlgoDef = PARALLEL_ALGORITHMS[selectedAlgo] || PARALLEL_ALGORITHMS.mergesort;
  const hasClassicPreset = Boolean(CLASSIC_EXAMPLES[selectedAlgo]);

  return (
    <div className="min-h-screen overflow-y-auto lg:h-screen lg:overflow-hidden flex flex-col bg-[#F4F1EA] text-[#111111]">
      {/* Top Structural Navigation Bar */}
      <Header activeTab={activeTab} setActiveTab={setActiveTab} />

      {/* TAB 01 — SIMULADOR PRINCIPAL */}
      {activeTab === 'simulator' && (
        <main className="flex-1 min-h-0 flex flex-col overflow-hidden">
          {/* Decluttered Control Strip */}
          <Controls
            selectedAlgo={selectedAlgo}
            setSelectedAlgo={handleSelectAlgo}
            arraySize={arraySize}
            setArraySize={setArraySize}
            numWorkers={numWorkers}
            setNumWorkers={setNumWorkers}
            distribution={distribution}
            setDistribution={setDistribution}
            isPlaying={isPlaying}
            setIsPlaying={setIsPlaying}
            currentStepIndex={currentStepIndex}
            totalSteps={steps.length || 1}
            onStepBack={handleStepBack}
            onStepForward={handleStepForward}
            onReset={handleReset}
            onShuffle={handleShuffle}
            speed={speed}
            setSpeed={setSpeed}
            onOpenCodeDrawer={() => setCodeDrawerOpen((o) => !o)}
            codeWindowOpen={codeDrawerOpen}
            onOpenTheoryDrawer={() => setTheoryDrawerOpen(true)}
            onLoadClassicExample={
              hasClassicPreset ? () => handleLoadClassicExample(selectedAlgo) : null
            }
          />

          {/* Main Workspace: ~75% Stage + Compact Telemetry Column */}
          <div className="flex-1 min-h-0 flex flex-col lg:flex-row overflow-y-auto lg:overflow-hidden">
            {/* Primary Visualizer Stage */}
            <section className="flex-1 min-w-0 min-h-[420px] lg:min-h-0 flex flex-col bg-[#FAF8F5] border-b-2 lg:border-b-0 lg:border-r-2 border-[#111111] overflow-hidden">
              {/* Stage Sub-Header */}
              <div className="shrink-0 px-3 py-2 bg-[#FAF8F5] border-b-2 border-[#111111] flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <AlgorithmIcon algoId={selectedAlgo} className="w-5 h-5 shrink-0" />
                  <h2 className="font-display text-xs sm:text-sm font-bold uppercase tracking-tight truncate">
                    {currentAlgoDef.name}
                  </h2>
                  <span className="hidden sm:inline font-mono text-[11px] text-[#57554F] truncate">
                    / {currentAlgoDef.subtitle}
                  </span>
                </div>

                <div className="flex items-center gap-1.5 flex-wrap">
                  {currentStep?.barriers && (
                    <span className="px-1.5 py-0.5 bg-[#D9381E] text-[#FAF8F5] font-mono text-[10px] font-bold uppercase">
                      Barrera Sync
                    </span>
                  )}
                  <div className="flex items-center gap-1">
                    {Array.from({ length: numWorkers }, (_, w) => (
                      <span
                        key={w}
                        className="px-1.5 py-0.5 font-mono text-[10px] font-bold border border-[#111111]"
                        style={{
                          backgroundColor: getWorkerColor(w),
                          color: getWorkerTextColor(w),
                        }}
                      >
                        P{w}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Dedicated Visualizer per Algorithm (No generic bar fallback) */}
              <div className="flex-1 min-h-0 p-2.5 swiss-grid-bg overflow-hidden flex flex-col">
                {selectedAlgo === 'mergesort' && (
                  <MergeSortTree
                    step={currentStep}
                    steps={steps}
                    currentStepIndex={currentStepIndex}
                    numWorkers={numWorkers}
                  />
                )}

                {selectedAlgo === 'bucket' && (
                  <BucketSortBins
                    step={currentStep}
                    steps={steps}
                    currentStepIndex={currentStepIndex}
                    numWorkers={numWorkers}
                  />
                )}

                {selectedAlgo === 'quicksort' && (
                  <QuickSortVisualizer
                    step={currentStep}
                    numWorkers={numWorkers}
                    arraySize={arraySize}
                    currentStepIndex={currentStepIndex}
                    totalSteps={steps.length}
                    steps={steps}
                    onSelectStep={handleSelectStep}
                    onLoadClassicExample={() => handleLoadClassicExample('quicksort')}
                  />
                )}

                {selectedAlgo === 'radix' && (
                  <RadixVisualizer
                    step={currentStep}
                    numWorkers={numWorkers}
                    arraySize={arraySize}
                    currentStepIndex={currentStepIndex}
                    totalSteps={steps.length}
                    steps={steps}
                    onSelectStep={handleSelectStep}
                    onLoadClassicExample={() => handleLoadClassicExample('radix')}
                  />
                )}

                {selectedAlgo === 'samplesort' && (
                  <SampleSortVisualizer
                    step={currentStep}
                    numWorkers={numWorkers}
                    arraySize={arraySize}
                    currentStepIndex={currentStepIndex}
                    totalSteps={steps.length}
                    steps={steps}
                    onSelectStep={handleSelectStep}
                    onLoadClassicExample={() => handleLoadClassicExample('samplesort')}
                  />
                )}

                {selectedAlgo === 'bitonic' && (
                  <BitonicVisualizer
                    step={currentStep}
                    numWorkers={numWorkers}
                    arraySize={arraySize}
                    currentStepIndex={currentStepIndex}
                    totalSteps={steps.length}
                    onStepForward={handleStepForward}
                    onLoadClassicExample={() => handleLoadClassicExample('bitonic')}
                  />
                )}
              </div>

              {/* 1-Line Live Step Log */}
              <div className="shrink-0 px-3 py-2 bg-[#EFECE6] border-t-2 border-[#111111] flex items-center gap-2.5 text-xs min-w-0">
                <span className="shrink-0 px-1.5 py-0.5 bg-[#111111] text-[#F4F1EA] font-mono text-[10px] font-bold uppercase">
                  {currentStep?.stageName || 'Listo'}
                </span>
                <p
                  className="font-sans text-xs text-[#111111] truncate flex-1"
                  title={currentStep?.description || ''}
                >
                  {currentStep?.description || 'Presione Iniciar o use [←/→] para avanzar paso a paso.'}
                </p>
              </div>
            </section>

            {/* Right Compact Telemetry Rail */}
            <MetricsPanel
              selectedAlgo={selectedAlgo}
              step={currentStep}
              numWorkers={numWorkers}
              arraySize={arraySize}
            />
          </div>

          {/* Non-blocking Floating Python Execution Pop-up */}
          <FloatingCodeWindow
            open={codeDrawerOpen}
            onClose={() => setCodeDrawerOpen(false)}
            selectedAlgo={selectedAlgo}
            algoName={currentAlgoDef.name}
            activeLine={currentStep?.highlightCodeLine}
            isPlaying={isPlaying}
            setIsPlaying={setIsPlaying}
            currentStepIndex={currentStepIndex}
            totalSteps={steps.length || 1}
            onStepBack={handleStepBack}
            onStepForward={handleStepForward}
          />

          <SlideDrawer
            open={theoryDrawerOpen}
            onClose={() => setTheoryDrawerOpen(false)}
            title={`Ficha Teórica · ${currentAlgoDef.name}`}
            subtitle="Análisis Brent / PRAM y principios de arquitectura"
          >
            <AlgoTheoryDrawerContent selectedAlgo={selectedAlgo} />
          </SlideDrawer>
        </main>
      )}

      {/* TAB 02 — ARENA DE CARRERAS */}
      {activeTab === 'race' && <RaceArena />}

      {/* TAB 03 — LEY DE AMDAHL & GIL */}
      {activeTab === 'amdahl' && <AmdahlLab />}

      {/* TAB 04 — MATRIZ TEÓRICA */}
      {activeTab === 'theory' && <TheoryModal />}

      {/* Global Bottom-Right "Hecho en México" Footer Bar */}
      <footer className="shrink-0 bg-[#EFECE6] border-t-2 border-[#111111] px-3 py-1 flex items-center justify-end gap-3 text-[11px] font-mono">
        <span className="inline-flex items-center gap-1.5 text-[#111111] font-semibold">
          <span className="inline-flex border border-[#111111] h-2.5 w-4 overflow-hidden shrink-0" aria-hidden="true">
            <span className="flex-1 bg-[#2A6F4E]" />
            <span className="flex-1 bg-[#FAF8F5]" />
            <span className="flex-1 bg-[#D9381E]" />
          </span>
          <span>Hecho en México</span>
        </span>
        <span className="text-[#57554F]" aria-hidden="true">·</span>
        <a
          href="https://github.com/juxdeveloper/algoritmos"
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 font-bold text-[#111111] hover:text-[#D9381E] transition-colors"
        >
          <GitHubLogoIcon className="w-3.5 h-3.5 shrink-0" />
          <span>juxdeveloper/algoritmos</span>
        </a>
      </footer>
    </div>
  );
}
