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

const MIN_WIDTH = 340;
const MIN_HEIGHT = 210;

/**
 * Non-blocking, draggable & 8-direction MS Windows-style resizable
 * Swiss Brutalist floating pop-up for live line-by-line Python code execution.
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
  const [rect, setRect] = useState(() => {
    const w = typeof window !== 'undefined' ? Math.min(520, window.innerWidth - 32) : 520;
    const h = 380;
    const x = typeof window !== 'undefined' ? Math.max(16, window.innerWidth - w - 16) : 16;
    const y = typeof window !== 'undefined' ? Math.max(64, window.innerHeight - h - 44) : 64;
    return { x, y, width: w, height: h };
  });

  const actionRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const handleEsc = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [open, onClose]);

  useEffect(() => {
    const handleMouseMove = (e) => {
      const act = actionRef.current;
      if (!act) return;

      const dx = e.clientX - act.startMouseX;
      const dy = e.clientY - act.startMouseY;
      const maxW = window.innerWidth - 16;
      const maxH = window.innerHeight - 16;

      if (act.type === 'drag') {
        const nextX = Math.max(0, Math.min(window.innerWidth - act.startRect.width, act.startRect.x + dx));
        const nextY = Math.max(0, Math.min(window.innerHeight - 44, act.startRect.y + dy));
        setRect((prev) => ({ ...prev, x: nextX, y: nextY }));
        return;
      }

      if (act.type === 'resize') {
        const { dir, startRect } = act;
        let { x, y, width, height } = startRect;

        if (dir.includes('e')) {
          width = Math.max(MIN_WIDTH, Math.min(maxW - x, startRect.width + dx));
        }
        if (dir.includes('s')) {
          height = Math.max(MIN_HEIGHT, Math.min(maxH - y, startRect.height + dy));
        }
        if (dir.includes('w')) {
          const proposedW = Math.max(MIN_WIDTH, Math.min(startRect.x + startRect.width, startRect.width - dx));
          x = startRect.x + (startRect.width - proposedW);
          width = proposedW;
        }
        if (dir.includes('n')) {
          const proposedH = Math.max(MIN_HEIGHT, Math.min(startRect.y + startRect.height, startRect.height - dy));
          y = startRect.y + (startRect.height - proposedH);
          height = proposedH;
        }

        setRect({ x, y, width, height });
      }
    };

    const handleMouseUp = () => {
      if (actionRef.current) {
        actionRef.current = null;
        document.body.style.userSelect = '';
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, []);

  if (!open) return null;

  const startDrag = (e) => {
    if (e.target.closest('button')) return;
    document.body.style.userSelect = 'none';
    actionRef.current = {
      type: 'drag',
      startMouseX: e.clientX,
      startMouseY: e.clientY,
      startRect: { ...rect },
    };
  };

  const startResize = (dir) => (e) => {
    e.preventDefault();
    e.stopPropagation();
    document.body.style.userSelect = 'none';
    actionRef.current = {
      type: 'resize',
      dir,
      startMouseX: e.clientX,
      startMouseY: e.clientY,
      startRect: { ...rect },
    };
  };

  return (
    <div
      role="dialog"
      aria-label={`Código Python · ${algoName}`}
      style={{
        left: `${rect.x}px`,
        top: `${rect.y}px`,
        width: `${rect.width}px`,
        height: `${rect.height}px`,
      }}
      className="fixed z-40 bg-[#FAF8F5] border-2 border-[#111111] shadow-brutal-lg flex flex-col"
    >
      {/* 8-direction MS Windows-style border & corner resize handles */}
      <div onMouseDown={startResize('n')} className="absolute -top-1.5 left-2 right-2 h-2.5 cursor-ns-resize z-50" />
      <div onMouseDown={startResize('s')} className="absolute -bottom-1.5 left-2 right-2 h-2.5 cursor-ns-resize z-50" />
      <div onMouseDown={startResize('w')} className="absolute top-2 bottom-2 -left-1.5 w-2.5 cursor-ew-resize z-50" />
      <div onMouseDown={startResize('e')} className="absolute top-2 bottom-2 -right-1.5 w-2.5 cursor-ew-resize z-50" />
      <div onMouseDown={startResize('nw')} className="absolute -top-1.5 -left-1.5 w-3.5 h-3.5 cursor-nwse-resize z-50" />
      <div onMouseDown={startResize('ne')} className="absolute -top-1.5 -right-1.5 w-3.5 h-3.5 cursor-nesw-resize z-50" />
      <div onMouseDown={startResize('sw')} className="absolute -bottom-1.5 -left-1.5 w-3.5 h-3.5 cursor-nesw-resize z-50" />
      <div onMouseDown={startResize('se')} className="absolute -bottom-1.5 -right-1.5 w-3.5 h-3.5 cursor-nwse-resize z-50" />

      {/* Draggable Header Bar with Live Playback Controls */}
      <div
        onMouseDown={startDrag}
        className="shrink-0 px-3 py-2 bg-[#111111] text-[#F4F1EA] flex items-center justify-between gap-2 cursor-move select-none"
        title="Arrastra para mover · Bordes para redimensionar"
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
      <div className="flex-1 min-h-0 overflow-auto p-2.5 bg-[#F4F1EA]">
        <CodeViewer selectedAlgo={selectedAlgo} activeLine={activeLine} />
      </div>

      {/* Subtle Bottom-Right Grip Indicator */}
      <div
        onMouseDown={startResize('se')}
        title="Redimensionar ventana"
        className="absolute bottom-0.5 right-0.5 w-3 h-3 cursor-nwse-resize pointer-events-auto flex items-end justify-end p-0.5"
      >
        <svg viewBox="0 0 8 8" className="w-2.5 h-2.5 text-[#111111]/60" fill="none">
          <line x1="2" y1="8" x2="8" y2="2" stroke="currentColor" strokeWidth="1.2" />
          <line x1="5" y1="8" x2="8" y2="5" stroke="currentColor" strokeWidth="1.2" />
        </svg>
      </div>
    </div>
  );
}
