import React from 'react';
import type { SimulationOutput, SimulationParams } from '../../types/lab';

interface SimProps {
  params: SimulationParams;
  output: SimulationOutput;
  isRunning: boolean;
  selectedEquipment: string | null;
  onSelectEquipment: (id: string) => void;
}

export const Exp6CumeneSim: React.FC<SimProps> = ({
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
          <marker id="arr6-n" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#0f2547" />
          </marker>
          <marker id="arr6-t" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#0d9488" />
          </marker>
        </defs>

        <text x="16" y="24" className="fill-navy-900 text-[12px] font-semibold">
          Three-Stage Cumene Process: Phenol &amp; Acetone Co-Production
        </text>
        <text x="16" y="40" className="fill-slate-500 text-[10px] font-mono">
          B/P Ratio = {params.benzeneToPropylene} | Stage 1: {params.alkylationConv}% | Stage 2: {params.oxidationConv}% | Stage 3: {params.cleavageConv}%
        </text>

        {/* Benzene & Propylene Tanks */}
        <g onClick={() => onSelectEquipment('benz-tank')}>
          <rect x="20" y="90" width="90" height="58" rx="6" fill="#ffffff" className={boxCls('benz-tank')} />
          <text x="65" y="114" textAnchor="middle" className="fill-navy-900 text-[10px] font-semibold">Benzene</text>
          <text x="65" y="132" textAnchor="middle" className="fill-slate-700 text-[9px] font-mono">{s.benzFeed} kmol/h</text>
        </g>

        <g onClick={() => onSelectEquipment('prop-tank')}>
          <rect x="20" y="182" width="90" height="58" rx="6" fill="#ffffff" className={boxCls('prop-tank')} />
          <text x="65" y="206" textAnchor="middle" className="fill-navy-900 text-[10px] font-semibold">Propylene</text>
          <text x="65" y="224" textAnchor="middle" className="fill-slate-700 text-[9px] font-mono">{s.propFeed} kmol/h</text>
        </g>

        <path d="M 110 119 L 154 148" fill="none" stroke="#0f2547" strokeWidth="2" markerEnd="url(#arr6-n)" className={flowClass} />
        <path d="M 110 211 L 154 180" fill="none" stroke="#0f2547" strokeWidth="2" markerEnd="url(#arr6-n)" className={flowClass} />

        {/* Stage 1: Alkylation Reactor */}
        <g onClick={() => onSelectEquipment('alk-reactor')}>
          <rect x="158" y="112" width="122" height="106" rx="10" fill="#ffffff" className={boxCls('alk-reactor')} />
          <text x="219" y="135" textAnchor="middle" className="fill-navy-900 text-[10px] font-semibold">Stage 1: Alkylation</text>
          <text x="219" y="151" textAnchor="middle" className="fill-slate-500 text-[9px]">Zeolite Bed</text>
          <text x="219" y="176" textAnchor="middle" className="fill-teal-700 text-[10px] font-mono font-bold">Cumene:</text>
          <text x="219" y="192" textAnchor="middle" className="fill-teal-700 text-[10px] font-mono font-bold">{s.cumeneFormed} kmol/h</text>
        </g>

        {/* Excess Benzene Recycle */}
        <path d="M 219 112 L 219 72 L 65 72 L 65 86" fill="none" stroke="#2563eb" strokeWidth="1.6" strokeDasharray="4 3" markerEnd="url(#arr6-n)" className={flowClass} />
        <text x="142" y="64" textAnchor="middle" className="fill-blue-700 text-[9px] font-mono">Benzene Recycle ({s.unreactedBenzRecycle} kmol/h)</text>

        <path d="M 280 165 L 325 165" fill="none" stroke="#0d9488" strokeWidth="2.5" markerEnd="url(#arr6-t)" className={flowClass} />

        {/* Stage 2: Oxidation Reactor */}
        <g onClick={() => onSelectEquipment('ox-reactor')}>
          <rect x="330" y="112" width="126" height="106" rx="10" fill="#eff6ff" className={boxCls('ox-reactor')} />
          <text x="393" y="135" textAnchor="middle" className="fill-navy-900 text-[10px] font-semibold">Stage 2: Oxidation</text>
          <text x="393" y="151" textAnchor="middle" className="fill-blue-700 text-[9px]">+ Air (O2)</text>
          <text x="393" y="176" textAnchor="middle" className="fill-navy-900 text-[10px] font-mono font-bold">CHP Formed:</text>
          <text x="393" y="192" textAnchor="middle" className="fill-blue-800 text-[10px] font-mono font-bold">{s.chpFormed} kmol/h</text>
        </g>

        {/* Cumene Recycle */}
        <path d="M 393 218 L 393 255 L 304 255 L 304 176 L 326 176" fill="none" stroke="#64748b" strokeWidth="1.6" strokeDasharray="4 3" markerEnd="url(#arr6-n)" className={flowClass} />
        <text x="350" y="270" textAnchor="middle" className="fill-slate-600 text-[9px] font-mono">Cumene Recycle ({s.unreactedCumeneRecycle} kmol/h)</text>

        <path d="M 456 165 L 496 165" fill="none" stroke="#0d9488" strokeWidth="2.5" markerEnd="url(#arr6-t)" className={flowClass} />

        {/* Stage 3: Acid Cleavage Reactor */}
        <g onClick={() => onSelectEquipment('cleav-reactor')}>
          <rect x="500" y="112" width="122" height="106" rx="10" fill="#fff7ed" className={boxCls('cleav-reactor')} />
          <text x="561" y="135" textAnchor="middle" className="fill-navy-900 text-[10px] font-semibold">Stage 3: Cleavage</text>
          <text x="561" y="151" textAnchor="middle" className="fill-amber-700 text-[9px]">H2SO4 Cat.</text>
          <text x="561" y="178" textAnchor="middle" className="fill-slate-700 text-[9px] font-mono">CHP → Phenol</text>
          <text x="561" y="193" textAnchor="middle" className="fill-slate-700 text-[9px] font-mono">+ Acetone (1:1)</text>
        </g>

        <path d="M 622 165 L 655 165" fill="none" stroke="#0d9488" strokeWidth="2.5" markerEnd="url(#arr6-t)" className={flowClass} />

        {/* Separation Columns */}
        <g onClick={() => onSelectEquipment('sep-cols')}>
          <rect x="659" y="96" width="66" height="140" rx="12" fill="#ffffff" className={boxCls('sep-cols')} />
          <text x="692" y="158" textAnchor="middle" className="fill-navy-900 text-[10px] font-semibold">Product</text>
          <text x="692" y="172" textAnchor="middle" className="fill-navy-900 text-[10px] font-semibold">Towers</text>
        </g>

        {/* Phenol & Acetone Receivers */}
        <path d="M 725 130 L 758 130" fill="none" stroke="#0d9488" strokeWidth="2.5" markerEnd="url(#arr6-t)" className={flowClass} />
        <g onClick={() => onSelectEquipment('phenol-rec')}>
          <rect x="762" y="95" width="102" height="62" rx="6" fill="#f0fdfa" className={boxCls('phenol-rec')} />
          <text x="813" y="118" textAnchor="middle" className="fill-navy-900 text-[10px] font-semibold">Phenol Product</text>
          <text x="813" y="138" textAnchor="middle" className="fill-teal-700 text-[11px] font-mono font-bold">{s.phenolMass} kg/h</text>
        </g>

        <path d="M 725 202 L 758 202" fill="none" stroke="#2563eb" strokeWidth="2.5" markerEnd="url(#arr6-n)" className={flowClass} />
        <g onClick={() => onSelectEquipment('acetone-rec')}>
          <rect x="762" y="172" width="102" height="62" rx="6" fill="#eff6ff" className={boxCls('acetone-rec')} />
          <text x="813" y="195" textAnchor="middle" className="fill-navy-900 text-[10px] font-semibold">Acetone Co-Prod</text>
          <text x="813" y="215" textAnchor="middle" className="fill-blue-700 text-[11px] font-mono font-bold">{s.acetoneMass} kg/h</text>
        </g>

        {/* Reaction pathway footer */}
        <rect x="20" y="294" width="844" height="72" rx="8" fill="#ffffff" stroke="#e2e8f0" />
        <text x="36" y="316" className="fill-navy-900 text-[10px] font-semibold">Three-Stage Reaction Sequence:</text>
        <text x="36" y="335" className="fill-teal-700 text-[10px] font-mono">1. C6H6 + C3H6 → Cumene   |   2. Cumene + O2 → Cumene Hydroperoxide (CHP)</text>
        <text x="36" y="353" className="fill-navy-800 text-[10px] font-mono">3. CHP —(H2SO4)→ C6H5OH (Phenol, 94.11 g/mol) + CH3COCH3 (Acetone, 58.08 g/mol)</text>
      </svg>
    </div>
  );
};
