import React from 'react';

/**
 * 6 bespoke, hand-crafted geometric inline SVG logos — one per parallel sorting algorithm.
 * Strictly Swiss Brutalist Academic: 24x24 viewBox, crisp 1.75px–2px #111111 strokes
 * + single functional Swiss print ink accent fill.
 */
export default function AlgorithmIcon({ algoId, className = 'w-5 h-5', inverted = false }) {
  const stroke = inverted ? '#F4F1EA' : '#111111';
  const paper = inverted ? '#111111' : '#FAF8F5';

  switch (algoId) {
    case 'mergesort':
      // Symmetrical binary fork-join tree converging into one ordered column
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          {/* Top split nodes */}
          <rect x="2.5" y="2.5" width="5" height="4" fill="#D9381E" stroke={stroke} strokeWidth="1.6" />
          <rect x="9.5" y="2.5" width="5" height="4" fill={paper} stroke={stroke} strokeWidth="1.6" />
          <rect x="16.5" y="2.5" width="5" height="4" fill={paper} stroke={stroke} strokeWidth="1.6" />
          {/* Converging orthogonal tree branches */}
          <path d="M5 6.5V10H12V13.5M12 6.5V13.5M19 6.5V10H12" stroke={stroke} strokeWidth="1.75" />
          {/* Unified ordered output column */}
          <rect x="6" y="13.5" width="12" height="8" fill={paper} stroke={stroke} strokeWidth="1.75" />
          <line x1="8.5" y1="16.2" x2="15.5" y2="16.2" stroke="#D9381E" strokeWidth="1.6" />
          <line x1="8.5" y1="18.8" x2="15.5" y2="18.8" stroke={stroke} strokeWidth="1.6" />
        </svg>
      );

    case 'quicksort':
      // Sharp fulcrum/pivot wedge splitting elements left (<) and right (>)
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          {/* Left (<) and Right (>) partition blocks */}
          <rect x="2.5" y="4" width="6.5" height="5.5" fill={paper} stroke={stroke} strokeWidth="1.7" />
          <rect x="15" y="4" width="6.5" height="5.5" fill={paper} stroke={stroke} strokeWidth="1.7" />
          {/* Split arrows */}
          <path d="M10.5 6.75H9M13.5 6.75H15" stroke={stroke} strokeWidth="1.6" />
          {/* Central sharp fulcrum/pivot wedge */}
          <polygon points="12,10 17.5,20.5 6.5,20.5" fill="#D99B26" stroke={stroke} strokeWidth="1.8" />
          <line x1="12" y1="3" x2="12" y2="10" stroke={stroke} strokeWidth="1.8" />
        </svg>
      );

    case 'bucket':
      // Row of 3 stark geometric bins/containers catching sorted blocks
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          {/* Falling input blocks */}
          <rect x="4" y="2.5" width="3" height="3" fill="#2A6F4E" stroke={stroke} strokeWidth="1.3" />
          <rect x="10.5" y="4" width="3" height="3" fill="#2A6F4E" stroke={stroke} strokeWidth="1.3" />
          <rect x="17" y="2.5" width="3" height="3" fill="#2A6F4E" stroke={stroke} strokeWidth="1.3" />
          {/* 3 stark U-shaped bins */}
          <path d="M2.5 10V20.5H8.5V10" stroke={stroke} strokeWidth="1.8" />
          <path d="M9 10V20.5H15V10" stroke={stroke} strokeWidth="1.8" />
          <path d="M15.5 10V20.5H21.5V10" stroke={stroke} strokeWidth="1.8" />
          {/* Caught blocks inside bins */}
          <rect x="4" y="15.5" width="3" height="3.5" fill="#2A6F4E" />
          <rect x="10.5" y="13.5" width="3" height="5.5" fill="#2A6F4E" />
          <rect x="17" y="16.5" width="3" height="2.5" fill="#2A6F4E" />
        </svg>
      );

    case 'radix':
      // Stacked positional digit matrix (0|1|9) with a column-scan reticle
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          {/* Outer matrix frame */}
          <rect x="2.5" y="3.5" width="19" height="17" fill={paper} stroke={stroke} strokeWidth="1.75" />
          {/* Active LSD column highlight reticle */}
          <rect x="15" y="3.5" width="6.5" height="17" fill="#1B4965" stroke={stroke} strokeWidth="1.75" />
          {/* Matrix grid lines */}
          <line x1="9" y1="3.5" x2="9" y2="20.5" stroke={stroke} strokeWidth="1.4" />
          <line x1="2.5" y1="9.2" x2="21.5" y2="9.2" stroke={stroke} strokeWidth="1.4" />
          <line x1="2.5" y1="14.8" x2="21.5" y2="14.8" stroke={stroke} strokeWidth="1.4" />
          {/* Digit markers in active column */}
          <rect x="17.2" y="5.5" width="2.1" height="2" fill="#FAF8F5" />
          <rect x="17.2" y="11" width="2.1" height="2" fill="#FAF8F5" />
          <rect x="17.2" y="16.6" width="2.1" height="2" fill="#FAF8F5" />
        </svg>
      );

    case 'samplesort':
      // Central splitter prism broadcasting lines out to distributed cluster nodes
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          {/* Broadcast lines from central splitter to 4 corner MPI nodes */}
          <line x1="12" y1="12" x2="5" y2="5" stroke={stroke} strokeWidth="1.6" />
          <line x1="12" y1="12" x2="19" y2="5" stroke={stroke} strokeWidth="1.6" />
          <line x1="12" y1="12" x2="5" y2="19" stroke={stroke} strokeWidth="1.6" />
          <line x1="12" y1="12" x2="19" y2="19" stroke={stroke} strokeWidth="1.6" />
          {/* 4 distributed cluster nodes */}
          <rect x="2.5" y="2.5" width="4.5" height="4.5" fill={paper} stroke={stroke} strokeWidth="1.6" />
          <rect x="17" y="2.5" width="4.5" height="4.5" fill={paper} stroke={stroke} strokeWidth="1.6" />
          <rect x="2.5" y="17" width="4.5" height="4.5" fill={paper} stroke={stroke} strokeWidth="1.6" />
          <rect x="17" y="17" width="4.5" height="4.5" fill={paper} stroke={stroke} strokeWidth="1.6" />
          {/* Central splitter diamond prism */}
          <polygon points="12,7.5 16.5,12 12,16.5 7.5,12" fill="#D9381E" stroke={stroke} strokeWidth="1.75" />
        </svg>
      );

    case 'bitonic':
      // Crisscrossing Batcher comparator network wires with up/down (↑↓) arrows
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          {/* 4 horizontal network wires */}
          <line x1="2" y1="5" x2="22" y2="5" stroke={stroke} strokeWidth="1.5" />
          <line x1="2" y1="10" x2="22" y2="10" stroke={stroke} strokeWidth="1.5" />
          <line x1="2" y1="14" x2="22" y2="14" stroke={stroke} strokeWidth="1.5" />
          <line x1="2" y1="19" x2="22" y2="19" stroke={stroke} strokeWidth="1.5" />
          {/* Vertical comparator bars */}
          <line x1="7.5" y1="5" x2="7.5" y2="14" stroke="#1B4965" strokeWidth="2.2" />
          <line x1="16.5" y1="10" x2="16.5" y2="19" stroke="#D9381E" strokeWidth="2.2" />
          {/* Up arrow on left comparator */}
          <polygon points="7.5,3 5.2,6.5 9.8,6.5" fill="#1B4965" />
          {/* Down arrow on right comparator */}
          <polygon points="16.5,21 14.2,17.5 18.8,17.5" fill="#D9381E" />
          {/* Terminal dots */}
          <rect x="6" y="12.5" width="3" height="3" fill={stroke} />
          <rect x="15" y="8.5" width="3" height="3" fill={stroke} />
        </svg>
      );

    default:
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect x="3" y="3" width="18" height="18" stroke={stroke} strokeWidth="1.75" />
        </svg>
      );
  }
}
