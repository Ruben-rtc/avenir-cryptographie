import React from 'react';

/**
 * Bespoke holographic & frosted-prism vector sculptures matching the user's moodboard:
 * swirling iridescent chrome-glass rings, crystalline lattice prism, and quantum disruption visual.
 */

export const HolographicHybridRings: React.FC = () => (
  <svg viewBox="0 0 520 300" className="art-svg" aria-hidden="true">
    <defs>
      <linearGradient id="ringBlue" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#9ED4FF" />
        <stop offset="50%" stopColor="#4F8DFF" />
        <stop offset="100%" stopColor="#7C5CFF" />
      </linearGradient>
      <linearGradient id="ringPrism" x1="0%" y1="100%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#6EC6FF" />
        <stop offset="38%" stopColor="#D39BFF" />
        <stop offset="72%" stopColor="#FFB893" />
        <stop offset="100%" stopColor="#FFFFFF" />
      </linearGradient>
      <filter id="softGlow" x="-30%" y="-30%" width="160%" height="160%">
        <feGaussianBlur stdDeviation="12" result="blur" />
        <feMerge>
          <feMergeNode in="blur" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
    </defs>

    {/* Ambient halo */}
    <ellipse cx="205" cy="128" rx="92" ry="92" fill="rgba(90,155,255,0.14)" filter="url(#softGlow)" />
    <ellipse cx="315" cy="128" rx="92" ry="92" fill="rgba(255,176,138,0.14)" filter="url(#softGlow)" />

    {/* Left Ring — Classical X25519 / ECDSA */}
    <circle
      cx="205"
      cy="126"
      r="76"
      fill="none"
      stroke="url(#ringBlue)"
      strokeWidth="22"
      strokeOpacity="0.88"
      filter="url(#softGlow)"
    />
    <circle
      cx="205"
      cy="126"
      r="76"
      fill="none"
      stroke="rgba(255,255,255,0.55)"
      strokeWidth="2"
    />

    {/* Right Ring — Post-Quantum ML-KEM / ML-DSA */}
    <circle
      cx="315"
      cy="126"
      r="76"
      fill="none"
      stroke="url(#ringPrism)"
      strokeWidth="22"
      strokeOpacity="0.92"
      filter="url(#softGlow)"
    />
    <circle
      cx="315"
      cy="126"
      r="76"
      fill="none"
      stroke="rgba(255,255,255,0.68)"
      strokeWidth="2"
    />

    {/* Interlock specular node */}
    <circle cx="260" cy="126" r="14" fill="url(#ringPrism)" filter="url(#softGlow)" />
    <circle cx="260" cy="126" r="6" fill="#ffffff" />

    {/* Cleanly separated 2-line labels */}
    <text x="140" y="250" textAnchor="middle" fill="#A5CAFF" fontSize="16" fontWeight="800" fontFamily="Plus Jakarta Sans, sans-serif">
      CLASSIQUE
    </text>
    <text x="140" y="274" textAnchor="middle" fill="rgba(220,235,255,0.82)" fontSize="14" fontWeight="600" fontFamily="Plus Jakarta Sans, sans-serif">
      ECDSA / X25519
    </text>

    <text x="380" y="250" textAnchor="middle" fill="#FFD1B8" fontSize="16" fontWeight="800" fontFamily="Plus Jakarta Sans, sans-serif">
      POST-QUANTIQUE
    </text>
    <text x="380" y="274" textAnchor="middle" fill="rgba(255,230,215,0.85)" fontSize="14" fontWeight="600" fontFamily="Plus Jakarta Sans, sans-serif">
      ML-DSA / ML-KEM
    </text>
  </svg>
);

export const HolographicEmblem: React.FC = () => (
  <svg viewBox="0 0 260 260" className="art-emblem" aria-hidden="true">
    <defs>
      <radialGradient id="holoCore" cx="35%" cy="30%" r="75%">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="28%" stopColor="#86D4FF" />
        <stop offset="60%" stopColor="#C49BFF" />
        <stop offset="88%" stopColor="#FFB48C" />
        <stop offset="100%" stopColor="#5D8BFF" />
      </radialGradient>
      <filter id="emblemGlow" x="-25%" y="-25%" width="150%" height="150%">
        <feGaussianBlur stdDeviation="8" result="b" />
        <feMerge>
          <feMergeNode in="b" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
    </defs>
    {/* Inspired by the four-lobe iridescent clover/prism emblem from user moodboard */}
    <g filter="url(#emblemGlow)">
      <circle cx="96" cy="96" r="54" fill="url(#holoCore)" fillOpacity="0.88" />
      <circle cx="164" cy="96" r="54" fill="url(#holoCore)" fillOpacity="0.85" />
      <circle cx="96" cy="164" r="54" fill="url(#holoCore)" fillOpacity="0.85" />
      <circle cx="164" cy="164" r="54" fill="url(#holoCore)" fillOpacity="0.88" />
    </g>
    {/* Crisp dark editorial cuts matching moodboard image #9 */}
    <line x1="100" y1="106" x2="148" y2="58" stroke="#060B12" strokeWidth="7" strokeLinecap="round" />
    <line x1="112" y1="202" x2="160" y2="154" stroke="#060B12" strokeWidth="7" strokeLinecap="round" />
  </svg>
);

export const QuantumLatticeArt: React.FC = () => {
  const nodes = [
    [60, 70], [150, 45], [240, 75], [330, 50],
    [45, 155], [140, 130], [235, 160], [325, 135],
    [80, 230], [175, 210], [270, 235],
  ];
  const edges = [
    [0,1],[1,2],[2,3],[0,4],[1,5],[2,6],[3,7],
    [4,5],[5,6],[6,7],[4,8],[5,9],[6,10],[8,9],[9,10],[1,4],[2,5],[5,10],
  ];

  return (
    <svg viewBox="0 0 380 270" className="art-svg" aria-hidden="true">
      <defs>
        <linearGradient id="latLine" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#6BB8FF" stopOpacity="0.7" />
          <stop offset="50%" stopColor="#C89BFF" stopOpacity="0.75" />
          <stop offset="100%" stopColor="#FFB893" stopOpacity="0.7" />
        </linearGradient>
        <radialGradient id="latNode" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="45%" stopColor="#8CC6FF" />
          <stop offset="100%" stopColor="#B88CFF" />
        </radialGradient>
        <filter id="nodeGlow" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="5" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      {edges.map(([a, b], i) => (
        <line
          key={i}
          x1={nodes[a][0]}
          y1={nodes[a][1]}
          x2={nodes[b][0]}
          y2={nodes[b][1]}
          stroke="url(#latLine)"
          strokeWidth="2.2"
        />
      ))}
      {nodes.map(([x, y], i) => (
        <g key={i} filter="url(#nodeGlow)">
          <circle cx={x} cy={y} r={i % 3 === 0 ? 11 : 8} fill="url(#latNode)" />
          <circle cx={x - 2} cy={y - 2} r={2.8} fill="#FFFFFF" opacity="0.9" />
        </g>
      ))}
    </svg>
  );
};
