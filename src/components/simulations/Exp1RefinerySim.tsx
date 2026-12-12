import React from 'react';
import type { SimulationOutput, SimulationParams } from '../../types/lab';

interface SimProps {
  params: SimulationParams;
  output: SimulationOutput;
  isRunning: boolean;
  selectedEquipment: string | null;
  onSelectEquipment: (id: string) => void;
}

export const Exp1RefinerySim: React.FC<SimProps> = ({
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

  return (
    <div className="w-full">
      <svg viewBox="0 0 880 390" className="w-full h-auto bg-slate-50 rounded-lg border border-slate-200">
        <defs>
          <marker id="arrow-navy" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#0f2547" />
          </marker>
          <marker id="arrow-teal" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#0d9488" />
          </marker>
        </defs>

        {/* Title bar inside PFD */}
        <text x="16" y="24" className="fill-navy-900 text-[12px] font-semibold">
          Integrated Refinery–Petrochemical Complex Process Flow Diagram
        </text>
        <text x="16" y="40" className="fill-slate-500 text-[10px] font-mono">
          Feed: {s.feedLabel} ({params.feedFlowRate} t/h) | Petrochemical Yield: {s.petrochemIntensity} wt%
        </text>

        {/* Feed Tank */}
        <g onClick={() => onSelectEquipment('feed-tank')}>
          <rect x="20" y="135" width="90" height="80" rx="6" fill="#ffffff" className={boxCls('feed-tank')} />
          <rect x="24" y={211 - Math.min(50, Number(params.feedFlowRate) / 10)} width="82" height={Math.min(50, Number(params.feedFlowRate) / 10)} rx="3" fill="#0f2547" fillOpacity="0.14" />
          <text x="65" y="168" textAnchor="middle" className="fill-navy-900 text-[11px] font-semibold">Feed Tank</text>
          <text x="65" y="185" textAnchor="middle" className="fill-slate-600 text-[10px] font-mono">{params.feedFlowRate} t/h</text>
        </g>

        {/* Line: Feed -> CDU */}
        <path d="M 110 175 L 155 175" fill="none" stroke="#0f2547" strokeWidth="2.5" markerEnd="url(#arrow-navy)" className={flowClass} />

        {/* CDU */}
        <g onClick={() => onSelectEquipment('cdu')}>
          <rect x="160" y="95" width="76" height="175" rx="18" fill="#ffffff" className={boxCls('cdu')} />
          <line x1="170" y1="130" x2="226" y2="130" stroke="#cbd5e1" strokeDasharray="3 2" />
          <line x1="170" y1="165" x2="226" y2="165" stroke="#cbd5e1" strokeDasharray="3 2" />
          <line x1="170" y1="205" x2="226" y2="205" stroke="#cbd5e1" strokeDasharray="3 2" />
          <line x1="170" y1="238" x2="226" y2="238" stroke="#cbd5e1" strokeDasharray="3 2" />
          <text x="198" y="118" textAnchor="middle" className="fill-navy-900 text-[11px] font-semibold">CDU</text>
          <text x="198" y="152" textAnchor="middle" className="fill-slate-500 text-[9px]">LPG</text>
          <text x="198" y="188" textAnchor="middle" className="fill-teal-700 text-[9px] font-semibold">Naphtha</text>
          <text x="198" y="224" textAnchor="middle" className="fill-slate-500 text-[9px]">Mid Dist.</text>
          <text x="198" y="256" textAnchor="middle" className="fill-slate-500 text-[9px]">Residue</text>
        </g>

        {/* LPG top line to Cracker */}
        <path d="M 236 115 L 430 115 L 430 130" fill="none" stroke="#0d9488" strokeWidth="2" markerEnd="url(#arrow-teal)" className={flowClass} />
        <text x="330" y="108" textAnchor="middle" className="fill-teal-700 text-[9px] font-mono">LPG/Ethane: {s.lpgStream} t/h</text>

        {/* Naphtha line -> Naphtha Splitter */}
        <path d="M 236 180 L 275 180" fill="none" stroke="#0d9488" strokeWidth="2.5" markerEnd="url(#arrow-teal)" className={flowClass} />
        <g onClick={() => onSelectEquipment('naphtha-sep')}>
          <rect x="280" y="145" width="90" height="70" rx="6" fill="#ffffff" className={boxCls('naphtha-sep')} />
          <text x="325" y="173" textAnchor="middle" className="fill-navy-900 text-[10px] font-semibold">Naphtha</text>
          <text x="325" y="187" textAnchor="middle" className="fill-navy-900 text-[10px] font-semibold">Splitter</text>
          <text x="325" y="203" textAnchor="middle" className="fill-teal-700 text-[9px] font-mono">{s.naphthaStream} t/h</text>
        </g>

        {/* Middle Distillate + Residue -> Fuels */}
        <path d="M 236 245 L 280 245 L 280 330 L 725 330" fill="none" stroke="#64748b" strokeWidth="2" markerEnd="url(#arrow-navy)" className={flowClass} />
        <text x="480" y="322" textAnchor="middle" className="fill-slate-600 text-[9px] font-mono">
          Middle Distillate ({s.middleDistStream} t/h) + Residue ({s.residueStream} t/h) + Byproducts
        </text>

        {/* Splitter -> Steam Cracker */}
        <path d="M 370 165 L 415 165" fill="none" stroke="#0d9488" strokeWidth="2" markerEnd="url(#arrow-teal)" className={flowClass} />
        <g onClick={() => onSelectEquipment('cracker')}>
          <rect x="420" y="135" width="115" height="62" rx="6" fill="#f0fdfa" className={boxCls('cracker')} />
          <text x="477" y="158" textAnchor="middle" className="fill-navy-900 text-[10px] font-semibold">Steam Cracker</text>
          <text x="477" y="172" textAnchor="middle" className="fill-slate-600 text-[9px]">(Olefins Route)</text>
          <text x="477" y="187" textAnchor="middle" className="fill-teal-700 text-[9px] font-mono">In: {s.crackerFeed} t/h</text>
        </g>

        {/* Splitter -> Pretreatment -> Reformer */}
        <path d="M 325 215 L 325 255 L 365 255" fill="none" stroke="#0f2547" strokeWidth="2" markerEnd="url(#arrow-navy)" className={flowClass} />
        <g onClick={() => onSelectEquipment('pretreat')}>
          <rect x="370" y="228" width="76" height="52" rx="6" fill="#ffffff" className={boxCls('pretreat')} />
          <text x="408" y="250" textAnchor="middle" className="fill-navy-900 text-[10px] font-semibold">Pretreat</text>
          <text x="408" y="264" textAnchor="middle" className="fill-slate-500 text-[9px]">(HDS)</text>
        </g>

        <path d="M 446 254 L 472 254" fill="none" stroke="#0f2547" strokeWidth="2" markerEnd="url(#arrow-navy)" className={flowClass} />
        <g onClick={() => onSelectEquipment('reformer')}>
          <rect x="477" y="224" width="102" height="60" rx="6" fill="#ffffff" className={boxCls('reformer')} />
          <text x="528" y="246" textAnchor="middle" className="fill-navy-900 text-[10px] font-semibold">Catalytic</text>
          <text x="528" y="259" textAnchor="middle" className="fill-navy-900 text-[10px] font-semibold">Reformer</text>
          <text x="528" y="274" textAnchor="middle" className="fill-navy-800 text-[9px] font-mono">In: {s.reformerFeed} t/h</text>
        </g>

        {/* Cracker -> Product Separation */}
        <path d="M 535 166 L 595 166" fill="none" stroke="#0d9488" strokeWidth="2.5" markerEnd="url(#arrow-teal)" className={flowClass} />
        <g onClick={() => onSelectEquipment('prod-cols')}>
          <rect x="600" y="130" width="95" height="70" rx="6" fill="#ffffff" className={boxCls('prod-cols')} />
          <text x="647" y="158" textAnchor="middle" className="fill-navy-900 text-[10px] font-semibold">Olefin</text>
          <text x="647" y="172" textAnchor="middle" className="fill-navy-900 text-[10px] font-semibold">Columns</text>
          <text x="647" y="188" textAnchor="middle" className="fill-teal-700 text-[9px] font-mono">C2H4 / C3H6</text>
        </g>

        {/* Reformer -> Aromatics Recovery */}
        <path d="M 579 254 L 600 254" fill="none" stroke="#0f2547" strokeWidth="2.5" markerEnd="url(#arrow-navy)" className={flowClass} />
        <g onClick={() => onSelectEquipment('aromatics-rec')}>
          <rect x="605" y="224" width="95" height="60" rx="6" fill="#ffffff" className={boxCls('aromatics-rec')} />
          <text x="652" y="247" textAnchor="middle" className="fill-navy-900 text-[10px] font-semibold">Aromatics</text>
          <text x="652" y="261" textAnchor="middle" className="fill-navy-900 text-[10px] font-semibold">Recovery</text>
          <text x="652" y="275" textAnchor="middle" className="fill-navy-800 text-[9px] font-mono">BTX Cut</text>
        </g>

        {/* Outputs -> Product Tanks */}
        <path d="M 695 165 L 730 165" fill="none" stroke="#0d9488" strokeWidth="2.5" markerEnd="url(#arrow-teal)" className={flowClass} />
        <path d="M 700 254 L 730 254" fill="none" stroke="#0f2547" strokeWidth="2.5" markerEnd="url(#arrow-navy)" className={flowClass} />

        <g onClick={() => onSelectEquipment('prod-tanks')}>
          <rect x="735" y="132" width="125" height="62" rx="6" fill="#0d9488" fillOpacity="0.1" className={boxCls('prod-tanks')} />
          <text x="797" y="155" textAnchor="middle" className="fill-teal-800 text-[10px] font-semibold">Light Olefins</text>
          <text x="797" y="175" textAnchor="middle" className="fill-navy-900 text-[12px] font-mono font-bold">{s.olefinsProduct} t/h</text>

          <rect x="735" y="222" width="125" height="62" rx="6" fill="#0f2547" fillOpacity="0.08" className={boxCls('prod-tanks')} />
          <text x="797" y="245" textAnchor="middle" className="fill-navy-900 text-[10px] font-semibold">BTX Aromatics</text>
          <text x="797" y="265" textAnchor="middle" className="fill-navy-900 text-[12px] font-mono font-bold">{s.btxProduct} t/h</text>

          <rect x="735" y="302" width="125" height="56" rx="6" fill="#f1f5f9" className={boxCls('prod-tanks')} />
          <text x="797" y="324" textAnchor="middle" className="fill-slate-700 text-[10px] font-semibold">Refinery Fuels</text>
          <text x="797" y="343" textAnchor="middle" className="fill-slate-800 text-[11px] font-mono font-bold">{s.fuelAndDistillates} t/h</text>
        </g>
      </svg>
    </div>
  );
};
