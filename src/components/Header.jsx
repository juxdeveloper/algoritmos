import React, { useState } from 'react';
import { OrdenadorLogo, CloseIcon } from './SwissIcons';

const NAV_TABS = [
  { id: 'simulator', num: '01', label: 'Simulador' },
  { id: 'race', num: '02', label: 'Arena de Carreras' },
  { id: 'amdahl', num: '03', label: 'Ley de Amdahl & GIL' },
  { id: 'theory', num: '04', label: 'Matriz Teórica' },
];

export default function Header({ activeTab, setActiveTab }) {
  const [infoOpen, setInfoOpen] = useState(false);

  return (
    <>
      <header className="shrink-0 bg-[#FAF8F5] border-b-2 border-[#111111] flex flex-col lg:flex-row lg:items-stretch justify-between">
        {/* Brand Block */}
        <div className="flex items-center justify-between px-3 py-2 lg:py-0 lg:px-4 border-b-2 lg:border-b-0 lg:border-r-2 border-[#111111] shrink-0">
          <div className="flex items-center gap-3">
            <OrdenadorLogo className="w-9 h-9 shrink-0" />
            <div className="leading-none">
              <div className="flex items-baseline gap-2">
                <h1 className="font-display text-lg lg:text-xl font-bold tracking-tight uppercase text-[#111111]">
                  Ordenador
                </h1>
              </div>
              <p className="text-[11px] font-mono text-[#57554F] mt-0.5 tracking-tight">
                Laboratorio de Algoritmos Paralelos · EDA II
              </p>
            </div>
          </div>

          {/* Mobile [ i ] trigger */}
          <button
            type="button"
            onClick={() => setInfoOpen(true)}
            title="Información académica y atajos"
            aria-label="Información académica y atajos"
            className="lg:hidden whitespace-nowrap shrink-0 font-mono text-xs font-bold px-2.5 py-1.5 border-2 border-[#111111] bg-[#F4F1EA] hover:bg-[#111111] hover:text-[#F4F1EA] transition-colors"
          >
            [ i ]
          </button>
        </div>

        {/* 4 Stark Numbered Swiss Architectural Index Tabs */}
        <nav
          aria-label="Navegación principal"
          className="flex-1 grid grid-cols-2 sm:grid-cols-4 lg:flex lg:items-stretch"
        >
          {NAV_TABS.map((tab, idx) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={[
                  'flex-1 flex items-center justify-center lg:justify-start gap-2 px-3 py-2.5 lg:py-3 text-left transition-colors',
                  idx < NAV_TABS.length - 1 ? 'border-r border-[#111111] lg:border-r-2' : '',
                  idx < 2 ? 'border-b sm:border-b-0 border-[#111111]' : '',
                  isActive
                    ? 'bg-[#111111] text-[#F4F1EA]'
                    : 'bg-[#FAF8F5] text-[#111111] hover:bg-[#EFECE6]',
                ].join(' ')}
              >
                <span
                  className={[
                    'font-mono text-[11px] font-bold px-1 py-0.5 border',
                    isActive
                      ? 'border-[#D9381E] bg-[#D9381E] text-[#FAF8F5]'
                      : 'border-[#111111] text-[#111111]',
                  ].join(' ')}
                >
                  {tab.num}
                </span>
                <span className="font-display text-xs xl:text-[13px] font-bold tracking-tight uppercase truncate">
                  {tab.label}
                </span>
              </button>
            );
          })}
        </nav>

        {/* Desktop subtle [ i ] modal trigger */}
        <div className="hidden lg:flex items-stretch border-l-2 border-[#111111] shrink-0">
          <button
            type="button"
            onClick={() => setInfoOpen(true)}
            title="Créditos académicos y atajos de teclado"
            aria-label="Créditos académicos y atajos de teclado"
            className="px-3.5 font-mono text-xs font-bold bg-[#EFECE6] text-[#111111] hover:bg-[#111111] hover:text-[#F4F1EA] transition-colors flex items-center justify-center"
          >
            [ i ]
          </button>
        </div>
      </header>

      {/* Academic Credits & Keyboard Shortcuts Modal */}
      {infoOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#111111]/40 flex items-center justify-center p-4"
          onClick={() => setInfoOpen(false)}
        >
          <div
            className="w-full max-w-md bg-[#FAF8F5] border-2 border-[#111111] shadow-brutal-lg"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-4 py-2.5 bg-[#111111] text-[#F4F1EA]">
              <span className="font-display text-xs font-bold uppercase tracking-wider">
                Ficha Académica · Ordenador
              </span>
              <button
                type="button"
                onClick={() => setInfoOpen(false)}
                className="p-1 hover:text-[#D9381E] transition-colors"
                aria-label="Cerrar"
              >
                <CloseIcon className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 space-y-4 text-xs">
              <div className="border-b border-[#111111] pb-3 space-y-1">
                <div className="font-display font-bold uppercase text-[11px] text-[#57554F]">
                  Institución &amp; Curso
                </div>
                <p className="font-semibold text-[#111111]">
                  Estructuras de Datos y Algoritmos II · Facultad de Ingeniería UNAM
                </p>
                <p className="text-[#57554F]">
                  Equipo: Algoritmos de Ordenamiento Paralelos · Semestre 2026
                </p>
              </div>

              <div className="border-b border-[#111111] pb-3">
                <div className="font-display font-bold uppercase text-[11px] text-[#57554F] mb-2">
                  Atajos del Simulador
                </div>
                <div className="grid grid-cols-2 gap-1.5 font-mono text-[11px]">
                  <div className="flex items-center justify-between border border-[#111111] px-2 py-1 bg-[#F4F1EA]">
                    <span>Play / Pausa</span>
                    <kbd className="font-bold">[Espacio]</kbd>
                  </div>
                  <div className="flex items-center justify-between border border-[#111111] px-2 py-1 bg-[#F4F1EA]">
                    <span>Paso sig. / ant.</span>
                    <kbd className="font-bold">[← / →]</kbd>
                  </div>
                  <div className="flex items-center justify-between border border-[#111111] px-2 py-1 bg-[#F4F1EA]">
                    <span>Reiniciar</span>
                    <kbd className="font-bold">[R]</kbd>
                  </div>
                  <div className="flex items-center justify-between border border-[#111111] px-2 py-1 bg-[#F4F1EA]">
                    <span>Cerrar panel</span>
                    <kbd className="font-bold">[Esc]</kbd>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between text-[11px] font-mono">
                <span className="text-[#57554F]">Repositorio fuente</span>
                <a
                  href="https://github.com/UNAM-FI-EDAII-2026-1/eda-2-juxdeveloper/pull/27"
                  target="_blank"
                  rel="noreferrer"
                  className="font-bold underline text-[#1B4965] hover:text-[#D9381E]"
                >
                  PR #27 (rama simulacion)
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
