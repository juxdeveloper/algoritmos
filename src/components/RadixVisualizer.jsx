import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Cpu,
  Layers,
  Maximize2,
  Minimize2,
  Sparkles,
  Zap,
} from 'lucide-react';
import { WORKER_COLORS } from './Controls';
import '../styles/radix.css';

function hexToRgba(hex, alpha) {
  const clean = (hex || '#1B4965').replace('#', '');
  const num = parseInt(clean, 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function getDigitMeta(digitPos, maxDigits) {
  if (digitPos === 0) {
    return { label: 'UNIDADES', short: 'U.', dir: '(Derecha)' };
  }
  if (digitPos === 1) {
    return {
      label: 'DECENAS',
      short: 'D.',
      dir: maxDigits <= 2 ? '(Izquierda)' : '(10¹)',
    };
  }
  if (digitPos === 2) {
    return {
      label: 'CENTENAS',
      short: 'C.',
      dir: maxDigits === 3 ? '(Izquierda)' : '(10²)',
    };
  }
  if (digitPos === 3) {
    return {
      label: 'MILLARES',
      short: 'M.',
      dir: maxDigits === 4 ? '(Izquierda)' : '(10³)',
    };
  }
  return {
    label: `DÍGITO 10^${digitPos}`,
    short: `10^${digitPos}`,
    dir: digitPos === maxDigits - 1 ? '(Izquierda)' : '',
  };
}

function inferStepPhase(s, idx, total) {
  const rd = s?.radixData || {};
  if (
    rd.phase === 'init' ||
    rd.phase === 'hist' ||
    rd.phase === 'scan' ||
    rd.phase === 'scatter' ||
    rd.phase === 'done'
  ) {
    return rd.phase;
  }

  const name = (s?.stageName || '').toLowerCase();
  if (name.includes('inicial') || (idx === 0 && rd.exp == null)) return 'init';
  if (name.includes('completado') || (idx === total - 1 && !s?.radixData)) return 'done';
  if (name.includes('fase 1') || name.includes('histograma') || name.includes('conteo')) {
    return 'hist';
  }
  if (name.includes('fase 2') || name.includes('escaneo') || name.includes('prefijo')) {
    return 'scan';
  }
  if (name.includes('fase 3') || name.includes('dispersión') || name.includes('dispersion') || name.includes('mover')) {
    return 'scatter';
  }

  if (idx === 0) return 'init';
  if (idx === total - 1) return 'done';
  return ['hist', 'scan', 'scatter'][(idx - 1) % 3];
}

function computeLocalHistograms(arr, p, chunkSize, exp) {
  const histograms = Array.from({ length: p }, () => Array(10).fill(0));
  for (let w = 0; w < p; w++) {
    const start = w * chunkSize;
    const end = Math.min(start + chunkSize, arr.length);
    for (let i = start; i < end; i++) {
      const digit = Math.floor(Math.abs(arr[i]) / exp) % 10;
      histograms[w][digit]++;
    }
  }
  return histograms;
}

function computePrefixMatrices(histograms, p) {
  const globalCount = Array(10).fill(0);
  for (let d = 0; d < 10; d++) {
    for (let w = 0; w < p; w++) {
      globalCount[d] += histograms[w]?.[d] || 0;
    }
  }

  const offsets = Array(10).fill(0);
  for (let d = 1; d < 10; d++) {
    offsets[d] = offsets[d - 1] + globalCount[d - 1];
  }

  const workerOffsets = Array.from({ length: p }, () => Array(10).fill(0));
  for (let d = 0; d < 10; d++) {
    let running = offsets[d];
    for (let w = 0; w < p; w++) {
      workerOffsets[w][d] = running;
      running += histograms[w]?.[d] || 0;
    }
  }

  return { globalCount, offsets, workerOffsets };
}

function normalizeRadixStep(step, steps, currentStepIndex, numWorkers, arraySize) {
  const effectiveSteps = steps && steps.length > 0 ? steps : step ? [step] : [];
  const total = Math.max(effectiveSteps.length, 1);
  const safeIdx = Math.max(0, Math.min(currentStepIndex, total - 1));
  const rd = step?.radixData || {};

  const phase = inferStepPhase(step, safeIdx, total);
  const digitPos =
    rd.digitPos ??
    (phase === 'init' ? 0 : Math.max(0, Math.floor(Math.max(0, safeIdx - 1) / 3)));
  const exp = rd.exp ?? Math.pow(10, digitPos);

  let inputArray = Array.isArray(rd.inputArray) ? rd.inputArray : null;
  if (!inputArray) {
    if (phase === 'scatter' && safeIdx > 0 && Array.isArray(effectiveSteps[safeIdx - 1]?.array)) {
      inputArray = effectiveSteps[safeIdx - 1].array;
    } else {
      inputArray = step?.array || [];
    }
  }

  const n = inputArray.length || step?.array?.length || arraySize || 8;
  const p = Math.max(1, numWorkers || 4);
  const chunkSize = Math.max(1, Math.ceil(n / p));

  const maxVal = Math.max(...inputArray, ...(step?.array || []), 1);
  const maxDigits =
    rd.maxDigits ??
    rd.numDigits ??
    effectiveSteps[0]?.radixData?.maxDigits ??
    effectiveSteps[0]?.radixData?.numDigits ??
    Math.max(1, Math.floor(Math.log10(maxVal)) + 1);

  const workerRanges = [];
  for (let w = 0; w < p; w++) {
    const start = w * chunkSize;
    if (start >= n) break;
    const end = Math.min(start + chunkSize, n) - 1;
    workerRanges.push({
      workerId: w,
      start,
      end,
      label: start === end ? `P${w} (Índice ${start})` : `P${w} (Índices ${start}–${end})`,
    });
  }

  let histograms = rd.histograms;
  if (!histograms && phase !== 'init' && phase !== 'done') {
    for (let lookback = 1; lookback <= 2; lookback++) {
      const prev = effectiveSteps[safeIdx - lookback];
      if (prev?.radixData?.digitPos === digitPos && prev?.radixData?.histograms) {
        histograms = prev.radixData.histograms;
        break;
      }
    }
  }
  if (!histograms) {
    histograms = computeLocalHistograms(inputArray, p, chunkSize, exp);
  }

  const computed = computePrefixMatrices(histograms, p);
  const globalCount = rd.globalCount || computed.globalCount;
  const offsets = rd.offsets || computed.offsets;
  const workerOffsets = rd.workerOffsets || computed.workerOffsets;

  let destItems = null;
  if (phase === 'scatter') {
    if (Array.isArray(rd.destItems)) {
      destItems = rd.destItems;
    } else {
      const output = Array(n).fill(null);
      const runningOffsets = workerOffsets.map((row) => [...row]);
      for (let w = 0; w < p; w++) {
        const start = w * chunkSize;
        const end = Math.min(start + chunkSize, n);
        for (let i = start; i < end; i++) {
          const val = inputArray[i];
          const d = Math.floor(Math.abs(val) / exp) % 10;
          const destIdx = runningOffsets[w][d]++;
          output[destIdx] = { value: val, fromCore: w, destIdx };
        }
      }
      destItems = output.map((item, idx) =>
        item || { value: step?.array?.[idx] ?? 0, fromCore: 0, destIdx: idx }
      );
    }
  } else if (phase === 'done') {
    const finalArr = step?.array || inputArray;
    destItems = finalArr.map((val, idx) => ({
      value: val,
      fromCore: null,
      destIdx: idx,
      ok: true,
    }));
  }

  return {
    phase,
    digitPos,
    exp,
    maxDigits,
    padWidth: Math.max(2, maxDigits),
    n,
    p,
    chunkSize,
    inputArray,
    workerRanges,
    histograms,
    globalCount,
    offsets,
    workerOffsets,
    destItems,
    effectiveSteps,
    safeIdx,
  };
}

function renderDigitValue(val, padWidth, digitPos, highlightActive) {
  const cleanVal = Math.max(0, Math.floor(Number(val) || 0));
  const str = String(cleanVal).padStart(padWidth, '0');
  const activeCharIdx = str.length - 1 - digitPos;

  return str.split('').map((ch, idx) => {
    const isActive = highlightActive && idx === activeCharIdx;
    return (
      <span key={idx} className={isActive ? 'radix-digit-highlight' : undefined}>
        {ch}
      </span>
    );
  });
}

export default function RadixVisualizer({
  step,
  numWorkers = 4,
  arraySize = 8,
  currentStepIndex = 0,
  totalSteps = 8,
  steps = [],
  onSelectStep,
  onLoadClassicExample,
}) {
  const [focusMode, setFocusMode] = useState(false);

  const data = useMemo(
    () => normalizeRadixStep(step, steps, currentStepIndex, numWorkers, arraySize),
    [step, steps, currentStepIndex, numWorkers, arraySize]
  );

  const stepPills = useMemo(() => {
    const list = data.effectiveSteps;
    return list.map((s, idx) => {
      const sPhase = inferStepPhase(s, idx, list.length);
      const sDigitPos =
        s?.radixData?.digitPos ??
        (sPhase === 'init' ? 0 : Math.max(0, Math.floor(Math.max(0, idx - 1) / 3)));
      const meta = getDigitMeta(sDigitPos, data.maxDigits);

      let label = s?.radixData?.pillLabel;
      if (!label) {
        if (sPhase === 'init') label = 'Inicio';
        else if (sPhase === 'done') label = 'Finalizado';
        else if (sPhase === 'hist') label = `${idx}. Conteo ${meta.short}`;
        else if (sPhase === 'scan') label = `${idx}. Prefijos ${meta.short}`;
        else label = `${idx}. Mover ${meta.short}`;
      }

      return { idx, label, sPhase };
    });
  }, [data.effectiveSteps, data.maxDigits]);

  if (!step) return null;

  const {
    phase,
    digitPos,
    maxDigits,
    padWidth,
    n,
    p,
    chunkSize,
    inputArray,
    workerRanges,
    histograms,
    globalCount,
    workerOffsets,
    destItems,
    effectiveSteps,
    safeIdx,
  } = data;

  const digitMeta = getDigitMeta(digitPos, maxDigits);
  const highlightActiveDigit = phase !== 'init' && phase !== 'done';
  const safeTotalSteps = Math.max(totalSteps || 0, effectiveSteps.length, 1);

  const gridClass = [
    'radix-array-grid',
    n <= 8 ? 'cols-8' : '',
    n > 32 ? 'scrollable' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const phaseBadgeText =
    phase === 'init'
      ? 'En espera'
      : phase === 'hist'
        ? 'Fase 1: Histogramas Locales'
        : phase === 'scan'
          ? 'Fase 2: Escaneo de Prefijos (Scan)'
          : phase === 'scatter'
            ? 'Fase 3: Dispersión Concurrente'
            : 'Resumen Final';

  const fallbackTitles = {
    init: `Estado Inicial (${n} elementos, ${p} núcleos)`,
    hist: `Vuelta ${digitPos + 1} (${digitMeta.label}) — 1. Conteo Local Concurrente`,
    scan: `Vuelta ${digitPos + 1} (${digitMeta.label}) — 2. Suma Prefija Paralela`,
    scatter: `Vuelta ${digitPos + 1} (${digitMeta.label}) — 3. Dispersión a Búfer Auxiliar`,
    done: 'Ordenamiento Completado — Arreglo 100% Ordenado',
  };

  const fallbackDescs = {
    init: `Arreglo de ${n} elementos cargado con ${p} núcleos. Avanza al Paso 1 para contar en paralelo la frecuencia del dígito menos significativo.`,
    hist: `Cada núcleo P0..P${p - 1} recorre su bloque contiguo en paralelo y cuenta cuántas veces aparece cada dígito 0..9 en la posición 10^${digitPos}.`,
    scan: `El escaneo paralelo de prefijos calcula los índices exactos de escritura por núcleo y dígito, eliminando colisiones de memoria.`,
    scatter: `Cada núcleo escribe sus elementos directamente en su offset global asignado dentro del búfer auxiliar y sincroniza con barrier().`,
    done: `Todas las ${maxDigits} vueltas terminaron sin realizar comparaciones entre claves. Complejidad paralela O(d·(n/p + log p)).`,
  };

  return (
    <div className={`guided-visualizer radix-visualizer ${focusMode ? 'guided-focus-mode radix-focus-mode' : ''}`}>
      {/* 1. Top Clickable Step Bar & Actions */}
      <section className="guided-stepbar-card radix-stepbar" aria-label="Pasos de Radix Sort Paralelo">
        <div className="guided-step-pills">
          {stepPills.map((pill) => {
            const stateClass =
              pill.idx === safeIdx ? 'active' : pill.idx < safeIdx ? 'done' : '';
            return (
              <button
                key={pill.idx}
                type="button"
                className={`guided-step-pill ${stateClass}`}
                onClick={() => onSelectStep?.(pill.idx)}
                aria-current={pill.idx === safeIdx ? 'step' : undefined}
              >
                {pill.label}
              </button>
            );
          })}
        </div>

        <div className="guided-step-actions">
          <button
            type="button"
            className="guided-classic-btn"
            onClick={() => onLoadClassicExample?.()}
            disabled={!onLoadClassicExample}
            title="Cargar ejemplo clásico [42, 15, 82, 34, 12, 95, 25, 52] con 2 núcleos"
          >
            <Sparkles size={13} />
            <span>Clásico [42,15,82...] (2 Núcleos)</span>
          </button>

          <button
            type="button"
            className={`guided-focus-btn ${focusMode ? 'active' : ''}`}
            onClick={() => setFocusMode((v) => !v)}
            aria-pressed={focusMode}
            title="Alternar modo exposición para presentación"
          >
            {focusMode ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
            <span>Exposición</span>
          </button>
        </div>
      </section>

      {/* 2. Card 1: Arreglo de Entrada (de la vuelta actual) */}
      <section className="guided-card radix-input-card">
        <div className="guided-card-header">
          <div className="guided-card-title">
            <Cpu size={15} color="#1B4965" />
            <span>Arreglo de Entrada (de la vuelta actual)</span>
          </div>

          <span className={`radix-pass-badge ${phase === 'done' ? 'done' : ''}`}>
            {phase === 'done'
              ? 'PROCESO TERMINADO'
              : `VUELTA ${digitPos + 1}: ${digitMeta.label} ${digitMeta.dir}`.trim()}
          </span>
        </div>

        <div className="radix-worker-legend">
          {workerRanges.map((wr) => {
            const color = WORKER_COLORS[wr.workerId % WORKER_COLORS.length];
            return (
              <span
                key={wr.workerId}
                className="radix-worker-chip"
                style={{
                  color,
                  backgroundColor: hexToRgba(color, 0.12),
                  borderColor: hexToRgba(color, 0.35),
                }}
              >
                <span className="radix-worker-dot" style={{ backgroundColor: color }} />
                {wr.label}
              </span>
            );
          })}
        </div>

        <div className={gridClass}>
          {inputArray.map((val, idx) => {
            const workerId = Math.min(p - 1, Math.floor(idx / chunkSize));
            const workerColor = WORKER_COLORS[workerId % WORKER_COLORS.length];
            return (
              <div
                key={idx}
                className="radix-el-card"
                style={{ borderColor: hexToRgba(workerColor, 0.42) }}
              >
                <span
                  className="radix-worker-pill"
                  style={{
                    backgroundColor: hexToRgba(workerColor, 0.18),
                    color: workerColor,
                  }}
                >
                  P{workerId}
                </span>
                <span className="radix-el-val">
                  {renderDigitValue(val, padWidth, digitPos, highlightActiveDigit)}
                </span>
                <span className="radix-el-idx">[{idx}]</span>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. Card 2: Panel Intermedio (Conteo Local + Suma Prefija) */}
      <section className="guided-card radix-mid-card">
        <div className="guided-card-header">
          <div className="guided-card-title">
            <Layers size={15} color="#1B4965" />
            <span>Panel Intermedio (Conteo Local + Suma Prefija)</span>
          </div>
          <span className="radix-waiting-pill">{phaseBadgeText}</span>
        </div>

        {phase === 'init' && (
          <div className="radix-init-prompt">
            <p className="radix-init-prompt-text">
              El arreglo inicial está particionado entre <strong>P0..P{p - 1}</strong>. Avanza al{' '}
              <strong>Paso 1</strong> para que cada núcleo cuente en paralelo las frecuencias de sus
              dígitos sin comparaciones ni bloqueos.
            </p>
            {onSelectStep && effectiveSteps.length > 1 && (
              <button
                type="button"
                className="radix-next-cta"
                onClick={() => onSelectStep(1)}
              >
                <span>Ir al Paso 1</span>
                <ArrowRight size={14} />
              </button>
            )}
          </div>
        )}

        {phase === 'done' && (
          <div className="radix-done-metrics">
            <div className="radix-metric-box">
              <span className="radix-metric-label">Vueltas Totales</span>
              <span className="radix-metric-value">
                {maxDigits} {maxDigits === 1 ? 'dígito' : 'dígitos'}
              </span>
            </div>
            <div className="radix-metric-box">
              <span className="radix-metric-label">Comparaciones</span>
              <span className="radix-metric-value">0 (Solo conteo)</span>
            </div>
            <div className="radix-metric-box">
              <span className="radix-metric-label">Estado Final</span>
              <span className="radix-metric-value">100% Ordenado</span>
            </div>
          </div>
        )}

        {(phase === 'hist' || phase === 'scan' || phase === 'scatter') && (
          <div className="radix-table-scroll">
            <table className="radix-matrix-table">
              <thead>
                <tr>
                  <th className="radix-row-label">Dígito (10^{digitPos})</th>
                  {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => {
                    const isActive = (globalCount[d] || 0) > 0;
                    return (
                      <th key={d} className={isActive ? 'active-digit' : undefined}>
                        {d}
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody>
                {Array.from({ length: p }, (_, w) => {
                  const color = WORKER_COLORS[w % WORKER_COLORS.length];
                  return (
                    <tr key={`count-${w}`}>
                      <td className="radix-row-label" style={{ color }}>
                        Conteo P{w}
                      </td>
                      {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => {
                        const count = histograms[w]?.[d] || 0;
                        const isColActive = (globalCount[d] || 0) > 0;
                        return (
                          <td
                            key={d}
                            className={`radix-count-cell ${count > 0 ? 'has-count' : ''} ${
                              isColActive ? 'active-col' : ''
                            }`}
                            style={count > 0 ? { color } : undefined}
                          >
                            {count}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}

                {(phase === 'scan' || phase === 'scatter') &&
                  Array.from({ length: p }, (_, w) => (
                    <tr key={`offset-${w}`} className="radix-offset-row">
                      <td className="radix-row-label radix-offset-label">Índice P{w}</td>
                      {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => {
                        const count = histograms[w]?.[d] || 0;
                        const offsetVal = workerOffsets[w]?.[d] ?? 0;
                        return (
                          <td key={d}>
                            {count > 0 ? (
                              <span className="radix-offset-pill">[{offsetVal}]</span>
                            ) : (
                              <span className="radix-offset-empty">—</span>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* 4. Card 3: Arreglo Destino (Búfer Auxiliar) */}
      <section className="guided-card radix-dest-card">
        <div className="guided-card-header">
          <div className="guided-card-title">
            {phase === 'done' ? (
              <CheckCircle2 size={15} color="#2A6F4E" />
            ) : (
              <Zap size={15} color={phase === 'scatter' ? '#D9381E' : '#57554F'} />
            )}
            <span>Arreglo Destino (Búfer Auxiliar)</span>
          </div>

          {phase === 'scatter' || phase === 'done' ? (
            <span className="radix-barrier-pill">⚡ barrier() completado</span>
          ) : (
            <span className="radix-waiting-pill">Esperando fase de dispersión</span>
          )}
        </div>

        <div className={gridClass}>
          {destItems
            ? destItems.map((item, idx) => {
                const hasCore = item.fromCore !== null && item.fromCore !== undefined;
                const workerColor = hasCore
                  ? WORKER_COLORS[item.fromCore % WORKER_COLORS.length]
                  : '#2A6F4E';
                return (
                  <div
                    key={idx}
                    className={`radix-dest-card-item ${phase === 'done' ? 'done' : ''}`}
                    style={
                      phase === 'scatter'
                        ? { borderColor: hexToRgba(workerColor, 0.45) }
                        : undefined
                    }
                  >
                    <span
                      className="radix-worker-pill"
                      style={
                        phase === 'done'
                          ? { backgroundColor: 'rgba(42, 111, 78, 0.14)', color: '#2A6F4E' }
                          : {
                              backgroundColor: hexToRgba(workerColor, 0.18),
                              color: workerColor,
                            }
                      }
                    >
                      {phase === 'done' ? 'OK' : `de P${item.fromCore}`}
                    </span>
                    <span className="radix-el-val">
                      {renderDigitValue(item.value, padWidth, digitPos, phase === 'scatter')}
                    </span>
                    <span className="radix-el-idx">[{idx}]</span>
                  </div>
                );
              })
            : Array.from({ length: n }, (_, idx) => (
                <div key={idx} className="radix-dest-empty">
                  <span className="radix-dest-empty-word">vacío</span>
                  <span className="radix-el-idx">[{idx}]</span>
                </div>
              ))}
        </div>
      </section>

      {/* 5. Bottom Banner + Puntos Clave */}
      <section className="guided-narrative-card radix-bottom-banner">
        <div className="guided-narrative-top">
          <div style={{ minWidth: 0, flex: '1 1 260px' }}>
            <h3 className="guided-narrative-title">
              {step.stageName || fallbackTitles[phase]}
            </h3>
            <p className="guided-narrative-desc">
              {step.description || fallbackDescs[phase]}
            </p>
          </div>
          <span className="guided-step-counter">
            Paso {safeIdx + 1} / {safeTotalSteps}
          </span>
        </div>

        <div className="guided-keypoints-grid">
          <div className="guided-keypoint-item">
            <span className="guided-keypoint-title">Sin comparaciones</span>
            <span className="guided-keypoint-body">
              No compara llaves entre sí; clasifica operando dígito por dígito en cubetas 0–9.
            </span>
          </div>
          <div className="guided-keypoint-item">
            <span className="guided-keypoint-title">Estabilidad obligatoria</span>
            <span className="guided-keypoint-body">
              Cada vuelta preserva el orden previo asignando offsets exclusivos por núcleo P0..P{p - 1}.
            </span>
          </div>
          <div className="guided-keypoint-item">
            <span className="guided-keypoint-title">Complejidad garantizada O(d·(n/p + log p))</span>
            <span className="guided-keypoint-body">
              Conteo local O(n/p), suma prefija paralela O(log p) y dispersión sin colisiones.
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}
