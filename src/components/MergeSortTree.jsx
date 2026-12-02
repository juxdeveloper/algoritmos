import React, { useMemo } from 'react';
import {
  getWorkerColor,
  getWorkerTint,
  getWorkerTextColor,
} from '../constants/theme';

/**
 * Formats an array slice into a crisp, single-line monospaced preview
 * that never wraps or overflows regardless of N (8..64) or P (2..8).
 */
function formatSlicePreview(values, columnsCount) {
  if (!values || values.length === 0) return '—';
  const len = values.length;

  if (columnsCount <= 1) {
    if (len <= 16) return values.join(' ');
    return `${values.slice(0, 6).join(' ')} … ${values.slice(-4).join(' ')}`;
  }

  if (columnsCount === 2) {
    if (len <= 8) return values.join(' ');
    return `${values.slice(0, 4).join(' ')} … ${values.slice(-3).join(' ')}`;
  }

  if (columnsCount <= 4) {
    if (len <= 4) return values.join(' ');
    if (len <= 8) return `${values.slice(0, 2).join(' ')} … ${values.slice(-2).join(' ')}`;
    return `${values.slice(0, 2).join(' ')} … ${values.slice(-1).join(' ')}`;
  }

  // Dense row (e.g. P = 8): show compact min..max (k) or exact values if <= 2
  if (len <= 2) return values.join(' ');
  return `${values[0]}..${values[len - 1]} (${len})`;
}

/**
 * Resolves which worker handled a given merge chunk in a merge step.
 */
function resolveMergeWorker(mergeStep, chunk) {
  const workers = mergeStep?.activeWorkers || [];
  const matched = workers.find(
    (w) =>
      w.state === 'merging' &&
      Array.isArray(w.indices) &&
      w.indices.length > 0 &&
      w.indices[0] === chunk.start
  );

  if (matched) {
    return { workerId: matched.workerId, isMerged: true };
  }
  return { workerId: null, isMerged: false };
}

/**
 * Orthogonal SVG connector band between two consecutive tree levels.
 * Aligned 1:1 with the equal-width grid columns above and below.
 */
function LevelConnector({ upperLevel, lowerLevel, currentStepIndex, compact }) {
  const isTargetActive = lowerLevel.stepIndex === currentStepIndex;
  const isReached = lowerLevel.stepIndex <= currentStepIndex;

  const strokeColor = isReached ? '#111111' : '#57554F';
  const strokeWidth = isTargetActive ? 2 : 1.5;
  const strokeDasharray = isReached ? undefined : '4 4';
  const lineOpacity = isReached ? 1 : 0.5;

  const paths = useMemo(() => {
    const M = upperLevel.nodes.length;
    const K = lowerLevel.nodes.length;
    if (M === 0 || K === 0) return [];

    const result = [];
    const centerX = (idx, total) => ((idx + 0.5) / total) * 1000;

    // Case 1: Fork from single root (Level 0 -> Level 1)
    if (upperLevel.kind === 'fork') {
      const rootX = 500;
      result.push(`M ${rootX} 0 L ${rootX} 50`);
      if (K > 1) {
        const firstX = centerX(0, K);
        const lastX = centerX(K - 1, K);
        result.push(`M ${firstX} 50 L ${lastX} 50`);
        for (let j = 0; j < K; j++) {
          const cx = centerX(j, K);
          result.push(`M ${cx} 50 L ${cx} 100`);
        }
      } else {
        result.push(`M ${rootX} 50 L ${rootX} 100`);
      }
      return result;
    }

    // Case 2: Final output transition (Last Merge -> Output)
    if (lowerLevel.kind === 'output') {
      const targetX = 500;
      if (M === 1) {
        result.push(`M ${targetX} 0 L ${targetX} 100`);
      } else {
        const xs = upperLevel.nodes.map((_, i) => centerX(i, M));
        xs.forEach((x) => result.push(`M ${x} 0 L ${x} 50`));
        result.push(`M ${Math.min(...xs)} 50 L ${Math.max(...xs)} 50`);
        result.push(`M ${targetX} 50 L ${targetX} 100`);
      }
      return result;
    }

    // Case 3: Binary Join reduction (M upper nodes -> K lower nodes)
    lowerLevel.nodes.forEach((parentNode, pIdx) => {
      const parentX = centerX(pIdx, K);
      const childIndices = [];

      upperLevel.nodes.forEach((childNode, cIdx) => {
        if (childNode.start >= parentNode.start && childNode.end <= parentNode.end) {
          childIndices.push(cIdx);
        }
      });

      // Fallback positional pairing if chunk ranges are unavailable
      if (childIndices.length === 0) {
        if (2 * pIdx < M) childIndices.push(2 * pIdx);
        if (2 * pIdx + 1 < M) childIndices.push(2 * pIdx + 1);
      }

      if (childIndices.length > 0) {
        const childXs = childIndices.map((ci) => centerX(ci, M));
        childXs.forEach((cx) => {
          result.push(`M ${cx} 0 L ${cx} 50`);
        });
        const minX = Math.min(parentX, ...childXs);
        const maxX = Math.max(parentX, ...childXs);
        if (maxX - minX > 0.5) {
          result.push(`M ${minX} 50 L ${maxX} 50`);
        }
      }

      result.push(`M ${parentX} 50 L ${parentX} 100`);
    });

    return result;
  }, [upperLevel, lowerLevel]);

  return (
    <div className={`flex items-stretch gap-2 shrink-0 ${compact ? 'h-3' : 'h-4'}`}>
      {/* Left rail spacer aligned with level label column */}
      <div className="w-[104px] sm:w-[116px] shrink-0 flex justify-center">
        <div
          className="w-px h-full"
          style={{
            backgroundColor: isReached ? '#111111' : '#57554F',
            opacity: isReached ? 0.35 : 0.2,
          }}
        />
      </div>

      {/* Orthogonal SVG bus aligned with node grid */}
      <div className="flex-1 min-w-0">
        <svg
          viewBox="0 0 1000 100"
          preserveAspectRatio="none"
          className="w-full h-full block overflow-visible"
          aria-hidden="true"
        >
          {paths.map((d, idx) => (
            <path
              key={idx}
              d={d}
              fill="none"
              stroke={strokeColor}
              strokeWidth={strokeWidth}
              strokeDasharray={strokeDasharray}
              strokeLinejoin="miter"
              strokeLinecap="square"
              opacity={lineOpacity}
              vectorEffect="non-scaling-stroke"
            />
          ))}
        </svg>
      </div>
    </div>
  );
}

/**
 * Bespoke Top-Down Fork-Join Binary Tree Visualizer for Parallel MergeSort
 * Swiss Brutalist Academic Design System
 */
export default function MergeSortTree({
  step,
  steps = [],
  currentStepIndex = 0,
  numWorkers = 4,
}) {
  const { levels, arrayLength } = useMemo(() => {
    const fallbackArr = step?.array || [];
    if (!Array.isArray(steps) || steps.length < 2) {
      return {
        arrayLength: fallbackArr.length,
        levels: fallbackArr.length
          ? [
              {
                key: 'fork-0',
                stepIndex: 0,
                kind: 'fork',
                tag: 'L0 · FORK',
                subtitle: 'ENTRADA',
                nodes: [
                  {
                    id: 'root',
                    start: 0,
                    end: fallbackArr.length,
                    values: fallbackArr,
                    workerId: null,
                    isMerged: false,
                    rangeLabel: `[0..${Math.max(0, fallbackArr.length - 1)}]`,
                  },
                ],
              },
            ]
          : [],
      };
    }

    const rootStep = steps[0];
    const rootArr = rootStep?.array || fallbackArr;
    const n = rootArr.length;
    const builtLevels = [];

    // Level 0: FORK · ENTRADA
    builtLevels.push({
      key: 'fork-0',
      stepIndex: 0,
      kind: 'fork',
      tag: 'L0 · FORK',
      subtitle: 'ENTRADA',
      nodes: [
        {
          id: 'root-0',
          start: 0,
          end: n,
          values: rootArr,
          workerId: null,
          isMerged: false,
          rangeLabel: `[0..${Math.max(0, n - 1)}]`,
        },
      ],
    });

    // Level 1: SORT LOCAL · P0..P(p-1)
    const localStep = steps[1];
    if (localStep) {
      const localArr = localStep.array || [];
      const rawChunks =
        Array.isArray(localStep.mergeChunks) && localStep.mergeChunks.length > 0
          ? localStep.mergeChunks.filter((c) => c.start < c.end)
          : Array.from({ length: numWorkers }, (_, i) => {
              const size = Math.ceil(n / numWorkers);
              return {
                start: i * size,
                end: Math.min((i + 1) * size, n),
              };
            }).filter((c) => c.start < c.end);

      builtLevels.push({
        key: 'sort-1',
        stepIndex: 1,
        kind: 'sort',
        tag: 'L1 · SORT',
        subtitle: `P0..P${Math.max(0, rawChunks.length - 1)}`,
        nodes: rawChunks.map((chunk, idx) => ({
          id: `sort-${idx}`,
          start: chunk.start,
          end: chunk.end,
          values: localArr.slice(chunk.start, chunk.end),
          workerId: idx,
          isMerged: true,
          rangeLabel: `[${chunk.start}..${chunk.end - 1}]`,
        })),
      });
    }

    // Levels 2..k: JOIN · Binary Merge Tree Levels
    const lastIndex = steps.length - 1;
    for (let sIdx = 2; sIdx < lastIndex; sIdx++) {
      const mergeStep = steps[sIdx];
      const mergeArr = mergeStep?.array || [];
      const rawChunks = (mergeStep?.mergeChunks || []).filter((c) => c.start < c.end);

      builtLevels.push({
        key: `join-${sIdx}`,
        stepIndex: sIdx,
        kind: 'join',
        tag: `L${sIdx} · JOIN`,
        subtitle: `${rawChunks.length} ${rawChunks.length === 1 ? 'BLOQUE' : 'BLOQUES'}`,
        nodes: rawChunks.map((chunk, idx) => {
          const { workerId, isMerged } = resolveMergeWorker(mergeStep, chunk);
          return {
            id: `join-${sIdx}-${idx}`,
            start: chunk.start,
            end: chunk.end,
            values: mergeArr.slice(chunk.start, chunk.end),
            workerId,
            isMerged,
            rangeLabel: `[${chunk.start}..${chunk.end - 1}]`,
          };
        }),
      });
    }

    // Final Output Level: SALIDA ORDENADA
    if (lastIndex >= 2) {
      const finalStep = steps[lastIndex];
      const finalArr = finalStep?.array || [];
      builtLevels.push({
        key: `output-${lastIndex}`,
        stepIndex: lastIndex,
        kind: 'output',
        tag: 'SALIDA',
        subtitle: 'ORDENADA',
        nodes: [
          {
            id: 'final-output',
            start: 0,
            end: finalArr.length,
            values: finalArr,
            workerId: null,
            isMerged: false,
            rangeLabel: `[0..${Math.max(0, finalArr.length - 1)}]`,
          },
        ],
      });
    }

    return { levels: builtLevels, arrayLength: n };
  }, [steps, step, numWorkers]);

  const isCompact = levels.length >= 6 || numWorkers >= 8;

  if (levels.length === 0) {
    return (
      <div className="h-full min-h-0 flex flex-col bg-[#FAF8F5] border-2 border-[#111111] rounded-none">
        <div className="flex-1 flex items-center justify-center font-mono text-xs uppercase tracking-wider text-[#57554F]">
          SIN DATOS DE ARBOL FORK-JOIN
        </div>
      </div>
    );
  }

  return (
    <div className="h-full min-h-0 flex flex-col bg-[#FAF8F5] border-2 border-[#111111] rounded-none overflow-hidden select-none">
      {/* Top Architectural Header Bar */}
      <div className="shrink-0 px-3 py-1.5 bg-[#EFECE6] border-b-2 border-[#111111] flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="font-display text-[11px] font-bold uppercase tracking-wider text-[#111111] truncate">
            ÁRBOL FORK-JOIN · REDUCCIÓN BINARIA
          </span>
          <span className="px-1.5 py-0.5 bg-[#FAF8F5] border border-[#111111] font-mono text-[10px] font-semibold text-[#111111] shrink-0">
            N={arrayLength}
          </span>
          <span className="px-1.5 py-0.5 bg-[#FAF8F5] border border-[#111111] font-mono text-[10px] font-semibold text-[#111111] shrink-0">
            P={numWorkers}
          </span>
        </div>

        {/* Status Legend */}
        <div className="hidden sm:flex items-center gap-3 shrink-0 font-mono text-[10px] uppercase tracking-wide text-[#111111]">
          <span className="flex items-center gap-1">
            <span className="inline-block w-2 h-2 bg-[#D9381E] border border-[#111111]" />
            ACTIVO
          </span>
          <span className="flex items-center gap-1">
            <span className="inline-block w-2 h-2 bg-[#2A6F4E] border border-[#111111]" />
            LISTO
          </span>
          <span className="flex items-center gap-1 text-[#57554F]">
            <span className="inline-block w-2 h-2 bg-[#EFECE6] border border-[#57554F]" />
            PEND.
          </span>
        </div>
      </div>

      {/* Fork-Join Tree Canvas */}
      <div
        className={`flex-1 min-h-0 flex flex-col justify-between bg-[#F4F1EA] overflow-hidden ${
          isCompact ? 'px-2.5 py-1.5' : 'px-3 py-2'
        }`}
      >
        {levels.map((level, levelIdx) => {
          const isActive = level.stepIndex === currentStepIndex;
          const isCompleted = level.stepIndex < currentStepIndex;
          const isFuture = level.stepIndex > currentStepIndex;
          const colCount = level.nodes.length;
          const isDenseRow = colCount >= 8;

          return (
            <React.Fragment key={level.key}>
              {/* Level Row */}
              <div
                className={`flex-1 min-h-0 flex items-stretch gap-2 transition-opacity duration-150 ${
                  isFuture ? 'opacity-40' : 'opacity-100'
                }`}
              >
                {/* Left Level Rail */}
                <div
                  className={`w-[104px] sm:w-[116px] shrink-0 flex flex-col justify-center px-2 border rounded-none ${
                    isActive
                      ? 'bg-[#FAF8F5] border-2 border-[#111111] shadow-brutal'
                      : isCompleted
                      ? 'bg-[#EFECE6] border-[#111111]'
                      : 'bg-[#EFECE6] border-[#57554F]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-display text-[10px] font-bold uppercase tracking-wider text-[#111111] truncate">
                      {level.tag}
                    </span>
                    {isActive && (
                      <span className="px-1 py-[1px] bg-[#D9381E] text-[#FAF8F5] font-mono text-[8px] font-bold uppercase leading-none shrink-0">
                        ACTIVO
                      </span>
                    )}
                    {isCompleted && (
                      <span
                        className="inline-block w-2 h-2 bg-[#2A6F4E] border border-[#111111] shrink-0"
                        title="Nivel completado"
                      />
                    )}
                  </div>
                  <span className="font-mono text-[9px] uppercase text-[#57554F] truncate leading-tight mt-0.5">
                    {level.subtitle}
                  </span>
                </div>

                {/* Right Nodes Grid */}
                <div
                  className={`flex-1 min-w-0 grid items-stretch ${
                    isDenseRow ? 'gap-1' : 'gap-1.5'
                  }`}
                  style={{
                    gridTemplateColumns: `repeat(${colCount}, minmax(0, 1fr))`,
                  }}
                >
                  {level.nodes.map((node) => {
                    const hasWorker = node.workerId !== null && node.workerId !== undefined;
                    const workerInk = hasWorker ? getWorkerColor(node.workerId) : null;
                    const workerTint = hasWorker ? getWorkerTint(node.workerId) : null;
                    const workerText = hasWorker ? getWorkerTextColor(node.workerId) : null;

                    const isOutput = level.kind === 'output';
                    const isFork = level.kind === 'fork';

                    // Determine node background strictly within Swiss archival palette
                    let bgColor = '#FAF8F5';
                    if (isOutput && !isFuture) {
                      bgColor = '#E1EFE7';
                    } else if (hasWorker && !isFuture) {
                      bgColor = workerTint;
                    } else if (isFork) {
                      bgColor = '#FAF8F5';
                    }

                    // Top/left accent strip
                    const accentStyle = isOutput
                      ? { borderLeft: '4px solid #2A6F4E' }
                      : hasWorker
                      ? { borderTop: `3px solid ${workerInk}` }
                      : { borderLeft: '4px solid #111111' };

                    const preview = formatSlicePreview(node.values, colCount);

                    return (
                      <div
                        key={node.id}
                        className={`min-w-0 min-h-0 flex flex-col justify-center rounded-none overflow-hidden ${
                          isDenseRow
                            ? 'px-1 py-0.5'
                            : isCompact
                            ? 'px-1.5 py-0.5'
                            : 'px-2 py-1'
                        } ${
                          isActive
                            ? 'border-2 border-[#111111] shadow-brutal'
                            : 'border border-[#111111]'
                        }`}
                        style={{
                          backgroundColor: bgColor,
                          ...accentStyle,
                        }}
                        title={`${
                          hasWorker ? `P${node.workerId} · ` : ''
                        }${node.rangeLabel} (${node.values.length} elem): [${node.values.join(', ')}]`}
                      >
                        {/* Top Metadata Row: Worker Badge + Range */}
                        <div className="flex items-center justify-between gap-1 min-w-0 leading-none">
                          <div className="flex items-center gap-1 min-w-0">
                            {hasWorker && (
                              <span
                                className="px-1 py-[1px] font-mono text-[9px] font-bold uppercase leading-none shrink-0 border border-[#111111]"
                                style={{
                                  backgroundColor: workerInk,
                                  color: workerText,
                                }}
                              >
                                P{node.workerId}
                              </span>
                            )}
                            {isFork && (
                              <span className="px-1 py-[1px] bg-[#111111] text-[#FAF8F5] font-mono text-[9px] font-bold uppercase leading-none shrink-0">
                                ENTRADA
                              </span>
                            )}
                            {isOutput && (
                              <span className="px-1 py-[1px] bg-[#2A6F4E] text-[#FAF8F5] font-mono text-[9px] font-bold uppercase leading-none shrink-0">
                                ORDENADO
                              </span>
                            )}
                            {!hasWorker && level.kind === 'join' && (
                              <span className="px-1 py-[1px] bg-[#EFECE6] text-[#57554F] border border-[#57554F] font-mono text-[8px] font-bold uppercase leading-none shrink-0">
                                PASS
                              </span>
                            )}
                          </div>

                          <span className="font-mono text-[9px] text-[#57554F] truncate shrink-0">
                            {isDenseRow ? node.rangeLabel.replace(/[\[\]]/g, '') : node.rangeLabel}
                          </span>
                        </div>

                        {/* Array Slice Preview */}
                        <div
                          className={`font-mono font-semibold text-[#111111] truncate whitespace-nowrap leading-tight mt-0.5 ${
                            isDenseRow
                              ? 'text-[10px]'
                              : isCompact
                              ? 'text-[11px]'
                              : 'text-xs'
                          }`}
                        >
                          {preview}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Orthogonal SVG Connector to Next Level */}
              {levelIdx < levels.length - 1 && (
                <LevelConnector
                  upperLevel={level}
                  lowerLevel={levels[levelIdx + 1]}
                  currentStepIndex={currentStepIndex}
                  compact={isCompact}
                />
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
}
