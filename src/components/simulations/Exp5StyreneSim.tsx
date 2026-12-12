import React from 'react';
import type { SimulationOutput, SimulationParams } from '../../types/lab';

interface SimProps {
  params: SimulationParams;
  output: SimulationOutput;
  isRunning: boolean;
  selectedEquipment: string | null;
  onSelectEquipment: (id: string) => void;
}

export const Exp5StyreneSim: React.FC<SimProps> = ({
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
      <svg viewBox="0 0 880 360" className="w-full h-auto bg-slate-50 rounded-lg border border-slate-200">
        <defs>
          <marker id="arr5-n" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#0f2547" />
          </marker>
          <marker id="arr5-t" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#0d9488" />
          </marker>
        </defs>

        <text x="16" y="24" className="fill-navy-900 text-[12px] font-semibold">
          Ethylbenzene Catalytic Dehydrogenation to Styrene Monomer
        </text>
        <text x="16" y="40" className="fill-slate-500 text-[10px] font-mono">
          C8H10 ⇌ C8H8 + H2  |  T = {params.temperature} °C  |  P = {params.pressure} bar  |  Conv = {s.convPct}%  |  Sel = {s.selPct}%
        </text>

        {/* EB Feed Tank */}
        <g onClick={() => onSelectEquipment('eb-tank')}>
          <rect x="20" y="92" width="92" height="60" rx="6" fill="#ffffff" className={boxCls('eb-tank')} />
          <text x="66" y="117" textAnchor="middle" className="fill-navy-900 text-[10px] font-semibold">EB Feed Tank</text>
          <text x="66" y="135" textAnchor="middle" className="fill-slate-700 text-[9px] font-mono">{params.feedFlowRate} kmol/h</text>
        </g>

        {/* Steam Supply */}
        <g onClick={() => onSelectEquipment('steam-sup')}>
          <rect x="20" y="185" width="92" height="58" rx="6" fill="#fff7ed" className={boxCls('steam-sup')} />
          <text x="66" y="210" textAnchor="middle" className="fill-navy-900 text-[10px] font-semibold">Superheated</text>
          <text x="66" y="225" textAnchor="middle" className="fill-amber-700 text-[9px] font-mono">Steam ({params.steamToEb}×)</text>
        </g>

        <path d="M 112 122 L 152 122" fill="none" stroke="#0f2547" strokeWidth="2" markerEnd="url(#arr5-n)" className={flowClass} />

        {/* Feed Heater */}
        <g onClick={() => onSelectEquipment('feed-heater')}>
          <rect x="157" y="94" width="84" height="56" rx="6" fill="#ffffff" className={boxCls('feed-heater')} />
          <text x="199" y="119" textAnchor="middle" className="fill-navy-900 text-[10px] font-semibold">EB Preheater</text>
          <text x="199" y="134" textAnchor="middle" className="fill-slate-500 text-[9px]">Vaporizer</text>
        </g>

        <path d="M 241 122 L 285 152" fill="none" stroke="#0f2547" strokeWidth="2" markerEnd="url(#arr5-n)" className={flowClass} />
        <path d="M 112 214 L 285 178" fill="none" stroke="#d97706" strokeWidth="2" markerEnd="url(#arr5-n)" className={flowClass} />

        {/* Catalytic Reactor */}
        <g onClick={() => onSelectEquipment('cat-reactor')}>
          <rect x="290" y="95" width="150" height="140" rx="12" fill="#f0fdfa" className={boxCls('cat-reactor')} />
          <text x="365" y="118" textAnchor="middle" className="fill-navy-900 text-[11px] font-semibold">Dehydrogenation</text>
          <text x="365" y="133" textAnchor="middle" className="fill-navy-900 text-[11px] font-semibold">Reactor</text>
          <rect x="308" y="146" width="114" height="44" rx="6" fill="#0f2547" fillOpacity="0.1" />
          <text x="365" y="166" textAnchor="middle" className="fill-navy-900 text-[9px] font-mono">Fe2O3–K2O Catalyst</text>
          <text x="365" y="181" textAnchor="middle" className="fill-teal-700 text-[9px] font-mono">{params.temperature} °C / {params.pressure} bar</text>
          <text x="365" y="216" textAnchor="middle" className="fill-teal-800 text-[10px] font-mono font-bold">Yield: {s.yieldPct}%</text>
        </g>

        <path d="M 440 165 L 478 165" fill="none" stroke="#0d9488" strokeWidth="2.5" markerEnd="url(#arr5-t)" className={flowClass} />

        {/* Heat Exchanger + Condenser */}
        <g onClick={() => onSelectEquipment('heat-exch')}>
          <circle cx="504" cy="165" r="22" fill="#ffffff" className={boxCls('heat-exch')} />
          <text x="504" y="168" textAnchor="middle" className="fill-navy-900 text-[9px] font-semibold">HX</text>
        </g>
        <path d="M 526 165 L 552 165" fill="none" stroke="#0d9488" strokeWidth="2" markerEnd="url(#arr5-t)" className={flowClass} />
        <g onClick={() => onSelectEquipment('condenser')}>
          <circle cx="576" cy="165" r="22" fill="#ecfeff" className={boxCls('condenser')} />
          <text x="576" y="168" textAnchor="middle" className="fill-teal-800 text-[9px] font-semibold">Cond</text>
        </g>

        <path d="M 598 165 L 630 165" fill="none" stroke="#0d9488" strokeWidth="2.5" markerEnd="url(#arr5-t)" className={flowClass} />

        {/* 3-Phase Separator */}
        <g onClick={() => onSelectEquipment('sep')}>
          <rect x="634" y="105" width="76" height="120" rx="12" fill="#ffffff" className={boxCls('sep')} />
          <text x="672" y="142" textAnchor="middle" className="fill-navy-900 text-[10px] font-semibold">3-Phase</text>
          <text x="672" y="156" textAnchor="middle" className="fill-navy-900 text-[10px] font-semibold">Separator</text>
        </g>

        {/* H2 vent */}
        <path d="M 672 105 L 672 68 L 742 68" fill="none" stroke="#2563eb" strokeWidth="2" markerEnd="url(#arr5-n)" className={flowClass} />
        <rect x="746" y="46" width="114" height="44" rx="6" fill="#eff6ff" stroke="#2563eb" />
        <text x="803" y="64" textAnchor="middle" className="fill-navy-900 text-[10px] font-semibold">H2 Coproduct</text>
        <text x="803" y="80" textAnchor="middle" className="fill-blue-700 text-[10px] font-mono font-bold">{s.h2Moles} kmol/h</text>

        {/* Recovery Column */}
        <path d="M 710 175 L 742 175" fill="none" stroke="#0d9488" strokeWidth="2.5" markerEnd="url(#arr5-t)" className={flowClass} />
        <g onClick={() => onSelectEquipment('rec-col')}>
          <rect x="746" y="114" width="114" height="122" rx="8" fill="#f0fdfa" className={boxCls('rec-col')} />
          <text x="803" y="138" textAnchor="middle" className="fill-navy-900 text-[10px] font-semibold">Vacuum Styrene</text>
          <text x="803" y="152" textAnchor="middle" className="fill-navy-900 text-[10px] font-semibold">Recovery Column</text>
          <text x="803" y="176" textAnchor="middle" className="fill-teal-700 text-[11px] font-mono font-bold">{s.styreneMoles} kmol/h</text>
          <text x="803" y="194" textAnchor="middle" className="fill-slate-600 text-[9px] font-mono">Recycle EB: {s.unreactedEbMoles}</text>
          <text x="803" y="210" textAnchor="middle" className="fill-amber-700 text-[9px] font-mono">Byprod: {s.byproductMoles}</text>
        </g>

        {/* Bottom Equilibrium Note */}
        <rect x="20" y="268" width="840" height="72" rx="8" fill="#ffffff" stroke="#e2e8f0" />
        <text x="36" y="290" className="fill-navy-900 text-[10px] font-semibold">Thermodynamic &amp; Selectivity Balance:</text>
        <text x="36" y="310" className="fill-slate-700 text-[10px] font-mono">
          Higher T &amp; lower P shift equilibrium right (C8H10 ⇌ C8H8 + H2); excess steam lowers EB partial pressure &amp; decokes catalyst.
        </text>
        <text x="36" y="328" className="fill-teal-700 text-[10px] font-mono">
          Above 620 °C, side cracking to benzene/toluene accelerates, lowering styrene selectivity ({s.selPct}%).
        </text>
      </svg>
    </div>
  );
};
