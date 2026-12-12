import React from 'react';
import type { SimulationOutput, SimulationParams } from '../../types/lab';

interface SimProps {
  params: SimulationParams;
  output: SimulationOutput;
  isRunning: boolean;
  selectedEquipment: string | null;
  onSelectEquipment: (id: string) => void;
}

export const Exp4BtxSim: React.FC<SimProps> = ({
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
      <svg viewBox="0 0 880 380" className="w-full h-auto bg-slate-50 rounded-lg border border-slate-200">
        <defs>
          <marker id="arr4-n" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#0f2547" />
          </marker>
          <marker id="arr4-t" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#0d9488" />
          </marker>
        </defs>

        <text x="16" y="24" className="fill-navy-900 text-[12px] font-semibold">
          BTX Liquid–Liquid Extraction &amp; Distillation Recovery Process
        </text>
        <text x="16" y="40" className="fill-slate-500 text-[10px] font-mono">
          Feed: {s.bPct}% B / {s.tPct}% T / {s.xPct}% X ({params.feedFlowRate} kg/h) | S/F = {params.solventToFeed} | Reflux L/D = {params.refluxRatio}
        </text>

        {/* Aromatic Feed Tank */}
        <g onClick={() => onSelectEquipment('btx-feed')}>
          <rect x="20" y="140" width="96" height="82" rx="6" fill="#ffffff" className={boxCls('btx-feed')} />
          <text x="68" y="168" textAnchor="middle" className="fill-navy-900 text-[10px] font-semibold">BTX Feed</text>
          <text x="68" y="185" textAnchor="middle" className="fill-slate-700 text-[10px] font-mono">{params.feedFlowRate} kg/h</text>
          <text x="68" y="202" textAnchor="middle" className="fill-teal-700 text-[9px] font-mono">{s.bPct}/{s.tPct}/{s.xPct}%</text>
        </g>

        <path d="M 116 181 L 165 181" fill="none" stroke="#0f2547" strokeWidth="2.5" markerEnd="url(#arr4-n)" className={flowClass} />

        {/* Extraction Column */}
        <g onClick={() => onSelectEquipment('ext-col')}>
          <rect x="170" y="95" width="84" height="175" rx="18" fill="#ffffff" className={boxCls('ext-col')} />
          {[125, 155, 185, 215, 240].map((y) => (
            <line key={y} x1="182" y1={y} x2="242" y2={y} stroke="#94a3b8" strokeDasharray="4 3" />
          ))}
          <text x="212" y="114" textAnchor="middle" className="fill-navy-900 text-[10px] font-semibold">Extractor</text>
        </g>

        {/* Raffinate out top */}
        <path d="M 212 95 L 212 62 L 295 62" fill="none" stroke="#64748b" strokeWidth="2" markerEnd="url(#arr4-n)" className={flowClass} />
        <text x="302" y="66" className="fill-slate-600 text-[9px] font-mono">Raffinate / Loss: {s.raffinateLoss} kg/h</text>

        {/* Solvent Circulation */}
        <g onClick={() => onSelectEquipment('solv-sys')}>
          <rect x="295" y="218" width="115" height="62" rx="6" fill="#eff6ff" className={boxCls('solv-sys')} />
          <text x="352" y="242" textAnchor="middle" className="fill-navy-900 text-[10px] font-semibold">Solvent Stripper</text>
          <text x="352" y="258" textAnchor="middle" className="fill-blue-700 text-[9px] font-mono">Sulfolane: {s.solventFlow} kg/h</text>
        </g>

        <path d="M 254 248 L 290 248" fill="none" stroke="#0d9488" strokeWidth="2.5" markerEnd="url(#arr4-t)" className={flowClass} />
        {/* Solvent recycle */}
        <path d="M 352 280 L 352 315 L 142 315 L 142 120 L 166 120" fill="none" stroke="#2563eb" strokeWidth="1.8" strokeDasharray="5 3" markerEnd="url(#arr4-n)" className={flowClass} />
        <text x="250" y="330" textAnchor="middle" className="fill-blue-700 text-[9px] font-mono">Regenerated Sulfolane Recycle Loop</text>

        {/* BTX Extract -> Distillation Train */}
        <path d="M 410 236 L 455 236 L 455 170 L 478 170" fill="none" stroke="#0d9488" strokeWidth="2.5" markerEnd="url(#arr4-t)" className={flowClass} />

        <g onClick={() => onSelectEquipment('dist-col')}>
          <rect x="483" y="88" width="70" height="170" rx="14" fill="#ffffff" className={boxCls('dist-col')} />
          <text x="518" y="114" textAnchor="middle" className="fill-navy-900 text-[10px] font-semibold">Benzene</text>
          <text x="518" y="128" textAnchor="middle" className="fill-navy-900 text-[10px] font-semibold">Tower</text>
          <rect x="580" y="110" width="70" height="162" rx="14" fill="#ffffff" className={boxCls('dist-col')} />
          <text x="615" y="136" textAnchor="middle" className="fill-navy-900 text-[10px] font-semibold">Toluene /</text>
          <text x="615" y="150" textAnchor="middle" className="fill-navy-900 text-[10px] font-semibold">Xylene</text>
        </g>

        <g onClick={() => onSelectEquipment('condenser')}>
          <circle cx="518" cy="64" r="14" fill="#ecfeff" className={boxCls('condenser')} />
          <text x="518" y="67" textAnchor="middle" className="fill-teal-800 text-[8px] font-semibold">Cond</text>
        </g>
        <g onClick={() => onSelectEquipment('reboiler')}>
          <circle cx="518" cy="282" r="14" fill="#fff7ed" className={boxCls('reboiler')} />
          <text x="518" y="285" textAnchor="middle" className="fill-amber-800 text-[8px] font-semibold">Reb</text>
        </g>

        <path d="M 553 230 L 576 230" fill="none" stroke="#0f2547" strokeWidth="2" markerEnd="url(#arr4-n)" className={flowClass} />

        {/* Receivers */}
        <g onClick={() => onSelectEquipment('receivers')}>
          <path d="M 532 64 L 710 64" fill="none" stroke="#0d9488" strokeWidth="2" markerEnd="url(#arr4-t)" className={flowClass} />
          <rect x="715" y="42" width="146" height="48" rx="6" fill="#f0fdfa" className={boxCls('receivers')} />
          <text x="788" y="61" textAnchor="middle" className="fill-navy-900 text-[10px] font-semibold">Benzene (80.1 °C)</text>
          <text x="788" y="78" textAnchor="middle" className="fill-teal-700 text-[10px] font-mono font-bold">{s.mB_rec} kg/h ({s.bPurity}%)</text>

          <path d="M 650 132 L 710 132" fill="none" stroke="#0f2547" strokeWidth="2" markerEnd="url(#arr4-n)" className={flowClass} />
          <rect x="715" y="108" width="146" height="48" rx="6" fill="#ffffff" className={boxCls('receivers')} />
          <text x="788" y="127" textAnchor="middle" className="fill-navy-900 text-[10px] font-semibold">Toluene (110.6 °C)</text>
          <text x="788" y="144" textAnchor="middle" className="fill-navy-800 text-[10px] font-mono font-bold">{s.mT_rec} kg/h ({s.tPurity}%)</text>

          <path d="M 650 245 L 710 245" fill="none" stroke="#2563eb" strokeWidth="2" markerEnd="url(#arr4-n)" className={flowClass} />
          <rect x="715" y="220" width="146" height="52" rx="6" fill="#eff6ff" className={boxCls('receivers')} />
          <text x="788" y="240" textAnchor="middle" className="fill-navy-900 text-[10px] font-semibold">Mixed Xylenes (138–144 °C)</text>
          <text x="788" y="257" textAnchor="middle" className="fill-blue-700 text-[10px] font-mono font-bold">{s.mX_rec} kg/h ({s.xPurity}%)</text>
        </g>
      </svg>
    </div>
  );
};
