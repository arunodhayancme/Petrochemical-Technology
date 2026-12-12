import React, { useEffect, useState } from 'react';
import { Play, Square, RotateCcw } from 'lucide-react';
import type { SimulationOutput, SimulationParams } from '../../types/lab';

interface SimProps {
  params: SimulationParams;
  output: SimulationOutput;
  isRunning: boolean;
  selectedEquipment: string | null;
  onSelectEquipment: (id: string) => void;
}

export const Exp9NylonSim: React.FC<SimProps> = ({
  params,
  output,
  selectedEquipment,
  onSelectEquipment,
}) => {
  const [drawing, setDrawing] = useState(true);
  const [spoolAngle, setSpoolAngle] = useState(0);
  const [elapsedSec, setElapsedSec] = useState(0);

  const s = output.streams;
  const speed = Number(s.extractionSpeed || 4);

  useEffect(() => {
    if (!drawing) return;
    const interval = setInterval(() => {
      setSpoolAngle((a) => (a + speed * 4) % 360);
      setElapsedSec((t) => t + 0.1);
    }, 100);
    return () => clearInterval(interval);
  }, [drawing, speed]);

  const boxCls = (id: string) =>
    `cursor-pointer transition-opacity ${selectedEquipment === id ? 'stroke-teal-600 stroke-2' : 'stroke-navy-900 stroke-[1.5]'}`;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2">
        <div className="text-xs text-slate-700">
          <span className="font-semibold text-navy-900">Interfacial Fibre Drawing Control:</span>{' '}
          Pull the nascent Nylon 6,10 film onto the rotating spool to renew the interface.
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setDrawing((d) => !d)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md bg-teal-600 text-white hover:bg-teal-700 cursor-pointer whitespace-nowrap"
          >
            {drawing ? <Square className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {drawing ? 'Pause Fibre Pulling' : 'Pull & Wind Fibre'}
          </button>
          <button
            type="button"
            onClick={() => setElapsedSec(0)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-md border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Zero Timer
          </button>
        </div>
      </div>

      <svg viewBox="0 0 880 350" className="w-full h-auto bg-slate-50 rounded-lg border border-slate-200">
        <text x="16" y="24" className="fill-navy-900 text-[12px] font-semibold">
          Nylon 6,10 Interfacial Polymerization &amp; Continuous Fibre Winding Apparatus
        </text>
        <text x="16" y="40" className="fill-slate-500 text-[10px] font-mono">
          Limiting: {s.limitingName} | Sim. Yield: {s.actualYieldG} g ({s.pctYield}%) | Speed: {speed} cm/s
        </text>

        {/* Left: Reactant Containers */}
        <g onClick={() => onSelectEquipment('aq-cont')}>
          <rect x="24" y="95" width="110" height="72" rx="6" fill="#eff6ff" className={boxCls('aq-cont')} />
          <text x="79" y="120" textAnchor="middle" className="fill-navy-900 text-[10px] font-semibold">Aqueous Phase</text>
          <text x="79" y="136" textAnchor="middle" className="fill-blue-700 text-[9.5px] font-mono">HMDA {params.hmdaConc} M</text>
          <text x="79" y="152" textAnchor="middle" className="fill-slate-500 text-[8.5px]">50 mL (+ NaOH)</text>
        </g>

        <g onClick={() => onSelectEquipment('org-cont')}>
          <rect x="24" y="192" width="110" height="72" rx="6" fill="#fefce8" className={boxCls('org-cont')} />
          <text x="79" y="217" textAnchor="middle" className="fill-navy-900 text-[10px] font-semibold">Organic Phase</text>
          <text x="79" y="233" textAnchor="middle" className="fill-amber-700 text-[9.5px] font-mono">Sebacoyl {params.sebacoylConc} M</text>
          <text x="79" y="249" textAnchor="middle" className="fill-slate-500 text-[8.5px]">50 mL (Hexane)</text>
        </g>

        <g onClick={() => onSelectEquipment('disp-sys')}>
          <path d="M 134 131 L 195 160" fill="none" stroke="#2563eb" strokeWidth="2" className={drawing ? 'animate-stream' : ''} />
          <path d="M 134 228 L 195 208" fill="none" stroke="#d97706" strokeWidth="2" className={drawing ? 'animate-stream' : ''} />
        </g>

        {/* Center: Transparent Reaction Beaker */}
        <g onClick={() => onSelectEquipment('rxn-beaker')}>
          <rect x="200" y="135" width="175" height="165" rx="8" fill="#ffffff" className={boxCls('rxn-beaker')} />
          {/* Bottom Aqueous layer */}
          <rect x="204" y="220" width="167" height="76" rx="4" fill="#dbeafe" fillOpacity="0.65" />
          {/* Top Organic layer */}
          <rect x="204" y="166" width="167" height="54" fill="#fef9c3" fillOpacity="0.6" />
          {/* Interfacial Polymer Film */}
          <path d="M 204 220 Q 245 215 287 220 Q 330 225 371 220" fill="none" stroke="#0d9488" strokeWidth="4" />
          <text x="287" y="192" textAnchor="middle" className="fill-amber-900 text-[9px] font-semibold">Upper Organic Layer</text>
          <text x="287" y="264" textAnchor="middle" className="fill-blue-900 text-[9px] font-semibold">Lower Aqueous HMDA Layer</text>
          <text x="287" y="286" textAnchor="middle" className="fill-slate-600 text-[8.5px] font-mono">Interface Area: {params.interfaceArea} cm²</text>
        </g>

        {/* Pulled Nylon Fibre Rope -> Winding Spool */}
        <g onClick={() => onSelectEquipment('pull-tool')}>
          <path
            d="M 287 220 C 287 140, 295 82, 435 82"
            fill="none"
            stroke="#0f2547"
            strokeWidth="3.5"
            className={drawing ? 'animate-stream-slow' : ''}
          />
          <circle cx="287" cy="218" r="5" fill="#0d9488" />
          <text x="355" y="72" textAnchor="middle" className="fill-teal-700 text-[9.5px] font-semibold">
            Continuous Nylon 6,10 Filament
          </text>
        </g>

        {/* Fibre Winding Spool */}
        <g onClick={() => onSelectEquipment('winder')}>
          <circle cx="465" cy="95" r="32" fill="#f1f5f9" className={boxCls('winder')} />
          <g transform={`rotate(${spoolAngle} 465 95)`}>
            <line x1="438" y1="95" x2="492" y2="95" stroke="#0f2547" strokeWidth="2.5" />
            <line x1="465" y1="68" x2="465" y2="122" stroke="#0d9488" strokeWidth="2.5" />
          </g>
          <circle cx="465" cy="95" r="9" fill="#0f2547" />
          <text x="465" y="144" textAnchor="middle" className="fill-navy-900 text-[10px] font-semibold">Winding Spool</text>
          <text x="465" y="159" textAnchor="middle" className="fill-teal-700 text-[9.5px] font-mono">Length: {s.fibreLengthM} m</text>
        </g>

        {/* Digital Timer & Polymer Chain Card */}
        <g onClick={() => onSelectEquipment('timer')}>
          <rect x="550" y="65" width="305" height="82" rx="8" fill="#0f2547" className={boxCls('timer')} />
          <text x="568" y="88" className="fill-teal-300 text-[10px] font-semibold">DIGITAL WINDING TIMER &amp; FIBRE METRICS</text>
          <text x="568" y="114" className="fill-white text-[18px] font-mono font-bold">
            t = {elapsedSec.toFixed(1)} s
          </text>
          <text x="710" y="114" className="fill-teal-300 text-[12px] font-mono">
            Ø ≈ {s.avgDiameterUm} µm
          </text>
          <text x="568" y="134" className="fill-slate-300 text-[9.5px] font-mono">
            Batch Target Time: {params.reactionTime} min → {s.fibreLengthM} m filament
          </text>
        </g>

        {/* Molecular Repeat Unit */}
        <rect x="550" y="166" width="305" height="134" rx="8" fill="#ffffff" stroke="#e2e8f0" />
        <text x="566" y="188" className="fill-navy-900 text-[10.5px] font-semibold">Nylon 6,10 Molecular Repeat Unit</text>
        <text x="566" y="212" className="fill-teal-700 text-[10.5px] font-mono font-semibold">
          [–NH–(CH2)6–NH–CO–(CH2)8–CO–]n
        </text>
        <text x="566" y="234" className="fill-slate-600 text-[9.5px]">
          • 6-carbon diamine (HMDA) + 10-carbon diacid chloride
        </text>
        <text x="566" y="252" className="fill-slate-600 text-[9.5px]">
          • Eliminates 2n HCl neutralized by aqueous NaOH
        </text>
        <text x="566" y="274" className="fill-red-700 text-[9px] font-mono font-semibold">
          Virtual Simulation Only — Sebacoyl chloride is corrosive.
        </text>
      </svg>
    </div>
  );
};
