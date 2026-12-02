import React from 'react';
import { getWorkerColor, getWorkerTextColor } from '../constants/theme';

const QS_PHASE_LABELS = {
  pivot: 'Pivote',
  partition: 'Partición',
  fork: 'Paralelismo',
  spawn: 'Paralelismo',
  parallel: 'Paralelismo',
  recurse: 'Recursión',
  recursion: 'Recursión',
  done: 'Resultado',
  result: 'Resultado',
};

const RADIX_PHASE_LABELS = {
  init: 'Inicio',
  hist: 'Histograma',
  scan: 'Prefix Scan',
  scatter: 'Scatter',
  done: 'Listo',
};

const SAMPLE_PHASE_LABELS = {
  distribute: 'Reparto',
  local_sort: 'Orden Local',
  sampling: 'Muestreo',
  splitters: 'Splitters',
  exchange: 'All-to-All',
  alltoall: 'All-to-All',
  final_sort: 'Orden Final',
  done: 'Listo',
};

function renderRadixValue(val, digitPos) {
  const raw = String(val);
  const minLen = Math.max(raw.length, digitPos + 1);
  const padded = raw.padStart(minLen, '0');
  const activeCharIdx = padded.length - 1 - digitPos;

  return (
    <span className="inline-flex items-center">
      {padded.split('').map((ch, i) =>
        i === activeCharIdx ? (
          <span
            key={i}
            className="bg-[#111111] text-[#D99B26] px-[2px] leading-tight"
          >
            {ch}
          </span>
        ) : (
          <span key={i}>{ch}</span>
        )
      )}
    </span>
  );
}

export default function BarVisualizer({
  step,
  numWorkers = 4,
  algoId = 'quicksort',
}) {
  if (!step || !Array.isArray(step.array)) return null;

  const {
    array,
    activeWorkers = [],
    comparisonsInStep = [],
    swapsInStep = [],
    barriers = false,
    quicksortData,
    radixData,
    sampleData,
    bitonicData,
  } = step;

  const n = array.length;
  const maxVal = Math.max(...array, 1);

  const getWorkerIdForIndex = (idx) => {
    for (const w of activeWorkers) {
      if (w.indices && w.indices.includes(idx)) {
        return w.workerId;
      }
    }
    const chunkSize = Math.max(1, Math.ceil(n / Math.max(1, numWorkers)));
    return Math.min(Math.floor(idx / chunkSize), Math.max(0, numWorkers - 1));
  };

  const isIndexSwapping = (idx) =>
    swapsInStep.some(([a, b]) => a === idx || b === idx);

  const isIndexComparing = (idx) =>
    comparisonsInStep.some(([a, b]) => a === idx || b === idx);

  const isIndexSampled = (idx) => {
    if (algoId !== 'samplesort' || !sampleData?.samplesPerWorker?.length) {
      return false;
    }
    return sampleData.samplesPerWorker.some((entry) => {
      if (Array.isArray(entry)) return entry.includes(idx);
      if (entry?.globalIndices) return entry.globalIndices.includes(idx);
      return false;
    });
  };

  const getBitonicDir = (idx) => {
    if (algoId !== 'bitonic' || !bitonicData?.comparisons?.length) {
      return null;
    }
    const comp = bitonicData.comparisons.find(
      (c) => c.i === idx || c.j === idx
    );
    return comp ? comp.dir : null;
  };

  const showQuickSortStrip = algoId === 'quicksort' && Boolean(quicksortData);
  const showRadixStrip = algoId === 'radix' && Boolean(radixData);
  const showSampleStrip = algoId === 'samplesort' && Boolean(sampleData);
  const showBitonicStrip = algoId === 'bitonic' && Boolean(bitonicData);
  const hasMetaStrip =
    showQuickSortStrip || showRadixStrip || showSampleStrip || showBitonicStrip;

  const qsPhaseLabel = quicksortData
    ? QS_PHASE_LABELS[quicksortData.phase] ||
      quicksortData.short ||
      quicksortData.phase
    : '';

  const radixPhaseLabel = radixData
    ? RADIX_PHASE_LABELS[radixData.phase] || radixData.phase
    : '';

  const samplePhaseLabel = sampleData
    ? SAMPLE_PHASE_LABELS[sampleData.phase] ||
      sampleData.shortLabel ||
      sampleData.phase
    : '';

  const isRadixDigitActive =
    algoId === 'radix' &&
    radixData &&
    radixData.phase !== 'init' &&
    radixData.phase !== 'done' &&
    typeof radixData.digitPos === 'number';

  return (
    <div className="h-full min-h-0 flex flex-col justify-between bg-[#FAF8F5] text-[#111111] overflow-hidden select-none">
      {/* Top micro-annotation strip (max 1 compact row, contextual only) */}
      {hasMetaStrip && (
        <div className="shrink-0 flex flex-wrap items-center gap-1.5 px-2.5 py-1.5 bg-[#EFECE6] border-b border-[#111111] font-mono text-[11px] leading-none">
          {showQuickSortStrip && (
            <>
              {quicksortData.pivotVal !== undefined &&
                quicksortData.pivotVal !== null && (
                  <span className="px-1.5 py-0.5 bg-[#D99B26] text-[#111111] border border-[#111111] font-bold">
                    PIVOTE: {quicksortData.pivotVal}
                  </span>
                )}
              {qsPhaseLabel && (
                <span className="px-1.5 py-0.5 bg-[#111111] text-[#F4F1EA] font-bold uppercase tracking-wider text-[10px]">
                  {qsPhaseLabel}
                </span>
              )}
              {Array.isArray(quicksortData.less) && (
                <span className="px-1.5 py-0.5 bg-[#FAF8F5] border border-[#111111] text-[#111111]">
                  &lt; PIV: <strong>{quicksortData.less.length}</strong>
                </span>
              )}
              {Array.isArray(quicksortData.equal) && (
                <span className="px-1.5 py-0.5 bg-[#FAF8F5] border border-[#111111] text-[#111111]">
                  = PIV: <strong>{quicksortData.equal.length}</strong>
                </span>
              )}
              {Array.isArray(quicksortData.greater) && (
                <span className="px-1.5 py-0.5 bg-[#FAF8F5] border border-[#111111] text-[#111111]">
                  &gt; PIV: <strong>{quicksortData.greater.length}</strong>
                </span>
              )}
            </>
          )}

          {showRadixStrip && (
            <>
              <span className="px-1.5 py-0.5 bg-[#FAF8F5] border border-[#111111] font-bold">
                Dígito 10^{radixData.digitPos ?? 0}
              </span>
              {radixPhaseLabel && (
                <span className="px-1.5 py-0.5 bg-[#111111] text-[#F4F1EA] font-bold uppercase tracking-wider text-[10px]">
                  {radixPhaseLabel}
                </span>
              )}
              {barriers && (
                <span className="px-1.5 py-0.5 bg-[#D9381E] text-[#FAF8F5] border border-[#111111] font-bold">
                  barrier()
                </span>
              )}
            </>
          )}

          {showSampleStrip && (
            <>
              {samplePhaseLabel && (
                <span className="px-1.5 py-0.5 bg-[#111111] text-[#F4F1EA] font-bold uppercase tracking-wider text-[10px]">
                  {samplePhaseLabel}
                </span>
              )}
              {sampleData.splitters?.length > 0 && (
                <div className="inline-flex items-center gap-1 flex-wrap">
                  <span className="text-[#57554F] font-bold uppercase text-[10px]">
                    Splitters:
                  </span>
                  {sampleData.splitters.map((sp, i) => (
                    <span
                      key={i}
                      className="px-1.5 py-0.5 bg-[#D99B26] text-[#111111] border border-[#111111] font-bold"
                    >
                      {sp}
                    </span>
                  ))}
                </div>
              )}
            </>
          )}

          {showBitonicStrip && (
            <>
              <span className="px-1.5 py-0.5 bg-[#111111] text-[#F4F1EA] font-bold">
                k={bitonicData.k}, d={bitonicData.d}
              </span>
              <span className="px-1.5 py-0.5 bg-[#FAF8F5] border border-[#111111] font-bold">
                Etapa {bitonicData.stageIndex}/{bitonicData.totalStages}
              </span>
              <span className="ml-auto inline-flex items-center gap-2 text-[10px] font-bold">
                <span className="px-1.5 py-0.5 bg-[#FAF8F5] border border-[#111111] text-[#2A6F4E]">
                  ↑ ASC
                </span>
                <span className="px-1.5 py-0.5 bg-[#FAF8F5] border border-[#111111] text-[#1B4965]">
                  ↓ DESC
                </span>
              </span>
            </>
          )}
        </div>
      )}

      {/* Main Bar Stage */}
      <div className="h-[280px] lg:h-auto lg:flex-1 lg:min-h-0 flex items-end justify-center gap-[3px] sm:gap-1.5 px-2 pt-4 pb-1 overflow-hidden">
        {array.map((val, idx) => {
          const workerId = getWorkerIdForIndex(idx);
          const isSwapping = isIndexSwapping(idx);
          const isComparing = isIndexComparing(idx);
          const isPivot =
            algoId === 'quicksort' &&
            (quicksortData?.pivotIndex === idx ||
              quicksortData?.pivotPos === idx);
          const isSampled = isIndexSampled(idx);
          const bitonicDir = getBitonicDir(idx);

          const heightPct = Math.max(12, Math.round((val / maxVal) * 100));

          let barBg = getWorkerColor(workerId);
          let textColor = getWorkerTextColor(workerId);
          if (isSwapping) {
            barBg = '#D9381E';
            textColor = '#FAF8F5';
          } else if (isComparing || isPivot || isSampled) {
            barBg = '#D99B26';
            textColor = '#111111';
          }

          let topTag = '';
          let topTagColor = getWorkerColor(workerId);
          if (isSwapping) {
            topTag = '⇄';
            topTagColor = '#D9381E';
          } else if (isPivot) {
            topTag = 'PIV';
            topTagColor = '#D99B26';
          } else if (bitonicDir) {
            topTag = bitonicDir === 'asc' ? '↑' : '↓';
            topTagColor = bitonicDir === 'asc' ? '#2A6F4E' : '#1B4965';
          } else if (isComparing) {
            topTag = '?';
            topTagColor = '#D99B26';
          } else if (isSampled) {
            topTag = 'S';
            topTagColor = '#D99B26';
          } else if (n <= 16) {
            topTag = `P${workerId}`;
            topTagColor = getWorkerColor(workerId);
          }

          const showBottomIdx = n <= 32 || idx % 2 === 0;

          return (
            <div
              key={idx}
              className="flex-1 min-w-0 max-w-[56px] h-full flex flex-col items-center justify-end"
            >
              {/* Top tag */}
              <div
                className="shrink-0 h-4 flex items-center justify-center font-mono text-[10px] font-bold leading-none"
                style={{ color: topTagColor }}
              >
                {topTag}
              </div>

              {/* Bar track */}
              <div className="w-full flex-1 min-h-0 flex items-end">
                <div
                  className="w-full border-[1.5px] border-[#111111] rounded-none transition-all duration-150 flex items-end justify-center pb-1 overflow-hidden"
                  style={{
                    height: `${heightPct}%`,
                    backgroundColor: barBg,
                  }}
                >
                  {n <= 24 && (
                    <span
                      className="font-mono text-[11px] font-bold leading-none truncate"
                      style={{ color: textColor }}
                    >
                      {isRadixDigitActive
                        ? renderRadixValue(val, radixData.digitPos)
                        : val}
                    </span>
                  )}
                </div>
              </div>

              {/* Bottom index */}
              <div className="shrink-0 h-3.5 font-mono text-[10px] text-[#57554F] mt-1 leading-none flex items-center justify-center">
                {showBottomIdx ? idx : ''}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
