import React, { useEffect, useState } from 'react';
import { Box, Layers, Play, RotateCcw, Square } from 'lucide-react';
import type { ExperimentCurriculum, SimulationOutput, SimulationParams } from '../../types/lab';
import { EquipmentInspector } from './EquipmentInspector';
import { Exp1RefinerySim } from './Exp1RefinerySim';
import { Exp2ReformingSim } from './Exp2ReformingSim';
import { Exp3CrackingSim } from './Exp3CrackingSim';
import { Exp4BtxSim } from './Exp4BtxSim';
import { Exp5StyreneSim } from './Exp5StyreneSim';
import { Exp6CumeneSim } from './Exp6CumeneSim';
import { Exp7PvcSim } from './Exp7PvcSim';
import { Exp8PolyolefinSim } from './Exp8PolyolefinSim';
import { Exp9NylonSim } from './Exp9NylonSim';
import { Exp10LubricantSim } from './Exp10LubricantSim';
import { Lab3DViewport } from './three/Lab3DViewport';

interface ExperimentSimulatorProps {
  experiment: ExperimentCurriculum;
  params: SimulationParams;
  output: SimulationOutput;
  isRunning: boolean;
  selectedEquipment: string | null;
  onSelectEquipment: (id: string) => void;
}

export const ExperimentSimulator: React.FC<ExperimentSimulatorProps> = ({
  experiment,
  params,
  output,
  isRunning,
  selectedEquipment,
  onSelectEquipment,
}) => {
  const [viewMode, setViewMode] = useState<'3d' | '2d'>('3d');

  // Exp 9 Nylon 3D drawing controls
  const [nylonDrawing, setNylonDrawing] = useState(true);
  const [nylonElapsed, setNylonElapsed] = useState(0);

  // Exp 10 Viscometer 3D meniscus timing controls
  const [viscoProgress, setViscoProgress] = useState(0.5);
  const [viscoTesting, setViscoTesting] = useState(false);

  const s = output.streams;
  const nylonSpeed = Number(s.extractionSpeed || 4);
  const targetEfflux = Number(s.flowTime || 60);

  useEffect(() => {
    setNylonDrawing(true);
    setNylonElapsed(0);
    setViscoTesting(false);
    setViscoProgress(0.5);
  }, [experiment.id]);

  useEffect(() => {
    if (experiment.id !== 9 || viewMode !== '3d' || !nylonDrawing) return;
    const id = setInterval(() => {
      setNylonElapsed((t) => t + 0.1);
    }, 100);
    return () => clearInterval(id);
  }, [experiment.id, viewMode, nylonDrawing, nylonSpeed]);

  useEffect(() => {
    if (experiment.id !== 10 || viewMode !== '3d' || !viscoTesting) return;
    const visualDurationMs = Math.min(8000, Math.max(2200, targetEfflux * 15));
    const stepMs = 50;
    const inc = stepMs / visualDurationMs;
    const id = setInterval(() => {
      setViscoProgress((prev) => {
        if (prev + inc >= 1) {
          setViscoTesting(false);
          return 1;
        }
        return prev + inc;
      });
    }, stepMs);
    return () => clearInterval(id);
  }, [experiment.id, viewMode, viscoTesting, targetEfflux]);

  const props = {
    params,
    output,
    isRunning,
    selectedEquipment,
    onSelectEquipment,
  };

  const render2DSim = () => {
    switch (experiment.id) {
      case 1:
        return <Exp1RefinerySim {...props} />;
      case 2:
        return <Exp2ReformingSim {...props} />;
      case 3:
        return <Exp3CrackingSim {...props} />;
      case 4:
        return <Exp4BtxSim {...props} />;
      case 5:
        return <Exp5StyreneSim {...props} />;
      case 6:
        return <Exp6CumeneSim {...props} />;
      case 7:
        return <Exp7PvcSim {...props} />;
      case 8:
        return <Exp8PolyolefinSim {...props} />;
      case 9:
        return <Exp9NylonSim {...props} />;
      case 10:
        return <Exp10LubricantSim {...props} />;
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
      {/* Visualization Mode Switcher + Experiment-Specific Interactive 3D Action Bars */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200">
          <button
            type="button"
            onClick={() => setViewMode('3d')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
              viewMode === '3d'
                ? 'bg-navy-900 text-white shadow-sm'
                : 'text-slate-600 hover:text-navy-900'
            }`}
          >
            <Box className="w-3.5 h-3.5 text-teal-400" />
            3D Interactive Lab
          </button>
          <button
            type="button"
            onClick={() => setViewMode('2d')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
              viewMode === '2d'
                ? 'bg-navy-900 text-white shadow-sm'
                : 'text-slate-600 hover:text-navy-900'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            2D PFD Schematic
          </button>
        </div>

        {/* Exp 9 3D Fibre Winding Controls */}
        {viewMode === '3d' && experiment.id === 9 && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-mono bg-navy-900 text-teal-300 px-2.5 py-1.5 rounded-md">
              Timer: {nylonElapsed.toFixed(1)} s · Fibre: {s.fibreLengthM} m
            </span>
            <button
              type="button"
              onClick={() => setNylonDrawing((d) => !d)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md bg-teal-600 text-white hover:bg-teal-700 cursor-pointer"
            >
              {nylonDrawing ? <Square className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {nylonDrawing ? 'Pause Fibre Pulling' : 'Pull & Wind Fibre'}
            </button>
            <button
              type="button"
              onClick={() => setNylonElapsed(0)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-md border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Zero Timer
            </button>
          </div>
        )}

        {/* Exp 10 3D Capillary Viscometer Controls */}
        {viewMode === '3d' && experiment.id === 10 && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-mono bg-navy-900 text-teal-300 px-2.5 py-1.5 rounded-md">
              Efflux: {(viscoTesting ? viscoProgress * targetEfflux : targetEfflux).toFixed(2)} s · ν = {s.calcKinematic} cSt
            </span>
            <button
              type="button"
              onClick={() => {
                setViscoProgress(0);
                setViscoTesting(true);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md bg-teal-600 text-white hover:bg-teal-700 cursor-pointer"
            >
              <Play className="w-3.5 h-3.5" />
              {viscoTesting ? 'Timing Meniscus...' : 'Run Viscometer Timing'}
            </button>
            <button
              type="button"
              onClick={() => {
                setViscoTesting(false);
                setViscoProgress(0);
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-md border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          </div>
        )}
      </div>

      {viewMode === '3d' ? (
        <Lab3DViewport
          experimentId={experiment.id}
          experimentTitle={experiment.shortTitle}
          params={params}
          output={output}
          isRunning={isRunning}
          selectedEquipment={selectedEquipment}
          onSelectEquipment={onSelectEquipment}
          nylonDrawing={nylonDrawing}
          viscometerProgress={viscoProgress}
        />
      ) : (
        render2DSim()
      )}

      <EquipmentInspector
        apparatus={experiment.apparatus}
        selectedId={selectedEquipment}
        onSelect={onSelectEquipment}
      />
    </div>
  );
};
