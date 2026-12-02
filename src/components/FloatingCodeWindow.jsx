import React, { useState, useRef, useEffect } from 'react';
import CodeViewer from './CodeViewer';
import {
  PythonLogoIcon,
  CloseIcon,
  PlayIcon,
  PauseIcon,
  StepBackIcon,
  StepForwardIcon,
} from './SwissIcons';

/**
 * Non-blocking, draggable Swiss Brutalist floating pop-up for live line-by-line
 * Python code execution while the simulation runs.
 */
export default function FloatingCodeWindow({
  open,
  onClose,
  selectedAlgo,
  algoName,
  activeLine,
  isPlaying,
  setIsPlaying,
  currentStepIndex,
  totalSteps,
  onStepBack,
  onStepForward,
}) {
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const dragStartRef = useRef({ mouseX: 0, mouseY: 0, startX: 0, startY: 0 });

  useEffect(() => {
    if (!open) return;
    const handleEsc = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [open, onClose]);

  useEffect(() => {
    if (!dragging) return;
    const handleMove = (e) => {
      const dx = e.clientX - dragStartRef.current.mouseX;
      const dy = e.clientY - dragStartRef.current.mouseY;
      setPos({
        x: dragStartRef.current.startX + dx,
        y: dragStartRef.current.startY + dy,
      });
    };
    const handleUp = () => setDragging(false);
    window.addEventListener('mousemove', handleMove);
    window.addEventListener('mouseup', handleUp);
    return () => {
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mouseup', handleUp);
    };
  }, [dragging]);

  if (!open) return null;

  const handleHeaderMouseDown = (e) => {
    if (e.target.closest('button')) return;
    setDragging(true);
    dragStartRef.current = {
      mouseX: e.clientX,
      mouseY: e.clientY,
      startX: pos.x,
      startY: pos.y,
    };
  };

  return (
    <div
      role="dialog"
      aria-label={`Código Python · ${algoName}`}
      style={{ transform: `translate3d(${pos.x}px, ${pos.y}px, 0)` }}
      className="fixed bottom-4 right-4 z-40 w-[min(94vw,520px)] max-h-[68vh] bg-[#FAF8F5] border-2 border-[#111111] shadow-brutal-lg flex flex-col overflow-hidden"
    >
      {/* Draggable Header Bar with Live Playback Controls */}
      <div
        onMouseDown={handleHeaderMouseDown}
        className="shrink-0 px-3 py-2 bg-[#111111] text-[#F4F1EA] flex items-center justify-between gap-2 cursor-move select-none"
        title="Arrastra para mover la ventana"
      >
        <div className="flex items-center gap-2 min-w-0">
          <PythonLogoIcon className="w-4 h-4 shrink-0 text-[#F4F1EA]" />
          <div className="min-w-0">
            <div className="font-display text-xs font-bold uppercase tracking-wider truncate">
              {algoName} · Python
            </div>
            <div className="font-mono text-[10px] text-[#EFECE6]/75">
              Paso {currentStepIndex + 1}/{totalSteps} · Línea {activeLine || 1}
            </div>
          </div>
        </div>

        {/* Inline Mini Playback Controls */}
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={onStepBack}
            disabled={currentStepIndex <= 0}
            title="Paso anterior"
            aria-label="Paso anterior"
            className="p-1 border border-[#F4F1EA]/40 hover:bg-[#FAF8F5] hover:text-[#111111] disabled:opacity-35 transition-colors"
          >
            <StepBackIcon className="w-3 h-3" />
          </button>
          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            title={isPlaying ? 'Pausar' : 'Iniciar'}
            aria-label={isPlaying ? 'Pausar' : 'Iniciar'}
            className={[
              'px-2 py-1 border font-mono text-[10px] font-bold inline-flex items-center gap-1 transition-colors',
              isPlaying
                ? 'bg-[#D9381E] border-[#D9381E] text-[#FAF8F5]'
                : 'bg-[#FAF8F5] border-[#FAF8F5] text-[#111111] hover:bg-[#D99B26] hover:border-[#D99B26]',
            ].join(' ')}
          >
            {isPlaying ? <PauseIcon className="w-3 h-3" /> : <PlayIcon className="w-3 h-3" />}
            <span>{isPlaying ? 'Pausa' : 'Ejecutar'}</span>
          </button>
          <button
            type="button"
            onClick={onStepForward}
            disabled={currentStepIndex >= totalSteps - 1}
            title="Paso siguiente"
            aria-label="Paso siguiente"
            className="p-1 border border-[#F4F1EA]/40 hover:bg-[#FAF8F5] hover:text-[#111111] disabled:opacity-35 transition-colors"
          >
            <StepForwardIcon className="w-3 h-3" />
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar código Python"
            title="Cerrar (Esc)"
            className="ml-1 p-1 border border-[#F4F1EA]/40 hover:bg-[#D9381E] hover:border-[#D9381E] transition-colors"
          >
            <CloseIcon className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Synchronized Code Content */}
      <div className="flex-1 min-h-0 overflow-y-auto p-2.5 bg-[#F4F1EA]">
        <CodeViewer selectedAlgo={selectedAlgo} activeLine={activeLine} />
      </div>
    </div>
  );
}
