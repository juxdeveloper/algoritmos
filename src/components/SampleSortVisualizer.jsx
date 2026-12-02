import React, { useState, useMemo } from 'react';
import {
  Sparkles,
  Maximize2,
  Minimize2,
  ArrowDown,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Lightbulb,
  Cpu,
  Network
} from 'lucide-react';
import { WORKER_COLORS } from './Controls';
import '../styles/samplesort.css';

const PHASE_FALLBACK_LABELS = {
  distribute: 'Reparto',
  local_sort: 'Orden local',
  sampling: 'Muestreo',
  splitters: 'Pivote',
  exchange: 'Intercambio',
  merge: 'Fusión'
};

function hexToRgba(hex, alpha) {
  const clean = (hex || '#1B4965').replace('#', '');
  const num = parseInt(clean, 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function getWorkerColor(workerId) {
  return WORKER_COLORS[Math.abs(workerId) % WORKER_COLORS.length];
}

function normalizePhase(rawPhase, stepIndex = 0) {
  switch (rawPhase) {
    case 'distribute':
    case 'initial':
      return 'distribute';
    case 'local_sort':
    case 'local_sorted':
      return 'local_sort';
    case 'sampling':
      return 'sampling';
    case 'splitters':
      return 'splitters';
    case 'exchange':
      return 'exchange';
    case 'merge':
    case 'completed':
      return 'merge';
    default: {
      const order = ['distribute', 'local_sort', 'sampling', 'splitters', 'exchange', 'merge'];
      return order[Math.min(order.length - 1, Math.max(0, stepIndex))];
    }
  }
}

function getDestWorker(val, splitters) {
  let bucketIdx = 0;
  while (bucketIdx < splitters.length && !(val < splitters[bucketIdx])) {
    bucketIdx++;
  }
  return bucketIdx;
}

function formatRangeLabel(workerIdx, splitters, numWorkers) {
  if (numWorkers <= 1 || !splitters || splitters.length === 0) {
    return 'todos los valores';
  }
  if (workerIdx === 0) {
    return `< ${splitters[0]}`;
  }
  if (workerIdx === numWorkers - 1) {
    return `≥ ${splitters[splitters.length - 1]}`;
  }
  return `[${splitters[workerIdx - 1]}, ${splitters[workerIdx]})`;
}

function deriveSceneData(step, steps, numWorkers, arraySize) {
  const sd = step?.sampleData || {};
  const p = Math.max(1, sd.p || numWorkers || 4);

  const originalArray =
    sd.original ||
    sd.originalArray ||
    steps?.[0]?.sampleData?.original ||
    steps?.[0]?.sampleData?.originalArray ||
    steps?.[0]?.array ||
    step?.array ||
    [];

  const n = sd.n || originalArray.length || arraySize || 8;

  const chunkRanges = Array.isArray(sd.chunkRanges) && sd.chunkRanges.length === p
    ? sd.chunkRanges
    : (() => {
        const base = Math.floor(originalArray.length / p);
        const rem = originalArray.length % p;
        let offset = 0;
        return Array.from({ length: p }, (_, w) => {
          const size = base + (w < rem ? 1 : 0);
          const start = offset;
          const end = start + size;
          offset = end;
          return { workerId: w, start, end };
        });
      })();

  const unsortedChunks =
    Array.isArray(sd.initialChunks) && sd.initialChunks.length > 0
      ? sd.initialChunks
      : Array.isArray(sd.unsortedChunks) && sd.unsortedChunks.length > 0
        ? sd.unsortedChunks
        : Array.isArray(sd.chunks) && sd.chunks.length > 0
          ? sd.chunks
          : chunkRanges.map(({ start, end }) => originalArray.slice(start, end));

  const sortedChunks =
    Array.isArray(sd.localSortedChunks) && sd.localSortedChunks.length > 0
      ? sd.localSortedChunks
      : Array.isArray(sd.sortedChunks) && sd.sortedChunks.length > 0
        ? sd.sortedChunks
        : unsortedChunks.map((chunk) => [...chunk].sort((a, b) => a - b));

  const samplingStep =
    steps?.find((s) => normalizePhase(s?.sampleData?.phase, s?.stepIndex) === 'sampling') || step;

  const samplesPerWorkerSource =
    Array.isArray(sd.samplesPerWorker) && sd.samplesPerWorker.length > 0
      ? sd.samplesPerWorker
      : samplingStep?.sampleData?.samplesPerWorker;

  const sampledPositions =
    Array.isArray(samplesPerWorkerSource) && samplesPerWorkerSource.length > 0
      ? samplesPerWorkerSource.map((entry) => entry.localIndices || [])
      : Array.isArray(sd.sampledPositions) && Array.isArray(sd.sampledPositions[0])
        ? sd.sampledPositions
        : Array.isArray(sd.sampledIndicesByWorker)
          ? sd.sampledIndicesByWorker
          : sortedChunks.map((chunk, w) => {
              if (chunk.length === 0) return [];
              const flatSampled = Array.isArray(sd.sampledPositions) ? sd.sampledPositions : null;
              const activeIndices = flatSampled || samplingStep?.activeWorkers?.[w]?.indices;
              const startOffset = chunkRanges[w]?.start ?? 0;
              if (Array.isArray(activeIndices) && activeIndices.length > 0) {
                const mapped = activeIndices
                  .map((gIdx) => gIdx - startOffset)
                  .filter((localIdx) => localIdx >= 0 && localIdx < chunk.length);
                if (mapped.length > 0) return [...new Set(mapped)].sort((a, b) => a - b);
              }
              const idxs = [];
              for (let s = 1; s < p; s++) {
                const localIdx = Math.floor((s * chunk.length) / p);
                if (localIdx >= 0 && localIdx < chunk.length && !idxs.includes(localIdx)) {
                  idxs.push(localIdx);
                }
              }
              return idxs;
            });

  const rawSamples =
    Array.isArray(sd.samples) && sd.samples.length > 0
      ? sd.samples
      : Array.isArray(samplingStep?.sampleData?.samples) && samplingStep.sampleData.samples.length > 0
        ? samplingStep.sampleData.samples
        : sampledPositions
            .flatMap((idxs, w) => idxs.map((idx) => sortedChunks[w]?.[idx]))
            .filter((v) => v !== undefined);

  const sortedSamples =
    Array.isArray(sd.gatheredSamplesSorted) && sd.gatheredSamplesSorted.length > 0
      ? sd.gatheredSamplesSorted
      : Array.isArray(sd.sortedSamples) && sd.sortedSamples.length > 0
        ? sd.sortedSamples
        : [...rawSamples].sort((a, b) => a - b);

  const splitterStep = steps?.find(
    (s) => Array.isArray(s?.sampleData?.splitters) && s.sampleData.splitters.length > 0
  );

  let splitters =
    Array.isArray(sd.splitters) && sd.splitters.length > 0
      ? sd.splitters
      : splitterStep?.sampleData?.splitters || [];

  if (splitters.length === 0 && p > 1 && sortedSamples.length > 0) {
    const computed = [];
    for (let s = 1; s < p; s++) {
      const idx = Math.floor((s * sortedSamples.length) / p);
      if (sortedSamples[idx] !== undefined) computed.push(sortedSamples[idx]);
    }
    splitters = computed;
  }

  const splitterSampleIndices =
    Array.isArray(sd.splitterSampleIndices) && sd.splitterSampleIndices.length > 0
      ? sd.splitterSampleIndices
      : Array.isArray(sd.splitterIndices) && sd.splitterIndices.length > 0
        ? sd.splitterIndices
        : (() => {
            const idxs = [];
            for (let s = 1; s < p; s++) {
              const idx = Math.floor((s * sortedSamples.length) / p);
              if (idx >= 0 && idx < sortedSamples.length && !idxs.includes(idx)) {
                idxs.push(idx);
              }
            }
            return idxs;
          })();

  const targetRanges =
    Array.isArray(sd.targetRanges) && sd.targetRanges.length > 0
      ? sd.targetRanges
      : Array.from({ length: p }, (_, w) => ({
          workerId: w,
          label: formatRangeLabel(w, splitters, p)
        }));

  const rawBefore =
    Array.isArray(sd.beforeChunks) && sd.beforeChunks.length > 0
      ? sd.beforeChunks
      : Array.isArray(sd.beforeExchange) && sd.beforeExchange.length > 0
        ? sd.beforeExchange
        : null;

  const beforeExchangeLanes = rawBefore
    ? rawBefore.map((lane, srcWorker) =>
        (Array.isArray(lane) ? lane : []).map((item) =>
          typeof item === 'object' && item !== null
            ? {
                val: item.val ?? item.value ?? 0,
                srcWorker: item.srcWorker ?? item.from ?? srcWorker,
                destWorker:
                  item.destWorker ??
                  item.dest ??
                  getDestWorker(item.val ?? item.value ?? 0, splitters)
              }
            : {
                val: item,
                srcWorker,
                destWorker: getDestWorker(item, splitters)
              }
        )
      )
    : sortedChunks.map((chunk, srcWorker) =>
        chunk.map((val) => ({
          val,
          srcWorker,
          destWorker: getDestWorker(val, splitters)
        }))
      );

  const rawMoves =
    Array.isArray(sd.exchangeFlows) && sd.exchangeFlows.length > 0
      ? sd.exchangeFlows
      : Array.isArray(sd.moves) && sd.moves.length > 0
        ? sd.moves
        : null;

  const moves = rawMoves
    ? rawMoves.map((m) => ({
        from: m.from,
        to: m.to,
        values: m.vals ?? m.values ?? []
      }))
    : (() => {
        const map = new Map();
        beforeExchangeLanes.forEach((lane, src) => {
          lane.forEach((item) => {
            if (item.destWorker !== src) {
              const key = `${src}->${item.destWorker}`;
              if (!map.has(key)) {
                map.set(key, { from: src, to: item.destWorker, values: [] });
              }
              map.get(key).values.push(item.val);
            }
          });
        });
        return Array.from(map.values());
      })();

  const receivedBlocksByWorker =
    Array.isArray(sd.receivedBlocks) && sd.receivedBlocks.length > 0
      ? sd.receivedBlocks.map((workerBlocks) =>
          (Array.isArray(workerBlocks) ? workerBlocks : []).map((b, idx) =>
            Array.isArray(b)
              ? { from: idx, values: b }
              : { from: b?.from ?? idx, values: b?.vals ?? b?.values ?? [] }
          )
        )
      : Array.from({ length: p }, (_, dst) => {
          const blocks = [];
          for (let src = 0; src < p; src++) {
            const vals = (beforeExchangeLanes[src] || [])
              .filter((item) => item.destWorker === dst)
              .map((item) => item.val)
              .sort((a, b) => a - b);
            if (vals.length > 0) {
              blocks.push({ from: src, values: vals });
            }
          }
          return blocks;
        });

  const mergedLanes =
    Array.isArray(sd.mergedChunks) && sd.mergedChunks.length > 0
      ? sd.mergedChunks
      : Array.isArray(sd.mergedLanes) && sd.mergedLanes.length > 0
        ? sd.mergedLanes
        : receivedBlocksByWorker.map((blocks) =>
            blocks.flatMap((b) => b.values).sort((a, b) => a - b)
          );

  const globalOrdered =
    Array.isArray(sd.globalArray) && sd.globalArray.length > 0
      ? sd.globalArray.map((item) =>
          typeof item === 'object' && item !== null
            ? {
                val: item.val ?? item.value ?? 0,
                workerId: item.workerId ?? item.worker ?? 0
              }
            : {
                val: item,
                workerId: getDestWorker(item, splitters)
              }
        )
      : mergedLanes.flatMap((vals, w) => vals.map((val) => ({ val, workerId: w })));

  return {
    p,
    n,
    originalArray,
    chunkRanges,
    unsortedChunks,
    sortedChunks,
    sampledPositions,
    rawSamples,
    sortedSamples,
    splitters,
    splitterSampleIndices,
    targetRanges,
    beforeExchangeLanes,
    moves,
    receivedBlocksByWorker,
    mergedLanes,
    globalOrdered
  };
}

function ForkConnector({ numWorkers }) {
  const p = Math.max(1, numWorkers);
  const width = 400;
  const height = 44;
  const centerX = width / 2;
  const targets = Array.from({ length: p }, (_, i) => ((i + 0.5) / p) * width);
  const leftX = targets[0];
  const rightX = targets[targets.length - 1];

  return (
    <div className="sample-fork-wrap" aria-hidden="true">
      <svg
        className="sample-fork-svg"
        viewBox={`0 0 ${width} ${height}`}
        preserveAspectRatio="none"
      >
        <line
          x1={centerX}
          y1={0}
          x2={centerX}
          y2={18}
          stroke="#1B4965"
          strokeWidth={2}
        />
        {p > 1 && (
          <line
            x1={leftX}
            y1={18}
            x2={rightX}
            y2={18}
            stroke="#111111"
            strokeWidth={2}
          />
        )}
        {targets.map((tx, idx) => {
          const color = getWorkerColor(idx);
          return (
            <g key={idx}>
              <line
                x1={tx}
                y1={18}
                x2={tx}
                y2={height - 4}
                stroke={color}
                strokeWidth={2}
                strokeOpacity={0.8}
              />
              <circle cx={tx} cy={height - 4} r={3.5} fill={color} />
            </g>
          );
        })}
      </svg>
    </div>
  );
}


export default function SampleSortVisualizer({
  step,
  numWorkers = 4,
  arraySize = 8,
  currentStepIndex = 0,
  totalSteps = 6,
  steps = [],
  onSelectStep,
  onLoadClassicExample
}) {
  const [focusMode, setFocusMode] = useState(false);

  const scene = useMemo(
    () => deriveSceneData(step, steps, numWorkers, arraySize),
    [step, steps, numWorkers, arraySize]
  );

  const effectiveTotalSteps = Math.max(1, totalSteps || steps.length || 6);
  const phase = normalizePhase(step?.sampleData?.phase, currentStepIndex);
  const isCompact = scene.n > 16;

  if (!step && (!steps || steps.length === 0)) {
    return (
      <div className="guided-visualizer sample-visualizer">
        <div className="guided-scene">
          <div className="sample-note">Generando simulación de Sample Sort (MPI)...</div>
        </div>
      </div>
    );
  }

  const stageTitle = step?.stageName || `Fase: ${PHASE_FALLBACK_LABELS[phase] || 'Sample Sort'}`;
  const stageDesc =
    step?.description ||
    'Cada proceso MPI ordena localmente, extrae muestras para fijar separadores globales y redistribuye los datos mediante All-to-All.';

  return (
    <div
      className={`guided-visualizer sample-visualizer${isCompact ? ' compact' : ''}${focusMode ? ' focus-mode' : ''}`}
    >

      {/* 1. Top Header & Quick Actions */}
      <div className="guided-header">
        <div className="guided-tabs" role="tablist" aria-label="Fases de Sample Sort">
          {(steps.length > 0 ? steps : [step]).map((s, idx) => {
            const tabPhase = normalizePhase(s?.sampleData?.phase, idx);
            const label =
              s?.sampleData?.shortLabel ||
              s?.shortLabel ||
              PHASE_FALLBACK_LABELS[tabPhase] ||
              `Paso ${idx + 1}`;
            const isActive = idx === currentStepIndex;
            const isDone = idx < currentStepIndex;
            return (
              <button
                key={idx}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={`guided-tab${isActive ? ' active' : ''}${isDone ? ' done' : ''}`}
                onClick={() => onSelectStep?.(idx)}
              >
                <span className="guided-tab-num">{idx + 1}.</span>
                <span>{label}</span>
              </button>
            );
          })}
        </div>

        <div className="guided-actions">
          {onLoadClassicExample && (
            <button
              type="button"
              className="guided-classic-btn"
              onClick={onLoadClassicExample}
              title="Cargar ejemplo clásico [7,1,5,3,8,2,6,4] con 2 procesos MPI"
            >
              <Sparkles size={13} />
              <span>Clásico [7,1,5,3,8,2,6,4] (2 MPI)</span>
            </button>
          )}

          <button
            type="button"
            className={`guided-focus-btn${focusMode ? ' active' : ''}`}
            onClick={() => setFocusMode((prev) => !prev)}
            aria-pressed={focusMode}
            title="Alternar modo exposición con celdas ampliadas"
          >
            {focusMode ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
            <span>Exposición</span>
          </button>
        </div>
      </div>

      {/* 2. Stage Banner */}
      <div className="guided-stage-banner">
        <div className="guided-stage-top">
          <span className="guided-stage-counter">
            Paso {currentStepIndex + 1} de {effectiveTotalSteps}
          </span>
          <h3 className="guided-stage-title">{stageTitle}</h3>
        </div>
        <p className="guided-stage-desc">{stageDesc}</p>
      </div>

      {/* 3. Interactive Scene rendered per sampleData.phase */}
      <div className="guided-scene">
        {/* PHASE: distribute (Reparto) */}
        {phase === 'distribute' && (
          <>
            <div className="sample-section-block">
              <div className="sample-section-label">Arreglo original</div>
              <div className="sample-array-row">
                {scene.originalArray.map((val, idx) => {
                  const foundRange = scene.chunkRanges.find(
                    (r) => idx >= r.start && idx < r.end
                  );
                  const owner = foundRange ? foundRange.workerId : 0;
                  const color = getWorkerColor(owner);
                  return (
                    <div
                      key={idx}
                      className="sample-cell"
                      style={{
                        borderColor: hexToRgba(color, 0.5),
                        background: hexToRgba(color, 0.08)
                      }}
                    >
                      <span>{val}</span>
                      <span className="sample-cell-sub" style={{ color }}>
                        [{idx}]
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <ForkConnector numWorkers={scene.p} />

            <div className="sample-lanes">
              {scene.unsortedChunks.map((chunk, w) => {
                const color = getWorkerColor(w);
                return (
                  <div
                    key={w}
                    className="sample-lane"
                    style={{
                      borderColor: hexToRgba(color, 0.55),
                      background: hexToRgba(color, 0.06)
                    }}
                  >
                    <div className="sample-lane-header" style={{ color }}>
                      <span>PROCESO {w}</span>
                      <span>P{w} · {chunk.length} elem.</span>
                    </div>
                    <div className="sample-lane-cells">
                      {chunk.length > 0 ? (
                        chunk.map((val, i) => (
                          <div
                            key={i}
                            className="sample-cell"
                            style={{
                              borderColor: hexToRgba(color, 0.65),
                              background: hexToRgba(color, 0.14)
                            }}
                          >
                            {val}
                          </div>
                        ))
                      ) : (
                        <span className="sample-empty-pill">Sin elementos</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {/* PHASE: local_sort (Orden local) */}
        {phase === 'local_sort' && (
          <>
            <div className="sample-lanes">
              {scene.unsortedChunks.map((chunk, w) => {
                const color = getWorkerColor(w);
                return (
                  <div
                    key={w}
                    className="sample-lane"
                    style={{
                      borderColor: hexToRgba(color, 0.35),
                      background: hexToRgba(color, 0.04)
                    }}
                  >
                    <div className="sample-lane-header" style={{ color }}>
                      <span>PROCESO {w} · entrada</span>
                      <span>P{w}</span>
                    </div>
                    <div className="sample-lane-cells">
                      {chunk.length > 0 ? (
                        chunk.map((val, i) => (
                          <div
                            key={i}
                            className="sample-cell"
                            style={{
                              borderColor: hexToRgba(color, 0.4),
                              background: '#FAF8F5'
                            }}
                          >
                            {val}
                          </div>
                        ))
                      ) : (
                        <span className="sample-empty-pill">Sin elementos</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="sample-arrow-down">
              <ArrowDown size={18} />
              <span>Ordenamiento local independiente en paralelo</span>
              <ArrowDown size={18} />
            </div>

            <div className="sample-lanes">
              {scene.sortedChunks.map((chunk, w) => {
                const color = getWorkerColor(w);
                return (
                  <div
                    key={w}
                    className="sample-lane"
                    style={{
                      borderColor: hexToRgba(color, 0.65),
                      background: hexToRgba(color, 0.08)
                    }}
                  >
                    <div className="sample-lane-header" style={{ color }}>
                      <span>PROCESO {w} · ordenado</span>
                      <span>P{w}</span>
                    </div>
                    <div className="sample-lane-cells">
                      {chunk.length > 0 ? (
                        chunk.map((val, i) => (
                          <div
                            key={i}
                            className="sample-cell"
                            style={{
                              borderColor: color,
                              background: hexToRgba(color, 0.16)
                            }}
                          >
                            {val}
                          </div>
                        ))
                      ) : (
                        <span className="sample-empty-pill">Sin elementos</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {/* PHASE: sampling (Muestreo) */}
        {phase === 'sampling' && (
          <>
            <div className="sample-lanes">
              {scene.sortedChunks.map((chunk, w) => {
                const color = getWorkerColor(w);
                const sampledSet = new Set(scene.sampledPositions[w] || []);
                return (
                  <div
                    key={w}
                    className="sample-lane"
                    style={{
                      borderColor: hexToRgba(color, 0.55),
                      background: hexToRgba(color, 0.06)
                    }}
                  >
                    <div className="sample-lane-header" style={{ color }}>
                      <span>PROCESO {w} · ordenado</span>
                      <span>P{w}</span>
                    </div>
                    <div className="sample-lane-cells">
                      {chunk.length > 0 ? (
                        chunk.map((val, i) => {
                          const isSampled = sampledSet.has(i);
                          return (
                            <div
                              key={i}
                              className={`sample-cell${isSampled ? ' pivot sample' : ''}`}
                              style={
                                isSampled
                                  ? undefined
                                  : {
                                      borderColor: hexToRgba(color, 0.45),
                                      background: hexToRgba(color, 0.1)
                                    }
                              }
                            >
                              {isSampled && <span className="sample-cell-dot">•</span>}
                              <span>{val}</span>
                            </div>
                          );
                        })
                      ) : (
                        <span className="sample-empty-pill">Sin elementos</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="sample-note">
              Muestras: [{scene.rawSamples.join(', ')}]
            </div>

            <div className="sample-tag amber">
              <span>• Intervalo regular · muestras representativas</span>
            </div>
          </>
        )}

        {/* PHASE: splitters (Pivote) */}
        {phase === 'splitters' && (
          <>
            <div className="sample-section-block">
              <div className="sample-section-label">Muestras reunidas y ordenadas</div>
              <div className="sample-array-row">
                {scene.sortedSamples.length > 0 ? (
                  scene.sortedSamples.map((val, idx) => {
                    const isSplitter = scene.splitterSampleIndices.includes(idx);
                    return (
                      <div
                        key={idx}
                        className={`sample-cell${isSplitter ? ' pivot' : ''}`}
                      >
                        {isSplitter && <span className="sample-cell-dot">•</span>}
                        <span>{val}</span>
                      </div>
                    );
                  })
                ) : (
                  <span className="sample-empty-pill">Sin muestras disponibles</span>
                )}
              </div>
            </div>

            <div className="sample-tag amber">
              <span>
                Divisor(es): {scene.splitters.length > 0 ? scene.splitters.join(', ') : '—'} · difundido(s) a los procesos
              </span>
            </div>

            <div className="sample-lanes">
              {Array.from({ length: scene.p }, (_, w) => {
                const color = getWorkerColor(w);
                const rangeText =
                  scene.targetRanges[w]?.label ||
                  formatRangeLabel(w, scene.splitters, scene.p);
                return (
                  <div
                    key={w}
                    className="sample-lane"
                    style={{
                      borderColor: hexToRgba(color, 0.6),
                      background: hexToRgba(color, 0.08)
                    }}
                  >
                    <div className="sample-lane-header" style={{ color }}>
                      <span>PROCESO {w} · rango {rangeText}</span>
                      <span>P{w}</span>
                    </div>
                    <div className="sample-note" style={{ textAlign: 'left', fontStyle: 'normal' }}>
                      Acepta valores en <strong style={{ color }}>{rangeText}</strong>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="sample-note">
              Los rangos muestran qué valores recibirá cada proceso, no sus datos actuales.
            </div>
          </>
        )}

        {/* PHASE: exchange (Intercambio) */}
        {phase === 'exchange' && (
          <>
            {/* Top lanes: before exchange, colored by destination process */}
            <div className="sample-lanes">
              {scene.beforeExchangeLanes.map((lane, w) => {
                const srcColor = getWorkerColor(w);
                return (
                  <div
                    key={w}
                    className="sample-lane"
                    style={{
                      borderColor: hexToRgba(srcColor, 0.45),
                      background: hexToRgba(srcColor, 0.05)
                    }}
                  >
                    <div className="sample-lane-header" style={{ color: srcColor }}>
                      <span>PROCESO {w} · antes</span>
                      <span>Destino por color</span>
                    </div>
                    <div className="sample-lane-cells">
                      {lane.length > 0 ? (
                        lane.map((item, i) => {
                          const destColor = getWorkerColor(item.destWorker);
                          return (
                            <div
                              key={i}
                              className="sample-cell"
                              style={{
                                borderColor: destColor,
                                background: hexToRgba(destColor, 0.16)
                              }}
                              title={`Valor ${item.val}: de P${w} hacia P${item.destWorker}`}
                            >
                              <span>{item.val}</span>
                              <span className="sample-cell-sub" style={{ color: destColor }}>
                                →P{item.destWorker}
                              </span>
                            </div>
                          );
                        })
                      ) : (
                        <span className="sample-empty-pill">Sin elementos</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Middle exchange flow bar */}
            <div className="sample-exchange-flow">
              {scene.p === 2 ? (
                (() => {
                  const p1ToP0 = scene.moves.find((m) => m.from === 1 && m.to === 0);
                  const p0ToP1 = scene.moves.find((m) => m.from === 0 && m.to === 1);
                  return (
                    <>
                      <span
                        className="sample-flow-pill"
                        style={{ borderColor: hexToRgba(getWorkerColor(0), 0.55), color: getWorkerColor(0) }}
                      >
                        <ArrowLeft size={13} />
                        {p1ToP0
                          ? `${p1ToP0.values.join(', ')} · de P1 a P0`
                          : '0 valores · de P1 a P0'}
                      </span>
                      <span
                        className="sample-flow-pill"
                        style={{ borderColor: hexToRgba(getWorkerColor(1), 0.55), color: getWorkerColor(1) }}
                      >
                        {p0ToP1
                          ? `${p0ToP1.values.join(', ')} · de P0 a P1`
                          : '0 valores · de P0 a P1'}
                        <ArrowRight size={13} />
                      </span>
                    </>
                  );
                })()
              ) : scene.moves.length > 0 ? (
                scene.moves.map((m, idx) => {
                  const destColor = getWorkerColor(m.to);
                  return (
                    <span
                      key={idx}
                      className="sample-flow-pill"
                      style={{ borderColor: hexToRgba(destColor, 0.55), color: destColor }}
                    >
                      <span>P{m.from}</span>
                      <ArrowRight size={12} />
                      <span>P{m.to}:</span>
                      <strong>{m.values.join(', ')}</strong>
                    </span>
                  );
                })
              ) : (
                <span className="sample-note">Todos los datos ya estaban en su proceso destino.</span>
              )}
            </div>

            {/* Bottom lanes: after exchange, showing received sorted sub-blocks */}
            <div className="sample-lanes">
              {scene.receivedBlocksByWorker.map((blocks, w) => {
                const color = getWorkerColor(w);
                const flatReceived = blocks.flatMap((b) =>
                  b.values.map((val) => ({ val, from: b.from }))
                );
                const blocksSummary =
                  blocks.length > 0
                    ? blocks.map((b) => `[${b.values.join(', ')}]`).join(' + ')
                    : '[]';
                return (
                  <div
                    key={w}
                    className="sample-lane"
                    style={{
                      borderColor: hexToRgba(color, 0.65),
                      background: hexToRgba(color, 0.08)
                    }}
                  >
                    <div className="sample-lane-header" style={{ color }}>
                      <span>PROCESO {w} · después</span>
                      <span>P{w}</span>
                    </div>
                    <div className="sample-lane-cells">
                      {flatReceived.length > 0 ? (
                        flatReceived.map((item, i) => (
                          <div
                            key={i}
                            className="sample-cell"
                            style={{
                              borderColor: color,
                              background: hexToRgba(color, 0.16)
                            }}
                          >
                            <span>{item.val}</span>
                            <span className="sample-cell-sub" style={{ color: getWorkerColor(item.from) }}>
                              de P{item.from}
                            </span>
                          </div>
                        ))
                      ) : (
                        <span className="sample-empty-pill">Cubeta vacía</span>
                      )}
                    </div>
                    <div className="sample-blocks-meta">
                      Bloques: {blocksSummary}
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {/* PHASE: merge (Fusión) */}
        {phase === 'merge' && (
          <>
            <div className="sample-lanes">
              {scene.mergedLanes.map((vals, w) => {
                const color = getWorkerColor(w);
                return (
                  <div
                    key={w}
                    className="sample-lane"
                    style={{
                      borderColor: hexToRgba(color, 0.65),
                      background: hexToRgba(color, 0.08)
                    }}
                  >
                    <div className="sample-lane-header" style={{ color }}>
                      <span>PROCESO {w} · ordenado</span>
                      <span>P{w}</span>
                    </div>
                    <div className="sample-lane-cells">
                      {vals.length > 0 ? (
                        vals.map((val, i) => (
                          <div
                            key={i}
                            className="sample-cell"
                            style={{
                              borderColor: color,
                              background: hexToRgba(color, 0.16)
                            }}
                          >
                            {val}
                          </div>
                        ))
                      ) : (
                        <span className="sample-empty-pill">Cubeta vacía</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="sample-arrow-down">
              <ArrowDown size={18} />
              <span>Concatenación lógica por rango entre procesos</span>
              <ArrowDown size={18} />
            </div>

            <div className="sample-section-block">
              <div className="sample-section-label">Orden global por rango (vista lógica)</div>
              <div className="sample-global-row">
                {scene.globalOrdered.map((item, idx) => {
                  const color = getWorkerColor(item.workerId);
                  return (
                    <div
                      key={idx}
                      className="sample-cell"
                      style={{
                        borderColor: color,
                        background: hexToRgba(color, 0.16)
                      }}
                    >
                      <span>{item.val}</span>
                      <span className="sample-cell-sub" style={{ color }}>
                        P{item.workerId}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="sample-tag emerald">
              <CheckCircle2 size={14} />
              <span>✓ Ordenamiento completo · datos distribuidos</span>
            </div>
          </>
        )}
      </div>

      {/* 4. Bottom Summary Cards */}
      <div className="guided-summary-grid">
        <div className="guided-summary-card">
          <div className="guided-summary-label">
            <Lightbulb size={13} />
            <span>Idea clave</span>
          </div>
          <div className="guided-summary-value">
            Las muestras definen rangos; MPI mueve los datos al proceso responsable de cada rango.
          </div>
        </div>

        <div className="guided-summary-card">
          <div className="guided-summary-label">
            <Network size={13} />
            <span>Complejidad (carga equilibrada, n ≫ p³)</span>
          </div>
          <div className="guided-summary-value" style={{ fontFamily: 'var(--font-mono, monospace)' }}>
            O(n log n / p) + comunicación MPI Allgather / Alltoall
          </div>
        </div>
      </div>

      {!focusMode && (
        <div className="guided-hint-footer">
          <Cpu size={12} style={{ display: 'inline', verticalAlign: '-2px', marginRight: '5px' }} />
          Haz clic en cualquier fase superior para saltar directamente o activa Exposición para ampliar celdas.
        </div>
      )}
    </div>
  );
}
