import React, { useState } from 'react';
import { PARALLEL_ALGORITHMS } from '../algorithms';
import { CopyIcon } from './SwissIcons';

export default function CodeViewer({ selectedAlgo, activeLine }) {
  const algo = PARALLEL_ALGORITHMS[selectedAlgo] || PARALLEL_ALGORITHMS.mergesort;
  const codeLines = algo?.code || [];
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(codeLines.join('\n'));
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="border-2 border-[#111111] bg-[#FAF8F5] text-[#111111] rounded-none overflow-hidden">
      {/* Top bar */}
      <div className="flex items-center justify-between gap-2 px-3 py-2 bg-[#EFECE6] border-b-2 border-[#111111]">
        <div className="flex items-center gap-2 min-w-0">
          <span className="font-mono text-xs font-bold text-[#111111] truncate">
            {algo.id}_paralelo.py
          </span>
          {activeLine && (
            <span className="shrink-0 px-1.5 py-0.5 bg-[#D9381E] text-[#FAF8F5] border border-[#111111] font-mono text-[10px] font-bold uppercase leading-none">
              Línea {activeLine}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={handleCopy}
          title="Copiar código fuente"
          className={[
            'shrink-0 inline-flex items-center gap-1.5 px-2 py-1 border border-[#111111] font-mono text-[11px] font-bold rounded-none transition-colors',
            copied
              ? 'bg-[#2A6F4E] text-[#FAF8F5]'
              : 'bg-[#FAF8F5] text-[#111111] hover:bg-[#111111] hover:text-[#F4F1EA]',
          ].join(' ')}
        >
          <CopyIcon className="w-3.5 h-3.5" />
          <span>{copied ? 'Copiado' : 'Copiar'}</span>
        </button>
      </div>

      {/* Code lines */}
      <div className="py-2 font-mono text-xs leading-relaxed overflow-x-auto">
        {codeLines.map((line, idx) => {
          const lineNum = idx + 1;
          const isActive = activeLine === lineNum;
          const isComment = line.trim().startsWith('#');

          return (
            <div
              key={idx}
              className={[
                'flex items-baseline px-3 py-0.5 whitespace-pre',
                isActive
                  ? 'bg-[#FBF1DC] border-l-4 border-[#D9381E] pl-2 font-semibold text-[#111111]'
                  : 'border-l-4 border-transparent text-[#111111]',
              ].join(' ')}
            >
              <span className="w-7 shrink-0 select-none text-right pr-3 text-[#57554F]">
                {lineNum}
              </span>
              <span className={isComment ? 'text-[#57554F]' : undefined}>
                {line}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
