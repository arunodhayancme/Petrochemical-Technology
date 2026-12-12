import React from 'react';
import type { SimulationOutput, SimulationParams } from '../../types/lab';

interface SimProps {
  params: SimulationParams;
  output: SimulationOutput;
  isRunning: boolean;
  selectedEquipment: string | null;
  onSelectEquipment: (id: string) => void;
}

export const Exp8PolyolefinSim: React.FC<SimProps> = ({
  params,
  output,
  isRunning,
  selectedEquipment,
  onSelectEquipment,
}) => {
  const s = output.streams;
  const pType = String(params.polymerType || 'LDPE');
  const flowClass = isRunning ? 'animate-stream' : '';
  const boxCls = (id: string) =>
    `cursor-pointer transition-opacity ${selectedEquipment === id ? 'stroke-teal-600 stroke-2' : 'stroke-navy-900 stroke-[1.5]'}`;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left: Process Configuration SVG */}
        <div className="lg:col-span-7 bg-slate-50 border border-slate-200 rounded-lg p-3">
          <svg viewBox="0 0 520 295" className="w-full h-auto">
            <text x="12" y="20" className="fill-navy-900 text-[11px] font-semibold">
              {pType === 'LDPE'
                ? 'LDPE High-Pressure Tubular Free-Radical Process'
                : pType === 'HDPE'
                ? 'HDPE Low-Pressure Coordination Slurry/Fluid-Bed Process'
                : 'Polypropylene Stereoregular Coordination Process'}
            </text>
            <text x="12" y="36" className="fill-slate-500 text-[9.5px] font-mono">
              T = {params.temperature} °C | P = {params.pressure} bar | Catalyst: {String(params.catalystSystem).replace('_', ' ')}
            </text>

            {/* Monomer Feed */}
            <g onClick={() => onSelectEquipment(pType === 'PP' ? 'c3-tank' : 'c2-tank')}>
              <rect x="14" y="95" width="90" height="62" rx="6" fill="#ffffff" className={boxCls(pType === 'PP' ? 'c3-tank' : 'c2-tank')} />
              <text x="59" y="120" textAnchor="middle" className="fill-navy-900 text-[9.5px] font-semibold">
                {pType === 'PP' ? 'Propylene' : 'Ethylene'}
              </text>
              <text x="59" y="137" textAnchor="middle" className="fill-slate-600 text-[9px] font-mono">{params.monomerFeed} kg/h</text>
            </g>

            {/* Catalyst/Initiator Feed */}
            <g onClick={() => onSelectEquipment('cat-feed')}>
              <rect x="14" y="182" width="90" height="50" rx="6" fill="#fff7ed" className={boxCls('cat-feed')} />
              <text x="59" y="204" textAnchor="middle" className="fill-navy-900 text-[9px] font-semibold">
                {pType === 'LDPE' ? 'Peroxide Init.' : 'Ziegler/Metallocene'}
              </text>
              <text x="59" y="218" textAnchor="middle" className="fill-amber-700 text-[8.5px]">Co-catalyst</text>
            </g>

            <path d="M 104 126 L 146 126" fill="none" stroke="#0f2547" strokeWidth="2" className={flowClass} />
            <path d="M 104 207 L 146 168" fill="none" stroke="#d97706" strokeWidth="2" className={flowClass} />

            {/* Reactor Geometry switches visually with Polymer Type */}
            <g onClick={() => onSelectEquipment('poly-reactors')}>
              {pType === 'LDPE' ? (
                <>
                  <rect x="150" y="72" width="166" height="145" rx="8" fill="#fef2f2" className={boxCls('poly-reactors')} />
                  <path d="M 166 108 L 298 108 L 298 134 L 166 134 L 166 160 L 298 160 L 298 186 L 166 186" fill="none" stroke="#0f2547" strokeWidth="4" className={flowClass} />
                  <text x="233" y="92" textAnchor="middle" className="fill-navy-900 text-[9.5px] font-semibold">High-P Tubular Reactor</text>
                  <text x="233" y="206" textAnchor="middle" className="fill-red-800 text-[9px] font-mono">1000–2500 bar | Conv: {s.convPct}%</text>
                </>
              ) : (
                <>
                  <rect x="166" y="64" width="134" height="162" rx="22" fill="#f0fdfa" className={boxCls('poly-reactors')} />
                  <text x="233" y="92" textAnchor="middle" className="fill-navy-900 text-[9.5px] font-semibold">
                    {pType === 'HDPE' ? 'HDPE Fluid-Bed/Slurry' : 'PP Coordination Reactor'}
                  </text>
                  <circle cx="205" cy="145" r="7" fill="#0d9488" fillOpacity="0.6" />
                  <circle cx="235" cy="132" r="8" fill="#0f2547" fillOpacity="0.6" />
                  <circle cx="260" cy="155" r="6" fill="#0d9488" fillOpacity="0.6" />
                  <circle cx="222" cy="172" r="7" fill="#0f2547" fillOpacity="0.6" />
                  <text x="233" y="208" textAnchor="middle" className="fill-teal-800 text-[9px] font-mono">Low-P Coord. | Conv: {s.convPct}%</text>
                </>
              )}
            </g>

            {/* Separator & Recycle */}
            <path d="M 316 146 L 352 146" fill="none" stroke="#0d9488" strokeWidth="2.5" className={flowClass} />
            <g onClick={() => onSelectEquipment('sep-unit')}>
              <rect x="356" y="96" width="70" height="100" rx="8" fill="#ffffff" className={boxCls('sep-unit')} />
              <text x="391" y="138" textAnchor="middle" className="fill-navy-900 text-[9px] font-semibold">Flash</text>
              <text x="391" y="152" textAnchor="middle" className="fill-navy-900 text-[9px] font-semibold">Separator</text>
            </g>

            {/* Monomer Recycle */}
            <path d="M 391 96 L 391 56 L 128 56 L 128 126" fill="none" stroke="#2563eb" strokeWidth="1.6" strokeDasharray="4 3" className={flowClass} />
            <text x="260" y="49" textAnchor="middle" className="fill-blue-700 text-[8.5px] font-mono">
              Unreacted Monomer Recycle: {s.recycleMonomer} kg/h
            </text>

            {/* Pelletizer */}
            <path d="M 426 155 L 448 155" fill="none" stroke="#0d9488" strokeWidth="2" className={flowClass} />
            <g onClick={() => onSelectEquipment('pelletizer')}>
              <rect x="450" y="116" width="62" height="80" rx="6" fill="#f0fdfa" className={boxCls('pelletizer')} />
              <text x="481" y="142" textAnchor="middle" className="fill-navy-900 text-[9px] font-semibold">{pType}</text>
              <text x="481" y="157" textAnchor="middle" className="fill-navy-900 text-[9px] font-semibold">Pellets</text>
              <text x="481" y="176" textAnchor="middle" className="fill-teal-700 text-[9px] font-mono font-bold">{s.polymerRate}</text>
              <text x="481" y="188" textAnchor="middle" className="fill-slate-500 text-[8px]">kg/h</text>
            </g>
          </svg>
        </div>

        {/* Right: Molecular Chain Architecture Comparison */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-lg p-3 flex flex-col justify-between">
          <div>
            <div className="text-xs font-semibold text-navy-900">Molecular Chain Architecture ({pType})</div>
            <div className="text-[11px] text-slate-500 mt-0.5">
              Illustrative educational representation of chain packing &amp; crystallinity
            </div>
          </div>

          <svg viewBox="0 0 300 175" className="w-full h-auto my-2 bg-slate-50 rounded border border-slate-200">
            {pType === 'LDPE' && (
              <>
                <text x="150" y="20" textAnchor="middle" className="fill-navy-900 text-[10px] font-semibold">LDPE: Branched Chains (Low Packing)</text>
                <path d="M 20 55 L 280 55 M 85 55 L 115 32 M 165 55 L 210 85 M 210 85 L 250 75" stroke="#0f2547" strokeWidth="3" fill="none" />
                <path d="M 20 120 L 280 120 M 65 120 L 95 148 M 180 120 L 145 96" stroke="#0d9488" strokeWidth="3" fill="none" />
                <text x="150" y="164" textAnchor="middle" className="fill-slate-600 text-[9.5px] font-mono">Density: {s.density} g/cm³ | Cryst: {s.crystallinity}%</text>
              </>
            )}
            {pType === 'HDPE' && (
              <>
                <text x="150" y="20" textAnchor="middle" className="fill-navy-900 text-[10px] font-semibold">HDPE: Linear Chains (Tight Lamellar Packing)</text>
                {[48, 72, 96, 120, 140].map((y, idx) => (
                  <line key={y} x1="24" y1={y} x2="276" y2={y} stroke={idx % 2 === 0 ? '#0f2547' : '#0d9488'} strokeWidth="3" />
                ))}
                <text x="150" y="164" textAnchor="middle" className="fill-slate-600 text-[9.5px] font-mono">Density: {s.density} g/cm³ | Cryst: {s.crystallinity}%</text>
              </>
            )}
            {pType === 'PP' && (
              <>
                <text x="150" y="20" textAnchor="middle" className="fill-navy-900 text-[10px] font-semibold">PP: Isotactic –CH3 Pendant Groups</text>
                <line x1="24" y1="75" x2="276" y2="75" stroke="#0f2547" strokeWidth="3" />
                <line x1="24" y1="125" x2="276" y2="125" stroke="#0d9488" strokeWidth="3" />
                {[45, 80, 115, 150, 185, 220, 255].map((x) => (
                  <g key={x}>
                    <line x1={x} y1="75" x2={x} y2="56" stroke="#2563eb" strokeWidth="2" />
                    <circle cx={x} cy="52" r="4" fill="#2563eb" />
                    <line x1={x} y1="125" x2={x} y2="106" stroke="#2563eb" strokeWidth="2" />
                    <circle cx={x} cy="102" r="4" fill="#2563eb" />
                  </g>
                ))}
                <text x="150" y="164" textAnchor="middle" className="fill-slate-600 text-[9.5px] font-mono">Density: {s.density} g/cm³ | Tm ≈ 165 °C</text>
              </>
            )}
          </svg>

          <div className="text-[11px] font-mono text-slate-700 bg-slate-50 rounded p-2 border border-slate-200">
            Reference property values shown are illustrative commercial polyolefin ranges.
          </div>
        </div>
      </div>
    </div>
  );
};
