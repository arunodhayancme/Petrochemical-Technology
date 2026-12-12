import React, { useEffect, useRef } from 'react';
import type { SimulationOutput, SimulationParams } from '../../types/lab';

interface SimProps {
  params: SimulationParams;
  output: SimulationOutput;
  isRunning: boolean;
  selectedEquipment: string | null;
  onSelectEquipment: (id: string) => void;
}

export const Exp7PvcSim: React.FC<SimProps> = ({
  params,
  output,
  isRunning,
  selectedEquipment,
  onSelectEquipment,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const s = output.streams;
  const convRatio = Number(s.convPct) / 100;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let t = 0;

    const particles = Array.from({ length: 28 }, (_, i) => ({
      x: 40 + ((i * 37) % 240),
      y: 40 + ((i * 53) % 140),
      vx: ((i % 3) - 1) * 0.6 + 0.35,
      vy: (((i + 1) % 3) - 1) * 0.55 + 0.25,
      isPolymer: i < Math.round(convRatio * 28),
    }));

    const draw = () => {
      if (isRunning) t += 0.04;
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      // Aqueous suspension background
      ctx.fillStyle = '#f0fdfa';
      ctx.fillRect(0, 0, w, h);

      // Draw VCM monomer droplets & PVC polymer chains
      particles.forEach((p, idx) => {
        if (isRunning) {
          p.x += p.vx;
          p.y += p.vy;
          if (p.x < 24 || p.x > w - 24) p.vx *= -1;
          if (p.y < 24 || p.y > h - 24) p.vy *= -1;
        }
        p.isPolymer = idx < Math.round(convRatio * particles.length);

        if (p.isPolymer) {
          // Growing PVC polymer chain cluster [–CH2–CHCl–]n
          ctx.strokeStyle = '#0f2547';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          for (let seg = 0; seg < 6; seg++) {
            const sx = p.x + seg * 5 - 12;
            const sy = p.y + Math.sin(t + seg + idx) * 4;
            if (seg === 0) ctx.moveTo(sx, sy);
            else ctx.lineTo(sx, sy);
          }
          ctx.stroke();
          // Greenish-teal Cl pendant dot
          ctx.fillStyle = '#0d9488';
          ctx.beginPath();
          ctx.arc(p.x + 2, p.y - 5, 2.5, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // Unreacted VCM monomer CH2=CHCl
          ctx.fillStyle = '#94a3b8';
          ctx.beginPath();
          ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
          ctx.fill();
        }
      });

      animId = requestAnimationFrame(draw);
    };

    draw();
    return () => cancelAnimationFrame(animId);
  }, [convRatio, isRunning]);

  const boxCls = (id: string) =>
    `cursor-pointer transition-opacity ${selectedEquipment === id ? 'stroke-teal-600 stroke-2' : 'stroke-navy-900 stroke-[1.5]'}`;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Left: Batch Suspension Reactor SVG */}
        <div className="lg:col-span-7 bg-slate-50 border border-slate-200 rounded-lg p-3">
          <svg viewBox="0 0 500 300" className="w-full h-auto">
            <text x="12" y="20" className="fill-navy-900 text-[11px] font-semibold">
              Batch Suspension Polymerization Autoclave
            </text>
            <text x="12" y="36" className="fill-slate-500 text-[9.5px] font-mono">
              T = {params.temperature} °C | Time = {params.reactionTime} h | Conv = {s.convPct}%
            </text>

            {/* VCM Feed & Initiator */}
            <g onClick={() => onSelectEquipment('vcm-feed')}>
              <rect x="16" y="60" width="90" height="44" rx="5" fill="#ffffff" className={boxCls('vcm-feed')} />
              <text x="61" y="80" textAnchor="middle" className="fill-navy-900 text-[9px] font-semibold">VCM Feed</text>
              <text x="61" y="94" textAnchor="middle" className="fill-slate-600 text-[9px] font-mono">{params.initialVcm} kg</text>
            </g>

            <g onClick={() => onSelectEquipment('init-sys')}>
              <rect x="16" y="122" width="90" height="44" rx="5" fill="#fff7ed" className={boxCls('init-sys')} />
              <text x="61" y="142" textAnchor="middle" className="fill-navy-900 text-[9px] font-semibold">Initiator</text>
              <text x="61" y="156" textAnchor="middle" className="fill-amber-700 text-[9px] font-mono">{params.initiatorConc} wt%</text>
            </g>

            <path d="M 106 82 L 154 96" fill="none" stroke="#0f2547" strokeWidth="2" className={isRunning ? 'animate-stream' : ''} />
            <path d="M 106 144 L 154 134" fill="none" stroke="#d97706" strokeWidth="2" className={isRunning ? 'animate-stream' : ''} />

            {/* Cooling Jacket + Reactor */}
            <g onClick={() => onSelectEquipment('temp-ctrl')}>
              <rect x="150" y="68" width="166" height="176" rx="18" fill="#e0f2fe" className={boxCls('temp-ctrl')} />
            </g>
            <g onClick={() => onSelectEquipment('poly-reactor')}>
              <rect x="164" y="76" width="138" height="156" rx="14" fill="#ffffff" className={boxCls('poly-reactor')} />
              {/* Suspension fluid level */}
              <rect x="168" y="114" width="130" height="114" rx="10" fill="#0d9488" fillOpacity={0.08 + convRatio * 0.16} />
              {/* Agitator */}
              <g onClick={(e) => { e.stopPropagation(); onSelectEquipment('agitator'); }}>
                <line x1="233" y1="54" x2="233" y2="205" stroke="#0f2547" strokeWidth="3" />
                <rect x="203" y="192" width="60" height="8" rx="3" fill="#0f2547" />
              </g>
              <text x="233" y="96" textAnchor="middle" className="fill-navy-900 text-[9.5px] font-semibold">Autoclave Reactor</text>
              <text x="233" y="152" textAnchor="middle" className="fill-teal-800 text-[10px] font-mono font-bold">PVC: {s.polymerYieldKg} kg</text>
              <text x="233" y="170" textAnchor="middle" className="fill-slate-600 text-[9px] font-mono">K-Value ≈ {s.kValue}</text>
            </g>

            {/* Stripper & Collection */}
            <path d="M 316 170 L 358 170" fill="none" stroke="#0d9488" strokeWidth="2.5" className={isRunning ? 'animate-stream' : ''} />
            <g onClick={() => onSelectEquipment('rec-unit')}>
              <rect x="362" y="102" width="120" height="58" rx="6" fill="#ffffff" className={boxCls('rec-unit')} />
              <text x="422" y="125" textAnchor="middle" className="fill-navy-900 text-[9.5px] font-semibold">VCM Stripper</text>
              <text x="422" y="142" textAnchor="middle" className="fill-slate-600 text-[9px] font-mono">Rec: {s.unreactedVcmKg} kg</text>
            </g>

            <g onClick={() => onSelectEquipment('pvc-vessel')}>
              <rect x="362" y="180" width="120" height="60" rx="6" fill="#f0fdfa" className={boxCls('pvc-vessel')} />
              <text x="422" y="203" textAnchor="middle" className="fill-navy-900 text-[9.5px] font-semibold">PVC Resin Product</text>
              <text x="422" y="221" textAnchor="middle" className="fill-teal-700 text-[10px] font-mono font-bold">{s.polymerYieldKg} kg</text>
            </g>

            <text x="233" y="268" textAnchor="middle" className="fill-slate-600 text-[9px] font-mono">
              n CH2=CHCl → [–CH2–CHCl–]n (Cooling Jacket: {params.coolingPerf}%)
            </text>
          </svg>
        </div>

        {/* Right: Molecular Chain Growth & Particle Canvas */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-lg p-3 flex flex-col justify-between">
          <div>
            <div className="text-xs font-semibold text-navy-900">Molecular Chain Growth View (Droplet Interior)</div>
            <div className="text-[11px] text-slate-500 mt-0.5">
              Grey circles: unreacted VCM · Dark chains with teal Cl: PVC polymer
            </div>
          </div>
          <canvas
            ref={canvasRef}
            width={320}
            height={195}
            className="w-full h-48 rounded border border-slate-200 my-2"
          />
          <div className="text-[11px] font-mono text-slate-700 bg-slate-50 rounded p-2 border border-slate-200">
            Virtual Simulation Only — VCM is a regulated toxic/flammable monomer.
          </div>
        </div>
      </div>
    </div>
  );
};
