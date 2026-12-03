import React, { useState, useRef, useEffect } from 'react';
import { DialIcon, ShuffleIcon } from './SwissIcons';
import { DATA_DISTRIBUTIONS } from '../constants/theme';

export default function SettingsPopover({
  arraySize,
  setArraySize,
  suitableSizes = [8, 16, 32, 64],
  distribution,
  setDistribution,
  speed,
  setSpeed,
  onShuffle,
  numWorkers,
  setNumWorkers,
  showWorkersInPopover = false,
  onLoadClassicExample = null,
  align = 'left',
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const handleEsc = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [open]);

  const sizeOptions = suitableSizes.includes(arraySize)
    ? suitableSizes
    : [...suitableSizes, arraySize].sort((a, b) => a - b);

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className={[
          'inline-flex items-center gap-1.5 px-2.5 py-1.5 border-2 border-[#111111] font-mono text-xs font-bold transition-colors',
          open
            ? 'bg-[#111111] text-[#F4F1EA]'
            : 'bg-[#FAF8F5] text-[#111111] shadow-brutal hover:bg-[#111111] hover:text-[#F4F1EA]',
        ].join(' ')}
      >
        <DialIcon className="w-3.5 h-3.5" />
        <span>Ajustes</span>
      </button>

      {open && (
        <div
          className={[
            'absolute top-full mt-2 w-72 bg-[#FAF8F5] border-2 border-[#111111] shadow-brutal-lg z-40',
            align === 'right' ? 'right-0' : 'right-0 lg:left-0 lg:right-auto',
          ].join(' ')}
        >
          <div className="px-3 py-2 bg-[#111111] text-[#F4F1EA] flex items-center justify-between">
            <span className="font-display text-[11px] font-bold uppercase tracking-wider">
              Parámetros de Simulación
            </span>
            <span className="font-mono text-[10px] text-[#D99B26]">
              N={arraySize} · {speed.toFixed(2)}×
            </span>
          </div>

          <div className="p-3 space-y-3 text-xs">
            {/* Distribution */}
            <div>
              <label className="block font-display text-[10px] font-bold uppercase tracking-wider text-[#57554F] mb-1">
                Distribución de Datos
              </label>
              <select
                value={distribution}
                onChange={(e) => setDistribution(e.target.value)}
                className="w-full px-2 py-1.5 border-2 border-[#111111] bg-[#F4F1EA] font-sans text-xs font-semibold text-[#111111] focus:outline-none"
              >
                {DATA_DISTRIBUTIONS.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Array Size N */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="font-display text-[10px] font-bold uppercase tracking-wider text-[#57554F]">
                  Tamaño de Arreglo (N)
                </span>
                <span className="font-mono text-[11px] font-bold">{arraySize} elem.</span>
              </div>
              <div className="grid grid-cols-4 border-2 border-[#111111]">
                {sizeOptions.map((sz, i) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setArraySize(sz)}
                    className={[
                      'py-1 font-mono text-xs font-bold transition-colors',
                      i < sizeOptions.length - 1 ? 'border-r border-[#111111]' : '',
                      arraySize === sz
                        ? 'bg-[#111111] text-[#F4F1EA]'
                        : 'bg-[#FAF8F5] text-[#111111] hover:bg-[#EFECE6]',
                    ].join(' ')}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>

            {/* Optional Workers P (used in Race Arena) */}
            {showWorkersInPopover && setNumWorkers && (
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="font-display text-[10px] font-bold uppercase tracking-wider text-[#57554F]">
                    Núcleos (P)
                  </span>
                  <span className="font-mono text-[11px] font-bold">{numWorkers} cores</span>
                </div>
                <div className="grid grid-cols-3 border-2 border-[#111111]">
                  {[2, 4, 8].map((p, i) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setNumWorkers(p)}
                      className={[
                        'py-1 font-mono text-xs font-bold transition-colors',
                        i < 2 ? 'border-r border-[#111111]' : '',
                        numWorkers === p
                          ? 'bg-[#111111] text-[#F4F1EA]'
                          : 'bg-[#FAF8F5] text-[#111111] hover:bg-[#EFECE6]',
                      ].join(' ')}
                    >
                      P={p}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Speed */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="font-display text-[10px] font-bold uppercase tracking-wider text-[#57554F]">
                  Velocidad
                </span>
                <span className="font-mono text-[11px] font-bold">{speed.toFixed(2)}×</span>
              </div>
              <input
                type="range"
                min="0.25"
                max="4"
                step="0.25"
                value={speed}
                onChange={(e) => setSpeed(Number(e.target.value))}
                className="swiss-slider"
              />
            </div>

            {/* Actions: Reshuffle + Classic Example */}
            <div className="pt-2 border-t border-[#111111] flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onShuffle();
                  setOpen(false);
                }}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 border-2 border-[#111111] bg-[#EFECE6] font-mono text-xs font-bold hover:bg-[#111111] hover:text-[#F4F1EA] transition-colors"
              >
                <ShuffleIcon className="w-3.5 h-3.5" />
                <span>Rebarajar</span>
              </button>

              {onLoadClassicExample && (
                <button
                  type="button"
                  onClick={() => {
                    onLoadClassicExample();
                    setOpen(false);
                  }}
                  className="px-2.5 py-1.5 border-2 border-[#111111] bg-[#FAF8F5] font-mono text-xs font-bold hover:bg-[#D99B26] transition-colors"
                  title="Cargar ejemplo clásico de clase"
                >
                  Clásico
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
