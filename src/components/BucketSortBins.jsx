import React, { useMemo } from 'react';
import {
  getWorkerColor,
  getWorkerTint,
  getWorkerTextColor,
} from '../constants/theme';

export default function BucketSortBins({
  step,
  steps = [],
  currentStepIndex = 0,
  numWorkers = 4,
}) {
  const initArr = useMemo(() => {
    if (steps?.[0]?.array?.length) return steps[0].array;
    if (step?.array?.length) return step.array;
    return [];
  }, [steps, step]);

  const p = useMemo(() => {
    const fromCurrent = step?.bucketData?.buckets?.length;
    if (fromCurrent > 0) return fromCurrent;
    const fromScatter = steps?.[1]?.bucketData?.buckets?.length;
    if (fromScatter > 0) return fromScatter;
    const fromSorted = steps?.[2]?.bucketData?.buckets?.length;
    if (fromSorted > 0) return fromSorted;
    return Math.max(1, numWorkers || 4);
  }, [step, steps, numWorkers]);

  const phase = useMemo(() => {
    const raw = step?.bucketData?.phase;
    if (raw === 'init' || raw === 'scattered' || raw === 'sorted') return raw;
    if (currentStepIndex === 0 && !raw) return 'init';
    return 'completed';
  }, [step, currentStepIndex]);

  const { minVal, maxVal, range } = useMemo(() => {
    if (initArr.length === 0) return { minVal: 0, maxVal: 0, range: 1 };
    const min = Math.min(...initArr);
    const max = Math.max(...initArr);
    return { minVal: min, maxVal: max, range: Math.max(1, max - min + 1) };
  }, [initArr]);

  const getBucketIndex = (val) =>
    Math.min(p - 1, Math.max(0, Math.floor(((val - minVal) / range) * p)));

  const bucketRanges = useMemo(() => {
    return Array.from({ length: p }, (_, b) => {
      const bMin = Math.floor(minVal + (b * range) / p);
      const bMax =
        b === p - 1
          ? maxVal
          : Math.max(bMin, Math.floor(minVal + ((b + 1) * range) / p) - 1);
      return { id: b, bMin, bMax };
    });
  }, [p, minVal, maxVal, range]);

  const activeBuckets = useMemo(() => {
    if (phase === 'init') {
      return Array.from({ length: p }, (_, id) => ({ id, items: [] }));
    }
    if (step?.bucketData?.buckets?.length) {
      return step.bucketData.buckets;
    }
    const fallbackSorted =
      steps?.[2]?.bucketData?.buckets ||
      steps.find((s) => s?.bucketData?.phase === 'sorted')?.bucketData?.buckets;
    if (fallbackSorted?.length) {
      return fallbackSorted;
    }
    return Array.from({ length: p }, (_, id) => ({ id, items: [] }));
  }, [phase, step, steps, p]);

  const bucketIntervals = useMemo(() => {
    return (
      step?.bucketData?.bucketIntervals ||
      steps?.[2]?.bucketData?.bucketIntervals ||
      steps.find((s) => s?.bucketData?.bucketIntervals)?.bucketData
        ?.bucketIntervals ||
      []
    );
  }, [step, steps]);

  const inputBucketCounts = useMemo(() => {
    const counts = Array(p).fill(0);
    for (let i = 0; i < initArr.length; i++) {
      counts[getBucketIndex(initArr[i])]++;
    }
    return counts;
  }, [initArr, p, minVal, range]);

  if (initArr.length === 0) {
    return (
      <div className="h-full min-h-0 flex items-center justify-center border-2 border-[#111111] bg-[#FAF8F5] font-mono text-xs text-[#57554F] rounded-none">
        Sin datos cargados para visualizar cubetas.
      </div>
    );
  }

  const outputArr = step?.array || [];
  const isOutputReady = phase === 'sorted' || phase === 'completed';
  const showInputMapping = phase === 'init' || phase === 'scattered';

  const gridClass =
    p <= 2
      ? 'grid-cols-2 grid-rows-1'
      : p === 3
        ? 'grid-cols-3 grid-rows-1'
        : p <= 4
          ? 'grid-cols-4 grid-rows-1'
          : 'grid-cols-4 grid-rows-2';

  const resolveOutputSourceBucket = (idx, val) => {
    if (bucketIntervals.length > 0) {
      for (let i = 0; i < bucketIntervals.length; i++) {
        const iv = bucketIntervals[i];
        if (idx >= iv.start && idx < iv.end) return iv.bucketId;
      }
    }
    return getBucketIndex(val);
  };

  const phaseLabel =
    phase === 'init'
      ? 'FASE 0 · ESPERANDO DISPERSIÓN'
      : phase === 'scattered'
        ? `FASE 1 · DISPERSIÓN EN ${p} CUBETAS`
        : phase === 'sorted'
          ? 'FASE 2 · ORDENAMIENTO LOCAL'
          : 'COMPLETADO · CONCATENADO';

  return (
    <div className="h-full min-h-0 flex flex-col justify-between gap-2 bg-[#F4F1EA] text-[#111111] rounded-none select-none overflow-hidden">
      {/* TIER 1 — ENTRADA / DISPERSIÓN */}
      <section className="shrink-0 border-2 border-[#111111] bg-[#EFECE6] px-2.5 py-1.5 rounded-none">
        <div className="flex items-center justify-between gap-2 mb-1">
          <div className="flex items-center gap-2 min-w-0">
            <span className="font-display text-[10px] font-bold uppercase tracking-widest text-[#111111] shrink-0">
              ARREGLO DE ENTRADA
            </span>
            <span className="font-mono text-[10px] text-[#57554F] truncate">
              N={initArr.length} · RANGO [{minVal}–{maxVal}]
            </span>
          </div>
          <span className="shrink-0 border border-[#111111] bg-[#FAF8F5] px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider text-[#111111] leading-none rounded-none">
            {phaseLabel}
          </span>
        </div>

        {initArr.length <= 32 ? (
          <div
            className="grid gap-0.5 w-full"
            style={{
              gridTemplateColumns: `repeat(${initArr.length}, minmax(0, 1fr))`,
            }}
          >
            {initArr.map((val, idx) => {
              const targetBucket = getBucketIndex(val);
              const barColor = getWorkerColor(targetBucket);
              return (
                <div
                  key={`in-${idx}`}
                  title={`[${idx}] Valor ${val} → Cubeta C${targetBucket}`}
                  className="border border-[#111111] bg-[#FAF8F5] flex flex-col items-center justify-between min-w-0 overflow-hidden rounded-none"
                >
                  <span className="font-mono text-[10px] font-bold text-[#111111] leading-none py-1 px-0.5 truncate">
                    {val}
                  </span>
                  <div
                    className="w-full shrink-0"
                    style={{
                      height: showInputMapping ? '4px' : '2px',
                      backgroundColor: barColor,
                      opacity: showInputMapping ? 1 : 0.35,
                    }}
                  />
                </div>
              );
            })}
          </div>
        ) : (
          <div
            className="grid gap-1 w-full"
            style={{ gridTemplateColumns: `repeat(${p}, minmax(0, 1fr))` }}
          >
            {bucketRanges.map(({ id, bMin, bMax }) => (
              <div
                key={`in-sum-${id}`}
                className="border border-[#111111] bg-[#FAF8F5] flex flex-col justify-between min-w-0 overflow-hidden rounded-none"
              >
                <div className="px-1.5 py-0.5 flex items-center justify-between gap-1 font-mono text-[10px]">
                  <span className="font-bold text-[#111111] truncate">
                    C{id} [{bMin}–{bMax}]
                  </span>
                  <span className="text-[#57554F] shrink-0">
                    {inputBucketCounts[id]} el.
                  </span>
                </div>
                <div
                  className="w-full shrink-0"
                  style={{
                    height: showInputMapping ? '4px' : '2px',
                    backgroundColor: getWorkerColor(id),
                    opacity: showInputMapping ? 1 : 0.35,
                  }}
                />
              </div>
            ))}
          </div>
        )}
      </section>

      {/* TIER 2 — CUBETAS PARALELAS */}
      <section className={`flex-1 min-h-0 grid gap-2 ${gridClass}`}>
        {bucketRanges.map(({ id, bMin, bMax }) => {
          const bucketObj = activeBuckets[id] || { id, items: [] };
          const items = bucketObj.items || [];
          const inkColor = getWorkerColor(id);
          const inkText = getWorkerTextColor(id);
          const tintBg = phase === 'init' ? '#FAF8F5' : getWorkerTint(id);
          const isCompactChip = p > 4 || items.length > 16;

          return (
            <div
              key={`bucket-${id}`}
              className="border-2 border-[#111111] bg-[#FAF8F5] flex flex-col min-h-0 overflow-hidden rounded-none"
            >
              {/* Cubeta Header */}
              <div
                className="shrink-0 border-b-2 border-[#111111] px-2 py-1 flex items-center justify-between gap-1"
                style={{ backgroundColor: inkColor, color: inkText }}
              >
                <span className="font-display text-[11px] font-bold uppercase tracking-wider truncate">
                  CUBETA {id} · P{id}
                </span>
                <span className="font-mono text-[10px] font-bold shrink-0">
                  [{bMin}–{bMax}] ({items.length})
                </span>
              </div>

              {/* Cubeta Body */}
              <div
                className="flex-1 min-h-0 p-2 flex flex-col justify-between gap-1 overflow-hidden"
                style={{ backgroundColor: tintBg }}
              >
                {phase === 'init' ? (
                  <div className="flex-1 flex items-center justify-center">
                    <span className="font-mono text-[11px] text-[#57554F]">
                      Esperando dispersión...
                    </span>
                  </div>
                ) : items.length === 0 ? (
                  <div className="flex-1 flex items-center justify-center">
                    <span className="font-mono text-[11px] font-bold text-[#57554F]">
                      ∅ Vacía
                    </span>
                  </div>
                ) : (
                  <div className="flex-1 min-h-0 flex flex-wrap content-start gap-1 overflow-hidden">
                    {items.map((val, itemIdx) => (
                      <span
                        key={`b-${id}-i-${itemIdx}`}
                        className={`border border-[#111111] bg-[#FAF8F5] font-mono font-bold text-[#111111] leading-none rounded-none ${
                          isCompactChip
                            ? 'px-1 py-0.5 text-[10px]'
                            : 'px-1.5 py-0.5 text-xs'
                        }`}
                      >
                        {val}
                      </span>
                    ))}
                  </div>
                )}

                {(phase === 'sorted' || phase === 'completed') && (
                  <div className="shrink-0 flex items-center justify-end pt-0.5">
                    <span className="bg-[#2A6F4E] text-[#FAF8F5] border border-[#111111] px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider leading-none rounded-none">
                      ✓ ORDENADA
                    </span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </section>

      {/* TIER 3 — CONCATENACIÓN FINAL */}
      <section className="shrink-0 border-2 border-[#111111] bg-[#EFECE6] px-2.5 py-1.5 rounded-none">
        <div className="flex items-center justify-between gap-2 mb-1">
          <span className="font-display text-[10px] font-bold uppercase tracking-widest text-[#111111]">
            SALIDA CONCATENADA
          </span>
          {phase === 'completed' ? (
            <span className="bg-[#2A6F4E] text-[#FAF8F5] border border-[#111111] px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider leading-none rounded-none">
              ✓ ORDENAMIENTO FINALIZADO
            </span>
          ) : phase === 'sorted' ? (
            <span className="font-mono text-[9px] font-bold uppercase tracking-wider text-[#111111]">
              CONCATENANDO C0 → C{p - 1}
            </span>
          ) : (
            <span className="font-mono text-[9px] uppercase tracking-wider text-[#57554F]">
              EN ESPERA DE CUBETAS ORDENADAS
            </span>
          )}
        </div>

        {!isOutputReady ? (
          <div className="border border-dashed border-[#111111] bg-[#FAF8F5] py-1.5 px-2 text-center font-mono text-[10px] text-[#57554F] rounded-none">
            Búfer de salida en espera — las {p} cubetas se concatenarán tras el ordenamiento local.
          </div>
        ) : outputArr.length <= 32 ? (
          <div
            className="grid gap-0.5 w-full"
            style={{
              gridTemplateColumns: `repeat(${outputArr.length}, minmax(0, 1fr))`,
            }}
          >
            {outputArr.map((val, idx) => {
              const srcBucket = resolveOutputSourceBucket(idx, val);
              return (
                <div
                  key={`out-${idx}`}
                  title={`[${idx}] Valor ${val} (origen: Cubeta C${srcBucket})`}
                  className="border border-[#111111] bg-[#FAF8F5] flex items-center justify-center min-w-0 overflow-hidden rounded-none"
                  style={{
                    borderTopWidth: '3px',
                    borderTopColor: getWorkerColor(srcBucket),
                  }}
                >
                  <span className="font-mono text-[10px] font-bold text-[#111111] leading-none py-1 px-0.5 truncate">
                    {val}
                  </span>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="flex gap-1 w-full">
            {activeBuckets.map((bObj, idx) => {
              const bItems = bObj?.items || [];
              if (bItems.length === 0) return null;
              return (
                <div
                  key={`out-seg-${idx}`}
                  className="border border-[#111111] bg-[#FAF8F5] px-1.5 py-1 flex items-center justify-between gap-1 min-w-0 overflow-hidden rounded-none"
                  style={{
                    flexGrow: bItems.length,
                    borderTopWidth: '3px',
                    borderTopColor: getWorkerColor(idx),
                  }}
                >
                  <span className="font-mono text-[10px] font-bold text-[#111111] truncate">
                    C{idx}: [{bItems[0]}..{bItems[bItems.length - 1]}]
                  </span>
                  <span className="font-mono text-[9px] text-[#57554F] shrink-0">
                    ({bItems.length})
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
