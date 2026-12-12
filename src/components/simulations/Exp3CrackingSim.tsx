import React from 'react';
import type { SimulationOutput, SimulationParams } from '../../types/lab';

interface SimProps {
  params: SimulationParams;
  output: SimulationOutput;
  isRunning: boolean;
  selectedEquipment: string | null;
  onSelectEquipment: (id: string) => void;
}

export const Exp3CrackingSim: React.FC<SimProps> = ({
  params,
  output,
  isRunning,
  selectedEquipment,
  onSelectEquipment,
}) => {
  const s = output.streams;
  const flowClass = isRunning ? 'animate-stream' : '';
  const boxCls = (id: string) =>
    `cursor-pointer transition-opacity ${selectedEquipment === id ? 'stroke-teal-600 stroke-2' : 'stroke-navy-900 stroke-[1.5]'}`;
  const heatAlpha = 0.12 + ((Number(params.temperature) - 760) / 120) * 0.35;

  return (
    <div className="w-full">
      <svg viewBox="0 0 880 390" className="w-full h-auto bg-slate-50 rounded-lg border border-slate-200">
        <defs>
          <marker id="arr3-n" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#0f2547" />
          </marker>
          <marker id="arr3-t" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#0d9488" />
          </marker>
        </defs>

        <text x="16" y="24" className="fill-navy-900 text-[12px] font-semibold">
          Steam Cracking Furnace & Olefin Separation Sequence
        </text>
        <text x="16" y="40" className="fill-slate-500 text-[10px] font-mono">
          Feed: {String(params.feedstock).toUpperCase()} ({params.feedFlowRate} kg/h) | COT: {params.temperature} °C | τ: {params.residenceTime} s | Conv: {s.convPct}%
        </text>

        {/* HC Feed & Steam Supply */}
        <g onClick={() => onSelectEquipment('hc-feed')}>
          <rect x="20" y="90" width="90" height="58" rx="6" fill="#ffffff" className={boxCls('hc-feed')} />
          <text x="65" y="114" textAnchor="middle" className="fill-navy-900 text-[10px] font-semibold">HC Feed</text>
          <text x="65" y="132" textAnchor="middle" className="fill-slate-600 text-[9px] font-mono">{params.feedFlowRate} kg/h</text>
        </g>

        <g onClick={() => onSelectEquipment('steam-sup')}>
          <rect x="20" y="176" width="90" height="58" rx="6" fill="#eff6ff" className={boxCls('steam-sup')} />
          <text x="65" y="200" textAnchor="middle" className="fill-navy-900 text-[10px] font-semibold">Dilution Steam</text>
          <text x="65" y="218" textAnchor="middle" className="fill-blue-700 text-[9px] font-mono">{s.steamFlow} kg/h</text>
        </g>

        <path d="M 110 119 L 145 150" fill="none" stroke="#0f2547" strokeWidth="2" markerEnd="url(#arr3-n)" className={flowClass} />
        <path d="M 110 205 L 145 170" fill="none" stroke="#2563eb" strokeWidth="2" markerEnd="url(#arr3-n)" className={flowClass} />

        {/* Mixing Section */}
        <g onClick={() => onSelectEquipment('mixer')}>
          <rect x="148" y="128" width="76" height="66" rx="6" fill="#ffffff" className={boxCls('mixer')} />
          <text x="186" y="156" textAnchor="middle" className="fill-navy-900 text-[10px] font-semibold">Mixing</text>
          <text x="186" y="170" textAnchor="middle" className="fill-slate-500 text-[9px]">Convection</text>
        </g>

        <path d="M 224 161 L 258 161" fill="none" stroke="#0f2547" strokeWidth="2.5" markerEnd="url(#arr3-n)" className={flowClass} />

        {/* Radiant Cracking Furnace */}
        <g onClick={() => onSelectEquipment('furnace')}>
          <rect x="262" y="75" width="150" height="172" rx="8" fill={`rgba(220, 38, 38, ${heatAlpha})`} className={boxCls('furnace')} />
          <text x="337" y="96" textAnchor="middle" className="fill-navy-900 text-[11px] font-semibold">Cracking Furnace</text>
          {/* Serpentine radiant coil */}
          <path
            d="M 282 118 L 392 118 L 392 144 L 282 144 L 282 170 L 392 170 L 392 196 L 282 196 L 282 220 L 408 220"
            fill="none"
            stroke="#b91c1c"
            strokeWidth="4"
            className={flowClass}
          />
          <text x="337" y="238" textAnchor="middle" className="fill-red-900 text-[9px] font-mono font-semibold">
            Radiant Coil @ {params.temperature} °C
          </text>
        </g>

        <path d="M 412 220 L 448 220 L 448 162 L 466 162" fill="none" stroke="#dc2626" strokeWidth="2.5" markerEnd="url(#arr3-n)" className={flowClass} />

        {/* Quench (TLE) */}
        <g onClick={() => onSelectEquipment('quench')}>
          <rect x="470" y="124" width="76" height="76" rx="6" fill="#ecfeff" className={boxCls('quench')} />
          <text x="508" y="155" textAnchor="middle" className="fill-navy-900 text-[10px] font-semibold">Quench</text>
          <text x="508" y="170" textAnchor="middle" className="fill-teal-700 text-[9px]">(TLE)</text>
          <text x="508" y="186" textAnchor="middle" className="fill-slate-500 text-[8px] font-mono">→ 350 °C</text>
        </g>

        <path d="M 546 162 L 572 162" fill="none" stroke="#0d9488" strokeWidth="2.5" markerEnd="url(#arr3-t)" className={flowClass} />

        {/* Fractionation & Compression */}
        <g onClick={() => onSelectEquipment('frac')}>
          <rect x="576" y="114" width="84" height="96" rx="6" fill="#ffffff" className={boxCls('frac')} />
          <text x="618" y="148" textAnchor="middle" className="fill-navy-900 text-[10px] font-semibold">Primary Frac.</text>
          <text x="618" y="164" textAnchor="middle" className="fill-navy-900 text-[10px] font-semibold">&amp; Comp.</text>
          <text x="618" y="184" textAnchor="middle" className="fill-slate-500 text-[8px] font-mono">35 bar</text>
        </g>

        <path d="M 660 162 L 690 162" fill="none" stroke="#0d9488" strokeWidth="2.5" markerEnd="url(#arr3-t)" className={flowClass} />

        {/* Separation Columns -> 5 product streams */}
        <g onClick={() => onSelectEquipment('sep-cols')}>
          <rect x="694" y="72" width="60" height="190" rx="10" fill="#ffffff" className={boxCls('sep-cols')} />
          <text x="724" y="148" textAnchor="middle" className="fill-navy-900 text-[9px] font-semibold">Cryo</text>
          <text x="724" y="162" textAnchor="middle" className="fill-navy-900 text-[9px] font-semibold">Splitters</text>
        </g>

        {[
          { y: 84, label: 'H2', val: `${s.mH2} kg/h`, col: '#2563eb' },
          { y: 120, label: 'CH4', val: `${s.mCH4} kg/h`, col: '#64748b' },
          { y: 156, label: 'C2H4', val: `${s.mC2H4} kg/h`, col: '#0d9488' },
          { y: 192, label: 'C3H6', val: `${s.mC3H6} kg/h`, col: '#0f2547' },
          { y: 228, label: 'C4+', val: `${s.mC4} kg/h`, col: '#d97706' },
        ].map((st) => (
          <g key={st.label}>
            <path d={`M 754 ${st.y + 12} L 780 ${st.y + 12}`} fill="none" stroke={st.col} strokeWidth="2" markerEnd="url(#arr3-t)" className={flowClass} />
            <rect x="784" y={st.y - 2} width="84" height="28" rx="4" fill="#ffffff" stroke={st.col} strokeWidth="1" />
            <text x="826" y={st.y + 10} textAnchor="middle" className="fill-navy-900 text-[9px] font-semibold">{st.label}</text>
            <text x="826" y={st.y + 21} textAnchor="middle" className="fill-slate-700 text-[9px] font-mono">{st.val}</text>
          </g>
        ))}

        {/* Molecular Breakdown Visual Strip */}
        <rect x="20" y="280" width="848" height="90" rx="8" fill="#ffffff" stroke="#e2e8f0" />
        <text x="36" y="302" className="fill-navy-900 text-[10px] font-semibold">
          Simplified Molecular Scission Visual ({String(params.feedstock).toUpperCase()} Feed → Light Olefins)
        </text>
        <text x="36" y="324" className="fill-teal-700 text-[11px] font-mono">
          {params.feedstock === 'ethane'
            ? 'H3C—CH3 (Ethane)  ──[830°C]──▶  H2C═CH2 (Ethylene) + H—H'
            : params.feedstock === 'propane'
            ? 'H3C—CH2—CH3 (Propane)  ──[Δ]──▶  H2C═CH—CH3 (Propylene) + H2   &   H2C═CH2 + CH4'
            : 'C6–C9 Naphtha Chains  ──[Δ, Steam]──▶  C2H4 + C3H6 + C4H6 + CH4 + H2'}
        </text>
        <text x="36" y="350" className="fill-slate-600 text-[10px] font-mono">
          Unconverted Recycle Feed: {s.unconvertedMass} kg/h  |  Total Mass Balance Closed: {params.feedFlowRate} kg/h in = {params.feedFlowRate} kg/h out
        </text>
      </svg>
    </div>
  );
};
