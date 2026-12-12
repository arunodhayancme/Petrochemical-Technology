import React, { useEffect, useState } from 'react';
import { Play, RotateCcw } from 'lucide-react';
import type { SimulationOutput, SimulationParams } from '../../types/lab';

interface SimProps {
  params: SimulationParams;
  output: SimulationOutput;
  isRunning: boolean;
  selectedEquipment: string | null;
  onSelectEquipment: (id: string) => void;
}

export const Exp10LubricantSim: React.FC<SimProps> = ({
  params,
  output,
  selectedEquipment,
  onSelectEquipment,
}) => {
  const s = output.streams;
  const targetTime = Number(s.flowTime || 60);
  // Visual animation compressed proportionally so even 450s efflux finishes smoothly in ~4–8s visual demo while displaying true calculated efflux time!
  const [progress, setProgress] = useState(0.5);
  const [testing, setTesting] = useState(false);

  useEffect(() => {
    if (!testing) return;
    const visualDurationMs = Math.min(8000, Math.max(2200, targetTime * 15));
    const stepMs = 50;
    const increment = stepMs / visualDurationMs;

    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev + increment >= 1) {
          setTesting(false);
          return 1;
        }
        return prev + increment;
      });
    }, stepMs);

    return () => clearInterval(timer);
  }, [testing, targetTime]);

  const startTest = () => {
    setProgress(0);
    setTesting(true);
  };

  const resetTest = () => {
    setTesting(false);
    setProgress(0);
  };

  const meniscusY = 92 + progress * 116; // moves from upper mark (y=92) to lower mark (y=208)
  const displayTime = (progress * targetTime).toFixed(2);

  const boxCls = (id: string) =>
    `cursor-pointer transition-opacity ${selectedEquipment === id ? 'stroke-teal-600 stroke-2' : 'stroke-navy-900 stroke-[1.5]'}`;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2">
        <div className="text-xs text-slate-700">
          <span className="font-semibold text-navy-900">Capillary Viscometer Test:</span>{' '}
          Observe oil meniscus drop from Mark A to Mark B at {params.temperature} °C.
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={startTest}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md bg-teal-600 text-white hover:bg-teal-700 cursor-pointer whitespace-nowrap"
          >
            <Play className="w-3.5 h-3.5" />
            {testing ? 'Timing Meniscus...' : 'Run Viscometer Timing'}
          </button>
          <button
            type="button"
            onClick={resetTest}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-md border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
        </div>
      </div>

      <svg viewBox="0 0 880 350" className="w-full h-auto bg-slate-50 rounded-lg border border-slate-200">
        <text x="16" y="24" className="fill-navy-900 text-[12px] font-semibold">
          Virtual Capillary Viscometry &amp; Thermal Bath Apparatus (Educational Walther Model)
        </text>
        <text x="16" y="40" className="fill-slate-500 text-[10px] font-mono">
          Sample: {String(params.lubricantType).toUpperCase()} | Additive: {String(params.additiveType).replace('_', ' ')} ({params.additiveConc} wt%) | ν = {s.calcKinematic} cSt
        </text>

        {/* Temperature-Controlled Bath */}
        <g onClick={() => onSelectEquipment('temp-bath')}>
          <rect x="44" y="60" width="330" height="260" rx="12" fill="#e0f2fe" fillOpacity="0.65" className={boxCls('temp-bath')} />
          <text x="60" y="82" className="fill-navy-900 text-[10px] font-semibold">Constant-Temperature Thermal Bath</text>
        </g>

        {/* Cannon-Fenske Glass U-Tube Viscometer */}
        <g onClick={() => onSelectEquipment('viscometer')}>
          {/* Left measuring bulb + capillary */}
          <path
            d="M 145 72 L 145 270 Q 145 292 175 292 L 235 292 Q 265 292 265 270 L 265 100"
            fill="none"
            stroke="#0f2547"
            strokeWidth="12"
            strokeLinecap="round"
          />
          <path
            d="M 145 72 L 145 270 Q 145 292 175 292 L 235 292 Q 265 292 265 270 L 265 100"
            fill="none"
            stroke="#ffffff"
            strokeWidth="8"
            strokeLinecap="round"
          />

          {/* Oil column inside left limb */}
          <line x1="145" y1={meniscusY} x2="145" y2="275" stroke="#d97706" strokeWidth="7" />
          <path d="M 145 275 Q 145 292 175 292 L 235 292 Q 265 292 265 275 L 265 190" fill="none" stroke="#d97706" strokeWidth="7" />

          {/* Upper Timing Mark A */}
          <line x1="126" y1="92" x2="164" y2="92" stroke="#dc2626" strokeWidth="2" />
          <text x="118" y="95" textAnchor="end" className="fill-red-700 text-[9px] font-mono font-bold">Mark A</text>

          {/* Lower Timing Mark B */}
          <line x1="126" y1="208" x2="164" y2="208" stroke="#dc2626" strokeWidth="2" />
          <text x="118" y="211" textAnchor="end" className="fill-red-700 text-[9px] font-mono font-bold">Mark B</text>

          <text x="205" y="152" textAnchor="middle" className="fill-navy-900 text-[9.5px] font-semibold">Capillary</text>
          <text x="205" y="166" textAnchor="middle" className="fill-slate-600 text-[9px] font-mono">C = {params.viscometerConstant}</text>
        </g>

        {/* Digital Instruments Panel */}
        <g onClick={() => onSelectEquipment('stopwatch')}>
          <rect x="405" y="60" width="220" height="92" rx="8" fill="#0f2547" className={boxCls('stopwatch')} />
          <text x="422" y="83" className="fill-teal-300 text-[10px] font-semibold">DIGITAL STOPWATCH (EFFLUX)</text>
          <text x="422" y="116" className="fill-white text-[22px] font-mono font-bold">
            {testing ? displayTime : targetTime.toFixed(2)} s
          </text>
          <text x="422" y="138" className="fill-slate-300 text-[9px] font-mono">
            {testing ? 'Timing meniscus A → B (visual scaled)' : 'Steady-state simulated efflux time'}
          </text>
        </g>

        <g onClick={() => onSelectEquipment('thermometer')}>
          <rect x="642" y="60" width="214" height="92" rx="8" fill="#ffffff" className={boxCls('thermometer')} />
          <text x="658" y="83" className="fill-navy-900 text-[10px] font-semibold">THERMOMETER &amp; DENSITY</text>
          <text x="658" y="113" className="fill-teal-700 text-[18px] font-mono font-bold">{params.temperature} °C</text>
          <text x="745" y="113" className="fill-slate-500 text-[11px] font-mono">({(Number(params.temperature) + 273.15).toFixed(1)} K)</text>
          <text x="658" y="138" className="fill-slate-700 text-[10px] font-mono">Density ρ(T): {s.rhoT} g/cm³</text>
        </g>

        {/* Calculated Viscosity Cards inside SVG */}
        <g onClick={() => onSelectEquipment('sample-cont')}>
          <rect x="405" y="170" width="451" height="150" rx="8" fill="#ffffff" stroke="#e2e8f0" />
          <text x="422" y="194" className="fill-navy-900 text-[11px] font-semibold">Computed Viscosity Results</text>

          <rect x="422" y="208" width="200" height="62" rx="6" fill="#f0fdfa" stroke="#99f6e4" />
          <text x="434" y="228" className="fill-teal-800 text-[9.5px] font-semibold">Kinematic Viscosity (ν = C × t)</text>
          <text x="434" y="254" className="fill-navy-900 text-[17px] font-mono font-bold">{s.calcKinematic} cSt</text>

          <rect x="638" y="208" width="200" height="62" rx="6" fill="#eff6ff" stroke="#bfdbfe" />
          <text x="650" y="228" className="fill-navy-800 text-[9.5px] font-semibold">Dynamic Viscosity (μ = ρ × ν)</text>
          <text x="650" y="254" className="fill-navy-900 text-[17px] font-mono font-bold">{s.calcDynamic} cP</text>

          <text x="422" y="298" className="fill-slate-600 text-[9.5px] font-mono">
            Educational simulation (ASTM D341 Walther approach) — not an ASTM-certified test.
          </text>
        </g>
      </svg>
    </div>
  );
};
