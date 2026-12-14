import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  Camera,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  RotateCw,
  Tag,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { ExperimentId, SimulationOutput, SimulationParams } from '../../../types/lab';
import {
  buildExp1Scene,
  buildExp2Scene,
  buildExp3Scene,
  buildExp4Scene,
  buildExp5Scene,
  type BuiltExperimentScene,
} from './exp1to5Scenes';
import {
  buildExp6Scene,
  buildExp7Scene,
  buildExp8Scene,
  buildExp9Scene,
  buildExp10Scene,
} from './exp6to10Scenes';
import type { CalloutDefinition, LiveSimState } from './equipmentBuilders';
import {
  STREAM_HEX,
  createLabStudioScene,
  disposeObjectTree,
  scheduleAfterDraw,
  type LabMaterialPalette,
  type StudioContext,
} from './threeEngine';

interface Lab3DViewportProps {
  experimentId: ExperimentId;
  experimentTitle: string;
  params: SimulationParams;
  output: SimulationOutput;
  isRunning: boolean;
  selectedEquipment: string | null;
  onSelectEquipment: (id: string) => void;
  nylonDrawing?: boolean;
  viscometerProgress?: number;
}

const _projVec = new THREE.Vector3();
const _camGoalPos = new THREE.Vector3();
const _camGoalTarget = new THREE.Vector3();

type CameraPreset = 'iso' | 'front' | 'top';

function buildSceneByExperiment(
  expId: ExperimentId,
  palette: LabMaterialPalette,
  polymerType: string
): BuiltExperimentScene {
  switch (expId) {
    case 1:
      return buildExp1Scene(palette);
    case 2:
      return buildExp2Scene(palette);
    case 3:
      return buildExp3Scene(palette);
    case 4:
      return buildExp4Scene(palette);
    case 5:
      return buildExp5Scene(palette);
    case 6:
      return buildExp6Scene(palette);
    case 7:
      return buildExp7Scene(palette);
    case 8:
      return buildExp8Scene(palette, polymerType);
    case 9:
      return buildExp9Scene(palette);
    case 10:
      return buildExp10Scene(palette);
  }
}

export const Lab3DViewport: React.FC<Lab3DViewportProps> = ({
  experimentId,
  experimentTitle,
  params,
  output,
  isRunning,
  selectedEquipment,
  onSelectEquipment,
  nylonDrawing,
  viscometerProgress,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const studioRef = useRef<StudioContext | null>(null);
  const builtSceneRef = useRef<BuiltExperimentScene | null>(null);
  const labelElsRef = useRef<(HTMLButtonElement | null)[]>([]);

  const [showLabels, setShowLabels] = useState(true);
  const [autoRotate, setAutoRotate] = useState(false);
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [webglError, setWebglError] = useState<string | null>(null);
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('iso');

  const liveRef = useRef<LiveSimState>({
    isRunning,
    selectedEquipment,
    params,
    streams: output.streams,
    nylonDrawing,
    viscometerProgress,
  });

  liveRef.current = {
    isRunning,
    selectedEquipment,
    params,
    streams: output.streams,
    nylonDrawing,
    viscometerProgress,
  };

  const onSelectRef = useRef(onSelectEquipment);
  onSelectRef.current = onSelectEquipment;
  const showLabelsRef = useRef(showLabels);
  showLabelsRef.current = showLabels;

  // Transition state for smooth damped camera preset moves
  const camTransitionRef = useRef<{ active: boolean }>({ active: false });

  // Callout structure memoized on lightweight state changes for crisp React rendering,
  // while screen-space positions update at 60 FPS directly on DOM transforms!
  const polymerType = String(params.polymerType || 'LDPE');
  const [calloutSnapshot, setCalloutSnapshot] = useState<CalloutDefinition[]>([]);

  // Refresh callout text whenever params/outputs change
  useEffect(() => {
    if (builtSceneRef.current) {
      setCalloutSnapshot(builtSceneRef.current.getCallouts(liveRef.current));
    }
  }, [experimentId, params, output, polymerType, nylonDrawing, viscometerProgress]);

  // Keyboard 'H' shortcut for cinema/zen HUD toggle
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (
        e.key.toLowerCase() === 'h' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA' &&
        document.activeElement?.tagName !== 'SELECT'
      ) {
        setDockCollapsed((c) => !c);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Initialize Three.js Studio once per mount
  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    let studio: StudioContext;
    try {
      studio = createLabStudioScene(mount);
      studioRef.current = studio;
      setWebglError(null);
    } catch (err) {
      setWebglError(err instanceof Error ? err.message : 'Unable to initialize 3D WebGL view.');
      return;
    }

    const { scene, camera, renderer, controls, isSoftwareGl } = studio;
    const clock = new THREE.Clock();
    const raycaster = new THREE.Raycaster();
    raycaster.layers.set(1);
    const pointer = new THREE.Vector2();
    let downX = 0;
    let downY = 0;
    let lastMoveCheck = 0;

    const cancelCameraTransition = () => {
      camTransitionRef.current.active = false;
    };
    controls.addEventListener('start', cancelCameraTransition);

    const updatePointer = (ev: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
    };

    const handlePointerDown = (ev: PointerEvent) => {
      downX = ev.clientX;
      downY = ev.clientY;
    };

    const handlePointerUp = (ev: PointerEvent) => {
      if (Math.hypot(ev.clientX - downX, ev.clientY - downY) > 6) return;
      const activeScene = builtSceneRef.current;
      if (!activeScene) return;
      updatePointer(ev);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(activeScene.root.children, true);
      if (hits.length > 0) {
        let obj: THREE.Object3D | null = hits[0].object;
        while (obj && !obj.userData.equipmentId) {
          obj = obj.parent;
        }
        if (obj?.userData.equipmentId) {
          onSelectRef.current(String(obj.userData.equipmentId));
        }
      }
    };

    const handlePointerMove = (ev: PointerEvent) => {
      const now = performance.now();
      if (now - lastMoveCheck < 55) return;
      lastMoveCheck = now;
      const activeScene = builtSceneRef.current;
      if (!activeScene) return;
      updatePointer(ev);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(activeScene.root.children, true);
      renderer.domElement.style.cursor = hits.length > 0 ? 'pointer' : 'grab';
    };

    renderer.domElement.addEventListener('pointerdown', handlePointerDown);
    renderer.domElement.addEventListener('pointerup', handlePointerUp);
    renderer.domElement.addEventListener('pointermove', handlePointerMove);

    const resizeObserver = new ResizeObserver(() => {
      if (!mount) return;
      const w = Math.max(mount.clientWidth, 320);
      const h = Math.max(mount.clientHeight, 240);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(mount);

    let frameId = 0;
    let timerId = 0;
    let disposed = false;

    const tick = () => {
      if (disposed) return;
      const dt = Math.min(clock.getDelta(), 0.08);
      const elapsed = clock.elapsedTime;

      if (camTransitionRef.current.active) {
        camera.position.x = THREE.MathUtils.damp(camera.position.x, _camGoalPos.x, 6.5, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _camGoalPos.y, 6.5, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _camGoalPos.z, 6.5, dt);
        controls.target.x = THREE.MathUtils.damp(controls.target.x, _camGoalTarget.x, 6.5, dt);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, _camGoalTarget.y, 6.5, dt);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, _camGoalTarget.z, 6.5, dt);
        if (
          camera.position.distanceTo(_camGoalPos) < 0.04 &&
          controls.target.distanceTo(_camGoalTarget) < 0.04
        ) {
          camTransitionRef.current.active = false;
        }
      }

      controls.update();

      const activeScene = builtSceneRef.current;
      if (activeScene) {
        activeScene.update(dt, elapsed, liveRef.current);

        // Update 3D -> 2D callout anchors cleanly with zero React state updates
        if (showLabelsRef.current) {
          const w = mount.clientWidth;
          const h = mount.clientHeight;
          const anchors = activeScene.getCallouts(liveRef.current);
          anchors.forEach((anchor, idx) => {
            const el = labelElsRef.current[idx];
            if (!el) return;
            _projVec.copy(anchor.worldPos).project(camera);
            if (_projVec.z > 1 || _projVec.z < -1) {
              el.style.opacity = '0';
              el.style.pointerEvents = 'none';
              return;
            }
            const sx = ((_projVec.x + 1) * 0.5) * w;
            const sy = ((-_projVec.y + 1) * 0.5) * h;
            el.style.opacity = '1';
            el.style.pointerEvents = 'auto';
            el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, -100%)`;
          });
        }
      }

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        scheduleAfterDraw(renderer, tick, (id) => {
          timerId = id;
        });
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(timerId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', cancelCameraTransition);
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
      renderer.domElement.removeEventListener('pointerup', handlePointerUp);
      renderer.domElement.removeEventListener('pointermove', handlePointerMove);
      if (builtSceneRef.current) {
        scene.remove(builtSceneRef.current.root);
        const shared = new Set<THREE.Material>([
          studio.palette.steelBody,
          studio.palette.steelDark,
          studio.palette.steelFlange,
          studio.palette.plinth,
          studio.palette.glassShell,
          studio.palette.catalystCore,
          studio.palette.copperCoil,
          studio.palette.selectionRing,
        ]);
        disposeObjectTree(builtSceneRef.current.root, shared);
        builtSceneRef.current = null;
      }
      studio.dispose();
      studioRef.current = null;
    };
  }, []);

  // Build/swap experiment 3D plant scene cleanly when experimentId or Exp 8 polymerType changes
  useEffect(() => {
    const studio = studioRef.current;
    if (!studio) return;

    if (builtSceneRef.current) {
      studio.scene.remove(builtSceneRef.current.root);
      const shared = new Set<THREE.Material>([
        studio.palette.steelBody,
        studio.palette.steelDark,
        studio.palette.steelFlange,
        studio.palette.plinth,
        studio.palette.glassShell,
        studio.palette.catalystCore,
        studio.palette.copperCoil,
        studio.palette.selectionRing,
      ]);
      disposeObjectTree(builtSceneRef.current.root, shared);
    }

    const built = buildSceneByExperiment(experimentId, studio.palette, polymerType);
    builtSceneRef.current = built;
    studio.scene.add(built.root);
    built.update(0.016, 0, liveRef.current);

    if (!studio.isSoftwareGl) {
      studio.renderer.compile(studio.scene, studio.camera);
    }

    studio.camera.position.set(...built.defaultCameraPos);
    studio.controls.target.set(...built.defaultTarget);
    studio.controls.update();
    _camGoalPos.set(...built.defaultCameraPos);
    _camGoalTarget.set(...built.defaultTarget);
    camTransitionRef.current.active = false;
    setCameraPreset('iso');
    setCalloutSnapshot(built.getCallouts(liveRef.current));
  }, [experimentId, polymerType]);

  // Sync auto-rotate cleanly (respecting softwareGL rule)
  useEffect(() => {
    const studio = studioRef.current;
    if (!studio) return;
    studio.controls.autoRotate = studio.isSoftwareGl ? false : autoRotate;
  }, [autoRotate]);

  const applyCameraPreset = (preset: CameraPreset) => {
    const built = builtSceneRef.current;
    if (!built) return;
    setCameraPreset(preset);
    _camGoalTarget.set(...built.defaultTarget);
    if (preset === 'iso') {
      _camGoalPos.set(...built.defaultCameraPos);
    } else if (preset === 'front') {
      _camGoalPos.set(built.defaultTarget[0], 2.25, 11.4);
    } else if (preset === 'top') {
      _camGoalPos.set(built.defaultTarget[0], 12.4, 2.9);
    }
    camTransitionRef.current.active = true;
  };

  const handleZoom = (factor: number) => {
    const studio = studioRef.current;
    if (!studio) return;
    const { camera, controls } = studio;
    const offset = camera.position.clone().sub(controls.target);
    const currentDist = offset.length();
    const nextDist = THREE.MathUtils.clamp(
      currentDist * factor,
      controls.minDistance,
      controls.maxDistance
    );
    offset.setLength(nextDist);
    _camGoalTarget.copy(controls.target);
    _camGoalPos.copy(controls.target).add(offset);
    camTransitionRef.current.active = true;
  };

  const legendItems = useMemo(
    () => [
      { label: 'Feed / Oil', hex: STREAM_HEX.hydrocarbon },
      { label: 'Olefins / Product', hex: STREAM_HEX.olefin },
      { label: 'Aromatics', hex: STREAM_HEX.aromatic },
      { label: 'Heat / Steam', hex: STREAM_HEX.steam },
      { label: 'Cooling / Aq.', hex: STREAM_HEX.cooling },
      { label: 'H2 / Gas', hex: STREAM_HEX.hydrogen },
      { label: 'Recycle', hex: STREAM_HEX.recycle },
    ],
    []
  );

  if (webglError) {
    return (
      <div className="rounded-lg border border-amber-300 bg-amber-50 p-4 text-xs text-amber-950">
        3D WebGL view unavailable ({webglError}). Switch to 2D Schematic mode above.
      </div>
    );
  }

  return (
    <div className="relative w-full h-[490px] sm:h-[560px] rounded-xl overflow-hidden border border-[#2b4c7e] bg-[#1e3a5f] shadow-md select-none">
      {/* Isolated WebGL Mount Container */}
      <div ref={mountRef} className="absolute inset-0 w-full h-full" />

      {/* Top-Left Process Badge (Crisp white academic card, no backdrop-filter) */}
      <div className="absolute top-3 left-3 z-10 pointer-events-none max-w-[78%]">
        <div className="inline-flex flex-col gap-0.5 px-3 py-2 rounded-lg bg-white/95 border border-slate-200 shadow-sm">
          <div className="text-[11px] font-semibold text-[#0f2547] tracking-tight truncate">
            {experimentTitle}
          </div>
          <div className="text-[10px] font-mono text-teal-700 font-medium">
            3D Process Stage · SI Units · Drag to Orbit · Click Unit to Inspect
          </div>
        </div>
      </div>

      {/* Top-Right Compact Color-Contrast Legend */}
      {!dockCollapsed && (
        <div className="hidden md:flex absolute top-3 right-3 z-10 pointer-events-none flex-wrap gap-2.5 px-3 py-1.5 rounded-lg bg-white/95 border border-slate-200 shadow-sm">
          {legendItems.map((item) => (
            <div key={item.label} className="inline-flex items-center gap-1.5 text-[10px] font-medium text-slate-700">
              <span
                className="w-2.5 h-2.5 rounded-sm shrink-0 shadow-xs"
                style={{ backgroundColor: item.hex }}
              />
              <span>{item.label}</span>
            </div>
          ))}
        </div>
      )}

      {/* Projected Crisp High-Contrast 3D Callout Labels */}
      {showLabels && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden z-10">
          {calloutSnapshot.map((item, idx) => {
            const isSelected = selectedEquipment === item.equipmentId;
            return (
              <button
                key={`${item.equipmentId}-${item.label}`}
                ref={(el) => {
                  labelElsRef.current[idx] = el;
                }}
                type="button"
                onClick={() => onSelectEquipment(item.equipmentId)}
                style={{
                  borderLeftColor: isSelected ? '#2dd4bf' : item.accentHex,
                }}
                className={`absolute top-0 left-0 px-2.5 py-1 rounded-md border border-l-4 text-left transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-[#0f2547] text-white border-teal-500 shadow-lg'
                    : 'bg-white/95 text-[#0f2547] border-slate-200 hover:bg-slate-50 shadow-md'
                }`}
              >
                <div className="flex items-center gap-1.5">
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: isSelected ? '#2dd4bf' : item.accentHex }}
                  />
                  <span className="text-[10px] font-semibold leading-tight whitespace-nowrap">
                    {item.label}
                  </span>
                </div>
                <div
                  className={`text-[9.5px] font-mono font-semibold leading-tight whitespace-nowrap mt-0.5 ${
                    isSelected ? 'text-teal-300' : 'text-teal-700'
                  }`}
                >
                  {item.metric}
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Collapsible Bottom Control Dock (Unobstructed Viewport Center) */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center max-w-[96%]">
        <button
          type="button"
          onClick={() => setDockCollapsed((c) => !c)}
          title="Toggle 3D HUD Controls (H)"
          className="inline-flex items-center gap-1 px-2.5 py-0.5 text-[10px] font-medium rounded-t-md bg-white/95 text-[#0f2547] border border-b-0 border-slate-300 hover:text-teal-700 cursor-pointer shadow-sm"
        >
          {dockCollapsed ? (
            <>
              <ChevronUp className="w-3 h-3" />
              Show 3D Controls
            </>
          ) : (
            <>
              <ChevronDown className="w-3 h-3" />
              Hide Controls
            </>
          )}
        </button>

        {!dockCollapsed && (
          <div className="flex flex-wrap items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-white/95 border border-slate-300 shadow-lg">
            <div className="inline-flex items-center gap-1 text-[10px] font-mono font-semibold text-[#0f2547] mr-1">
              <Camera className="w-3.5 h-3.5 text-teal-600" />
              <span>View:</span>
            </div>
            {(
              [
                { id: 'iso', label: '3D Iso' },
                { id: 'front', label: 'Front Flow' },
                { id: 'top', label: 'Top Plan' },
              ] as { id: CameraPreset; label: string }[]
            ).map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => applyCameraPreset(p.id)}
                className={`px-2.5 py-1 text-[11px] font-medium rounded-md transition-colors cursor-pointer ${
                  cameraPreset === p.id
                    ? 'bg-teal-600 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {p.label}
              </button>
            ))}

            <span className="h-4 w-px bg-slate-200 mx-0.5" />

            <button
              type="button"
              onClick={() => handleZoom(0.78)}
              title="Zoom In"
              className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium rounded-md bg-slate-100 text-[#0f2547] hover:bg-slate-200 transition-colors cursor-pointer"
            >
              <ZoomIn className="w-3.5 h-3.5 text-teal-600" />
              Zoom +
            </button>

            <button
              type="button"
              onClick={() => handleZoom(1.25)}
              title="Zoom Out"
              className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium rounded-md bg-slate-100 text-[#0f2547] hover:bg-slate-200 transition-colors cursor-pointer"
            >
              <ZoomOut className="w-3.5 h-3.5 text-slate-600" />
              Zoom −
            </button>

            <span className="h-4 w-px bg-slate-200 mx-0.5" />

            <button
              type="button"
              onClick={() => setShowLabels((l) => !l)}
              className={`inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium rounded-md transition-colors cursor-pointer ${
                showLabels
                  ? 'bg-teal-50 text-teal-800 border border-teal-300'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {showLabels ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
              <Tag className="w-3 h-3" />
              Labels
            </button>

            <button
              type="button"
              onClick={() => setAutoRotate((r) => !r)}
              className={`inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium rounded-md transition-colors cursor-pointer ${
                autoRotate
                  ? 'bg-[#0f2547] text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              <RotateCw className="w-3 h-3" />
              Auto-Orbit
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
