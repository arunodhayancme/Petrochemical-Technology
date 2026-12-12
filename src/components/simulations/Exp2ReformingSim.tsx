import React from 'react';
import type { SimulationOutput, SimulationParams } from '../../types/lab';

interface SimProps {
  params: SimulationParams;
  output: SimulationOutput;
  isRunning: boolean;
  selectedEquipment: string | null;
  onSelectEquipment: (id: string) => void;
}

export const Exp2ReformingSim: React.FC<SimProps> = ({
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
  const tempNorm = (Number(params.temperature) - 460) / 80;
  const bedHeatColor = `rgba(217, 119, 6, ${0.12 + tempNorm * 0.28})`;

  return (
    <div className="w-full">
      <svg viewBox="0 0 880 370" className="w-full h-auto bg-slate-50 rounded-lg border border-slate-200">
        <defs>
          <marker id="arr2-n" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#0f2547" />
          </marker>
          <marker id="arr2-t" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#0d9488" />
          </marker>
        </defs>

        <text x="16" y="24" className="fill-navy-900 text-[12px] font-semibold">
          Catalytic Reforming Reactor & Pathway Simulator (Pt-Re / Al2O3)
        </text>
        <text x="16" y="40" className="fill-slate-500 text-[10px] font-mono">
          T = {params.temperature} °C | P = {params.pressure} bar | Activity = {params.catalystActivity} | RON ≈ {s.ronEstimate}
        </text>

        {/* Naphtha Feed Tank */}
        <g onClick={() => onSelectEquipment('naphtha-tank')}>
          <rect x="24" y="130" width="94" height="84" rx="6" fill="#ffffff" className={boxCls('naphtha-tank')} />
          <text x="71" y="164" textAnchor="middle" className="fill-navy-900 text-[10px] font-semibold">Naphtha Tank</text>
          <text x="71" y="182" textAnchor="middle" className="fill-slate-600 text-[10px] font-mono">{params.feedFlowRate} kmol/h</text>
          <text x="71" y="198" textAnchor="middle" className="fill-slate-500 text-[9px]">{params.naphthenePercent}% Naphthene</text>
        </g>

        <path d="M 118 172 L 160 172" fill="none" stroke="#0f2547" strokeWidth="2.5" markerEnd="url(#arr2-n)" className={flowClass} />

        {/* Feed Heater */}
        <g onClick={() => onSelectEquipment('feed-heater')}>
          <rect x="165" y="138" width="88" height="68" rx="6" fill="#fff7ed" className={boxCls('feed-heater')} />
          <path d="M 180 186 Q 195 160 209 186 T 238 186" fill="none" stroke="#d97706" strokeWidth="2" />
          <text x="209" y="158" textAnchor="middle" className="fill-navy-900 text-[10px] font-semibold">Feed Heater</text>
          <text x="209" y="200" textAnchor="middle" className="fill-amber-700 text-[9px] font-mono">{params.temperature} °C</text>
        </g>

        <path d="M 253 172 L 298 172" fill="none" stroke="#d97706" strokeWidth="2.5" markerEnd="url(#arr2-n)" className={flowClass} />

        {/* Catalytic Reactor + Catalyst Bed */}
        <g onClick={() => onSelectEquipment('cat-reactor')}>
          <rect x="303" y="84" width="190" height="176" rx="14" fill="#ffffff" className={boxCls('cat-reactor')} />
          <text x="398" y="106" textAnchor="middle" className="fill-navy-900 text-[11px] font-semibold">Catalytic Reforming Reactor</text>

          {/* Catalyst Bed */}
          <g onClick={(e) => { e.stopPropagation(); onSelectEquipment('catalyst-bed'); }}>
            <rect x="320" y="118" width="156" height="92" rx="8" fill={bedHeatColor} className={boxCls('catalyst-bed')} />
            {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
              <circle
                key={i}
                cx={336 + (i % 4) * 38}
                cy={140 + Math.floor(i / 4) * 28}
                r="5.5"
                fill="#0f2547"
                fillOpacity={Number(params.catalystActivity)}
              />
            ))}
            <text x="398" y="198" textAnchor="middle" className="fill-navy-900 text-[9px] font-mono">
              Pt-Re/Al2O3 (Act: {params.catalystActivity})
            </text>
          </g>

          <text x="398" y="232" textAnchor="middle" className="fill-teal-700 text-[10px] font-mono font-semibold">
            Conversion: {s.conversionPct}%
          </text>
          <text x="398" y="248" textAnchor="middle" className="fill-slate-600 text-[9px]">
            C6H12 → C6H6 + 3 H2 (Endothermic)
          </text>
        </g>

        <path d="M 493 172 L 538 172" fill="none" stroke="#0d9488" strokeWidth="2.5" markerEnd="url(#arr2-t)" className={flowClass} />

        {/* Heat Exchanger */}
        <g onClick={() => onSelectEquipment('heat-exchanger')}>
          <circle cx="570" cy="172" r="28" fill="#ffffff" className={boxCls('heat-exchanger')} />
          <path d="M 552 172 L 564 158 L 576 186 L 588 172" fill="none" stroke="#0f2547" strokeWidth="1.8" />
          <text x="570" y="216" textAnchor="middle" className="fill-navy-900 text-[10px] font-semibold">Heat Exch.</text>
        </g>

        <path d="M 598 172 L 642 172" fill="none" stroke="#0d9488" strokeWidth="2.5" markerEnd="url(#arr2-t)" className={flowClass} />

        {/* Gas-Liquid Separator */}
        <g onClick={() => onSelectEquipment('separator')}>
          <rect x="647" y="112" width="76" height="122" rx="16" fill="#ffffff" className={boxCls('separator')} />
          <rect x="651" y="182" width="68" height="48" rx="12" fill="#0d9488" fillOpacity="0.16" />
          <text x="685" y="140" textAnchor="middle" className="fill-navy-900 text-[10px] font-semibold">Gas-Liq</text>
          <text x="685" y="154" textAnchor="middle" className="fill-navy-900 text-[10px] font-semibold">Separator</text>
          <text x="685" y="210" textAnchor="middle" className="fill-teal-800 text-[9px]">Liquid</text>
        </g>

        {/* H2 Overhead + Recycle */}
        <path d="M 685 112 L 685 70 L 755 70" fill="none" stroke="#2563eb" strokeWidth="2" markerEnd="url(#arr2-n)" className={flowClass} />
        <rect x="760" y="45" width="102" height="52" rx="6" fill="#eff6ff" stroke="#2563eb" strokeWidth="1.2" />
        <text x="811" y="67" textAnchor="middle" className="fill-navy-900 text-[10px] font-semibold">Net H2 Gas</text>
        <text x="811" y="84" textAnchor="middle" className="fill-blue-700 text-[11px] font-mono font-bold">{s.h2NetMoles} kmol/h</text>

        {/* Recycle H2 arrow */}
        <path d="M 685 70 L 278 70 L 278 172" fill="none" stroke="#64748b" strokeWidth="1.5" strokeDasharray="4 3" markerEnd="url(#arr2-n)" />
        <text x="480" y="62" textAnchor="middle" className="fill-slate-500 text-[9px] font-mono">H2 Recycle (Suppresses Catalyst Coking)</text>

        {/* Reformate to Product Tank */}
        <path d="M 723 204 L 758 204" fill="none" stroke="#0d9488" strokeWidth="2.5" markerEnd="url(#arr2-t)" className={flowClass} />
        <g onClick={() => onSelectEquipment('product-tank')}>
          <rect x="763" y="164" width="100" height="82" rx="6" fill="#f0fdfa" className={boxCls('product-tank')} />
          <text x="813" y="190" textAnchor="middle" className="fill-navy-900 text-[10px] font-semibold">Reformate</text>
          <text x="813" y="207" textAnchor="middle" className="fill-teal-700 text-[11px] font-mono font-bold">{s.aromaticsMass} kg/h</text>
          <text x="813" y="224" textAnchor="middle" className="fill-slate-600 text-[9px] font-mono">Yield: {s.aromaticYieldPct}%</text>
        </g>

        {/* Reaction Pathway Summary Bar at bottom */}
        <rect x="24" y="282" width="838" height="68" rx="8" fill="#ffffff" stroke="#e2e8f0" />
        <text x="40" y="303" className="fill-navy-900 text-[10px] font-semibold">Simplified Hydrocarbon Conversion Pathways:</text>
        <text x="40" y="321" className="fill-teal-700 text-[10px] font-mono">1. Naphthene Dehydrogenation: C6H12 → C6H6 + 3 H2</text>
        <text x="40" y="338" className="fill-navy-800 text-[10px] font-mono">2. Paraffin Dehydrocyclization: C7H16 → C7H8 + 4 H2</text>
        <text x="455" y="321" className="fill-slate-600 text-[10px] font-mono">3. Isomerization: n-Paraffin → iso-Paraffin</text>
        <text x="455" y="338" className="fill-amber-700 text-[10px] font-mono">4. Hydrocracking (High P): C8H18 + H2 → Light Gas ({s.lightGasMass} kg/h)</text>
      </svg>
    </div>
  );
};
