import * as THREE from 'three';
import {
  STREAM_COLORS,
  type LabMaterialPalette,
  type StreamKind,
} from './threeEngine';

const _vec3 = new THREE.Vector3();
const _tan = new THREE.Vector3();
const _up = new THREE.Vector3(0, 1, 0);
const _quat = new THREE.Quaternion();
const _scale = new THREE.Vector3(1, 1, 1);
const _mat4 = new THREE.Matrix4();

export interface CalloutDefinition {
  equipmentId: string;
  label: string;
  metric: string;
  accentHex: string;
  worldPos: THREE.Vector3;
}

export interface LiveSimState {
  isRunning: boolean;
  selectedEquipment: string | null;
  params: Record<string, number | string>;
  streams: Record<string, number | string>;
  nylonDrawing?: boolean;
  viscometerProgress?: number; // 0..1
}

export interface UnitUpdater {
  (dt: number, elapsed: number, live: LiveSimState): void;
}

export interface SceneUnitHandle {
  group: THREE.Group;
  selectionRing: THREE.Mesh;
  update?: UnitUpdater;
}

function tagClickable(root: THREE.Object3D, equipmentId: string): void {
  root.traverse((child) => {
    child.userData.equipmentId = equipmentId;
    if ((child as THREE.Mesh).isMesh) {
      child.layers.enable(1); // Raycast clickable layer
    }
  });
}

function addSelectionHalo(
  group: THREE.Group,
  radius: number,
  palette: LabMaterialPalette
): THREE.Mesh {
  const ringGeo = new THREE.RingGeometry(radius * 0.92, radius * 1.12, 36);
  const ringMat = palette.selectionRing.clone();
  const ring = new THREE.Mesh(ringGeo, ringMat);
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.025;
  ring.visible = false;
  group.add(ring);
  return ring;
}

function addPlinth(
  group: THREE.Group,
  width: number,
  depth: number,
  palette: LabMaterialPalette
): void {
  const baseGeo = new THREE.BoxGeometry(width, 0.14, depth);
  const base = new THREE.Mesh(baseGeo, palette.plinth);
  base.position.y = 0.07;
  base.castShadow = true;
  base.receiveShadow = true;
  group.add(base);

  const rimGeo = new THREE.EdgesGeometry(baseGeo);
  const rim = new THREE.LineSegments(
    rimGeo,
    new THREE.LineBasicMaterial({ color: 0x2dd4bf, transparent: true, opacity: 0.85 })
  );
  rim.position.copy(base.position);
  group.add(rim);
}

/**
 * 1. Composite Storage Tank Unit (legs + domed vessel + flanged neck + live sight-glass liquid column)
 */
export function createTankUnit(opts: {
  equipmentId: string;
  position: [number, number, number];
  palette: LabMaterialPalette;
  liquidColor: number;
  radius?: number;
  height?: number;
  getLevel?: (live: LiveSimState) => number;
}): SceneUnitHandle {
  const {
    equipmentId,
    position,
    palette,
    liquidColor,
    radius = 0.62,
    height = 1.45,
    getLevel,
  } = opts;
  const group = new THREE.Group();
  group.position.set(...position);

  addPlinth(group, radius * 2.5, radius * 2.5, palette);

  // 4 Support Legs
  const legGeo = new THREE.CylinderGeometry(0.06, 0.075, 0.36, 10);
  for (let i = 0; i < 4; i++) {
    const angle = (i * Math.PI) / 2 + Math.PI / 4;
    const leg = new THREE.Mesh(legGeo, palette.steelDark);
    leg.position.set(
      Math.cos(angle) * radius * 0.72,
      0.14 + 0.18,
      Math.sin(angle) * radius * 0.72
    );
    leg.castShadow = true;
    group.add(leg);
  }

  const bodyBottomY = 0.44;
  // Translucent outer shell so liquid level reads crisply
  const shellGeo = new THREE.CylinderGeometry(radius, radius, height, 28);
  const shell = new THREE.Mesh(shellGeo, palette.glassShell);
  shell.position.y = bodyBottomY + height / 2;
  shell.renderOrder = 2;
  group.add(shell);

  // Steel girth bands
  const bandGeo = new THREE.TorusGeometry(radius + 0.015, 0.025, 10, 32);
  bandGeo.rotateX(Math.PI / 2);
  [bodyBottomY + 0.06, bodyBottomY + height - 0.06].forEach((y) => {
    const band = new THREE.Mesh(bandGeo, palette.steelFlange);
    band.position.y = y;
    group.add(band);
  });

  // Top & Bottom Dished Heads
  const capGeo = new THREE.SphereGeometry(radius, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2);
  const topCap = new THREE.Mesh(capGeo, palette.steelBody);
  topCap.scale.set(1, 0.42, 1);
  topCap.position.y = bodyBottomY + height;
  topCap.castShadow = true;
  group.add(topCap);

  const botCap = new THREE.Mesh(capGeo, palette.steelDark);
  botCap.rotation.x = Math.PI;
  botCap.scale.set(1, 0.35, 1);
  botCap.position.y = bodyBottomY;
  group.add(botCap);

  // Top nozzle flange
  const noz = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.11, 0.22, 16),
    palette.steelFlange
  );
  noz.position.y = bodyBottomY + height + radius * 0.42 + 0.05;
  group.add(noz);

  // Internal Glowing Liquid Column (pivot bottom so scaleY controls fill cleanly)
  const innerMaxH = height * 0.88;
  const liqGeo = new THREE.CylinderGeometry(radius * 0.86, radius * 0.86, innerMaxH, 24);
  liqGeo.translate(0, innerMaxH / 2, 0);
  const liqMat = new THREE.MeshStandardMaterial({
    color: liquidColor,
    emissive: liquidColor,
    emissiveIntensity: 0.42,
    roughness: 0.25,
    metalness: 0.1,
  });
  const liqMesh = new THREE.Mesh(liqGeo, liqMat);
  liqMesh.position.y = bodyBottomY + 0.05;
  liqMesh.renderOrder = 1;
  group.add(liqMesh);

  const selectionRing = addSelectionHalo(group, radius * 1.45, palette);
  tagClickable(group, equipmentId);

  let currentLevel = 0.65;
  return {
    group,
    selectionRing,
    update: (dt, elapsed, live) => {
      const target = THREE.MathUtils.clamp(getLevel ? getLevel(live) : 0.65, 0.15, 0.96);
      currentLevel = THREE.MathUtils.damp(currentLevel, target, 6, dt);
      const wave = live.isRunning ? Math.sin(elapsed * 2.4 + position[0]) * 0.015 : 0;
      liqMesh.scale.y = Math.max(0.1, currentLevel + wave);
    },
  };
}

/**
 * 2. Composite Distillation / Extraction Column Unit (skirt + glass cutaway + animated vapor-liquid trays + condenser cap)
 */
export function createColumnUnit(opts: {
  equipmentId: string;
  position: [number, number, number];
  palette: LabMaterialPalette;
  trayColor: number;
  radius?: number;
  height?: number;
  trayCount?: number;
}): SceneUnitHandle {
  const {
    equipmentId,
    position,
    palette,
    trayColor,
    radius = 0.56,
    height = 3.1,
    trayCount = 6,
  } = opts;

  const group = new THREE.Group();
  group.position.set(...position);
  addPlinth(group, radius * 2.6, radius * 2.6, palette);

  // Flared steel skirt
  const skirt = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.92, radius * 1.12, 0.45, 24),
    palette.steelDark
  );
  skirt.position.y = 0.14 + 0.225;
  skirt.castShadow = true;
  group.add(skirt);

  const colBaseY = 0.59;
  // Translucent cutaway column shell
  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius, height, 28),
    palette.glassShell
  );
  body.position.y = colBaseY + height / 2;
  body.renderOrder = 2;
  group.add(body);

  // Steel top & bottom flanged caps
  const capGeo = new THREE.SphereGeometry(radius, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2);
  const topDome = new THREE.Mesh(capGeo, palette.steelBody);
  topDome.scale.set(1, 0.55, 1);
  topDome.position.y = colBaseY + height;
  topDome.castShadow = true;
  group.add(topDome);

  const botDome = new THREE.Mesh(capGeo, palette.steelDark);
  botDome.rotation.x = Math.PI;
  botDome.scale.set(1, 0.45, 1);
  botDome.position.y = colBaseY;
  group.add(botDome);

  // Structural flange rings along column
  const ringGeo = new THREE.TorusGeometry(radius + 0.025, 0.028, 10, 32);
  ringGeo.rotateX(Math.PI / 2);
  [0.05, height * 0.35, height * 0.7, height - 0.05].forEach((dy) => {
    const r = new THREE.Mesh(ringGeo, palette.steelFlange);
    r.position.y = colBaseY + dy;
    group.add(r);
  });

  // Animated internal distillation trays + glowing liquid froth discs
  const trayMeshes: THREE.Mesh[] = [];
  const trayGeo = new THREE.CylinderGeometry(radius * 0.88, radius * 0.88, 0.045, 24);
  const trayMat = new THREE.MeshStandardMaterial({
    color: trayColor,
    emissive: trayColor,
    emissiveIntensity: 0.5,
    roughness: 0.3,
    metalness: 0.25,
  });

  for (let i = 0; i < trayCount; i++) {
    const tMesh = new THREE.Mesh(trayGeo, trayMat.clone());
    tMesh.position.y = colBaseY + 0.32 + (i / (trayCount - 1)) * (height - 0.64);
    tMesh.renderOrder = 1;
    group.add(tMesh);
    trayMeshes.push(tMesh);
  }

  // Rising vapor bubbles inside column (InstancedMesh)
  const bubbleCount = 28;
  const bGeo = new THREE.SphereGeometry(0.068, 10, 10);
  const bColor = new THREE.Color(trayColor).lerp(new THREE.Color(0xffffff), 0.35);
  const bMat = new THREE.MeshBasicMaterial({ color: bColor });
  const bubbles = new THREE.InstancedMesh(bGeo, bMat, bubbleCount);
  bubbles.frustumCulled = false;
  bubbles.renderOrder = 1;
  group.add(bubbles);

  const bubbleSeeds = Array.from({ length: bubbleCount }, (_, i) => ({
    angle: i * 1.7,
    r: 0.14 + (i % 4) * 0.09,
    phase: i / bubbleCount,
    speed: 0.28 + (i % 3) * 0.09,
  }));

  const selectionRing = addSelectionHalo(group, radius * 1.6, palette);
  tagClickable(group, equipmentId);

  return {
    group,
    selectionRing,
    update: (_dt, elapsed, live) => {
      const rate = live.isRunning ? 1 : 0.08;
      trayMeshes.forEach((m, idx) => {
        const mat = m.material as THREE.MeshStandardMaterial;
        const pulse = live.isRunning
          ? 0.38 + 0.32 * Math.sin(elapsed * 2.8 - idx * 0.7)
          : 0.25;
        mat.emissiveIntensity = pulse;
      });

      for (let i = 0; i < bubbleCount; i++) {
        const s = bubbleSeeds[i];
        const frac = (s.phase + elapsed * s.speed * rate) % 1;
        const y = colBaseY + 0.18 + frac * (height - 0.36);
        _vec3.set(Math.cos(s.angle + elapsed * 0.6) * s.r, y, Math.sin(s.angle + elapsed * 0.6) * s.r);
        _scale.setScalar(0.75 + Math.sin(frac * Math.PI) * 0.45);
        _mat4.compose(_vec3, _quat, _scale);
        bubbles.setMatrixAt(i, _mat4);
      }
      bubbles.instanceMatrix.needsUpdate = true;
    },
  };
}

/**
 * 3. Composite Catalytic / Agitated Reactor Unit
 */
export function createReactorUnit(opts: {
  equipmentId: string;
  position: [number, number, number];
  palette: LabMaterialPalette;
  bedColor: number;
  radius?: number;
  height?: number;
  mode?: 'fixed-bed' | 'agitated' | 'tubular-ldpe';
  jacketColor?: number;
  getHeatNorm?: (live: LiveSimState) => number;
  getActivity?: (live: LiveSimState) => number;
}): SceneUnitHandle {
  const {
    equipmentId,
    position,
    palette,
    bedColor,
    radius = 0.72,
    height = 2.1,
    mode = 'fixed-bed',
    jacketColor,
    getHeatNorm,
    getActivity,
  } = opts;

  const group = new THREE.Group();
  group.position.set(...position);
  addPlinth(group, radius * 2.6, radius * 2.6, palette);

  // Heavy base legs
  const legGeo = new THREE.CylinderGeometry(0.075, 0.09, 0.42, 12);
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + Math.PI / 4;
    const leg = new THREE.Mesh(legGeo, palette.steelDark);
    leg.position.set(Math.cos(a) * radius * 0.78, 0.35, Math.sin(a) * radius * 0.78);
    leg.castShadow = true;
    group.add(leg);
  }

  const baseY = 0.52;
  const selectionRing = addSelectionHalo(group, radius * 1.55, palette);

  if (mode === 'tubular-ldpe') {
    // High-Pressure Serpentine Tubular Coil Reactor inside dark armored enclosure
    const frameGeo = new THREE.BoxGeometry(radius * 2.1, height * 0.85, radius * 1.45);
    const frameEdges = new THREE.LineSegments(
      new THREE.EdgesGeometry(frameGeo),
      new THREE.LineBasicMaterial({ color: 0xfb7185, transparent: true, opacity: 0.75 })
    );
    frameEdges.position.y = baseY + height * 0.425;
    group.add(frameEdges);

    // High-pressure serpentine tube
    const pts: THREE.Vector3[] = [];
    const turns = 5;
    for (let i = 0; i <= turns; i++) {
      const y = baseY + 0.22 + (i / turns) * (height * 0.7);
      const xLeft = -radius * 0.78;
      const xRight = radius * 0.78;
      const zOff = (i % 2 === 0 ? 1 : -1) * 0.16;
      if (i % 2 === 0) {
        pts.push(new THREE.Vector3(xLeft, y, zOff), new THREE.Vector3(xRight, y, zOff));
      } else {
        pts.push(new THREE.Vector3(xRight, y, zOff), new THREE.Vector3(xLeft, y, zOff));
      }
    }
    const curve = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.18);
    const tubeGeo = new THREE.TubeGeometry(curve, 96, 0.085, 12, false);
    const tubeMat = new THREE.MeshStandardMaterial({
      color: bedColor,
      emissive: bedColor,
      emissiveIntensity: 0.45,
      metalness: 0.6,
      roughness: 0.25,
    });
    const tubeMesh = new THREE.Mesh(tubeGeo, tubeMat);
    tubeMesh.castShadow = true;
    group.add(tubeMesh);

    // End header flanges
    const hdrGeo = new THREE.CylinderGeometry(0.16, 0.16, 0.28, 16);
    const hdr = new THREE.Mesh(hdrGeo, palette.steelFlange);
    hdr.position.set(0, baseY + height * 0.88, 0);
    group.add(hdr);

    tagClickable(group, equipmentId);
    return {
      group,
      selectionRing,
      update: (_dt, elapsed, live) => {
        const heat = THREE.MathUtils.clamp(getHeatNorm ? getHeatNorm(live) : 0.6, 0, 1);
        const pulse = live.isRunning ? 0.15 * Math.sin(elapsed * 4) : 0;
        tubeMat.emissiveIntensity = 0.28 + heat * 0.7 + pulse;
      },
    };
  }

  // Cylindrical Pressure Reactor Shell (translucent viewing body + domed steel caps)
  const shell = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius, height, 28),
    palette.glassShell
  );
  shell.position.y = baseY + height / 2;
  shell.renderOrder = 2;
  group.add(shell);

  if (jacketColor !== undefined) {
    const jacket = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 1.13, radius * 1.13, height * 0.78, 28, 1, true),
      new THREE.MeshPhysicalMaterial({
        color: jacketColor,
        transparent: true,
        opacity: 0.24,
        roughness: 0.15,
        metalness: 0.05,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
    );
    jacket.position.y = baseY + height * 0.45;
    jacket.renderOrder = 3;
    group.add(jacket);
  }

  const capGeo = new THREE.SphereGeometry(radius, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2);
  const topHead = new THREE.Mesh(capGeo, palette.steelBody);
  topHead.scale.set(1, 0.45, 1);
  topHead.position.y = baseY + height;
  topHead.castShadow = true;
  group.add(topHead);

  const botHead = new THREE.Mesh(capGeo, palette.steelDark);
  botHead.rotation.x = Math.PI;
  botHead.scale.set(1, 0.4, 1);
  botHead.position.y = baseY;
  group.add(botHead);

  // Heavy Bolted Top Flange Ring
  const flange = new THREE.Mesh(
    new THREE.TorusGeometry(radius + 0.03, 0.038, 10, 32),
    palette.steelFlange
  );
  flange.rotation.x = Math.PI / 2;
  flange.position.y = baseY + height;
  group.add(flange);

  // Internal Catalyst Bed Spheres (InstancedMesh)
  const pelletCount = 36;
  const pelletGeo = new THREE.IcosahedronGeometry(0.085, 1);
  const pelletMat = new THREE.MeshStandardMaterial({
    color: bedColor,
    emissive: bedColor,
    emissiveIntensity: 0.45,
    roughness: 0.35,
    metalness: 0.3,
  });
  const pellets = new THREE.InstancedMesh(pelletGeo, pelletMat, pelletCount);
  pellets.frustumCulled = false;
  pellets.renderOrder = 1;
  group.add(pellets);

  const pelletData = Array.from({ length: pelletCount }, (_, i) => {
    const layer = Math.floor(i / 9);
    const angle = (i % 9) * ((Math.PI * 2) / 9) + layer * 0.35;
    const rad = 0.18 + ((i * 7) % 3) * 0.16;
    return {
      baseX: Math.cos(angle) * rad,
      baseY: baseY + 0.35 + layer * 0.34,
      baseZ: Math.sin(angle) * rad,
      phase: i * 0.7,
    };
  });

  // Agitator assembly when agitated
  let agitatorGroup: THREE.Group | null = null;
  if (mode === 'agitated') {
    const motor = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.2, 0.32, 16),
      palette.steelDark
    );
    motor.position.y = baseY + height + radius * 0.45 + 0.16;
    group.add(motor);

    agitatorGroup = new THREE.Group();
    agitatorGroup.position.y = baseY + 0.15;
    const shaft = new THREE.Mesh(
      new THREE.CylinderGeometry(0.04, 0.04, height + 0.25, 12),
      palette.steelFlange
    );
    shaft.position.y = (height + 0.25) / 2;
    agitatorGroup.add(shaft);

    const bladeGeo = new THREE.BoxGeometry(radius * 1.15, 0.06, 0.22);
    [0.45, 1.05].forEach((by, bIdx) => {
      const b1 = new THREE.Mesh(bladeGeo, palette.steelBody);
      b1.position.y = by;
      b1.rotation.x = 0.35;
      b1.rotation.y = bIdx * (Math.PI / 4);
      agitatorGroup!.add(b1);

      const b2 = new THREE.Mesh(bladeGeo, palette.steelBody);
      b2.position.y = by;
      b2.rotation.x = -0.35;
      b2.rotation.y = Math.PI / 2 + bIdx * (Math.PI / 4);
      agitatorGroup!.add(b2);
    });
    group.add(agitatorGroup);
  }

  tagClickable(group, equipmentId);

  return {
    group,
    selectionRing,
    update: (dt, elapsed, live) => {
      const heat = THREE.MathUtils.clamp(getHeatNorm ? getHeatNorm(live) : 0.5, 0, 1);
      const act = THREE.MathUtils.clamp(getActivity ? getActivity(live) : 0.9, 0.3, 1);
      pelletMat.emissiveIntensity = 0.22 + heat * 0.65 * act;

      if (agitatorGroup && live.isRunning) {
        agitatorGroup.rotation.y += dt * 3.8;
      }

      for (let i = 0; i < pelletCount; i++) {
        const p = pelletData[i];
        const swirl = mode === 'agitated' && live.isRunning ? elapsed * 1.8 + p.phase : 0;
        const bob = live.isRunning ? Math.sin(elapsed * 2.5 + p.phase) * (mode === 'agitated' ? 0.12 : 0.025) : 0;
        const x = mode === 'agitated' ? Math.cos(swirl) * Math.hypot(p.baseX, p.baseZ) : p.baseX;
        const z = mode === 'agitated' ? Math.sin(swirl) * Math.hypot(p.baseX, p.baseZ) : p.baseZ;
        _vec3.set(x, p.baseY + bob, z);
        _scale.setScalar(0.7 + act * 0.45);
        _mat4.compose(_vec3, _quat, _scale);
        pellets.setMatrixAt(i, _mat4);
      }
      pellets.instanceMatrix.needsUpdate = true;
    },
  };
}

/**
 * 4. Composite Fired Furnace / Steam Cracking Furnace (radiant glowing serpentine coils + stack + heat shimmer)
 */
export function createFurnaceUnit(opts: {
  equipmentId: string;
  position: [number, number, number];
  palette: LabMaterialPalette;
  getTempNorm?: (live: LiveSimState) => number;
}): SceneUnitHandle {
  const { equipmentId, position, palette, getTempNorm } = opts;
  const group = new THREE.Group();
  group.position.set(...position);
  addPlinth(group, 1.9, 1.5, palette);

  // Refractory steel chamber frame (open front/back viewing cutout)
  const pillarGeo = new THREE.BoxGeometry(0.16, 1.85, 0.16);
  [
    [-0.78, 1.06, -0.55],
    [0.78, 1.06, -0.55],
    [-0.78, 1.06, 0.55],
    [0.78, 1.06, 0.55],
  ].forEach(([px, py, pz]) => {
    const p = new THREE.Mesh(pillarGeo, palette.steelDark);
    p.position.set(px, py, pz);
    p.castShadow = true;
    group.add(p);
  });

  // Top Convection Hood + Chimney Stack
  const hood = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.36, 1.32), palette.steelBody);
  hood.position.y = 2.08;
  hood.castShadow = true;
  group.add(hood);

  const stack = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.32, 1.05, 18), palette.steelDark);
  stack.position.y = 2.75;
  stack.castShadow = true;
  group.add(stack);

  // Glowing radiant refractory floor glow
  const hearthMat = new THREE.MeshStandardMaterial({
    color: 0xff476f,
    emissive: 0xff5500,
    emissiveIntensity: 1.25,
    roughness: 0.3,
  });
  const hearth = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.08, 0.95), hearthMat);
  hearth.position.y = 0.22;
  group.add(hearth);

  // Serpentine Radiant Cracking Coil
  const coilPts: THREE.Vector3[] = [];
  for (let row = 0; row < 5; row++) {
    const y = 0.42 + row * 0.34;
    if (row % 2 === 0) {
      coilPts.push(new THREE.Vector3(-0.62, y, 0), new THREE.Vector3(0.62, y, 0));
    } else {
      coilPts.push(new THREE.Vector3(0.62, y, 0), new THREE.Vector3(-0.62, y, 0));
    }
  }
  const coilCurve = new THREE.CatmullRomCurve3(coilPts, false, 'catmullrom', 0.16);
  const coilMat = new THREE.MeshStandardMaterial({
    color: 0xff7b00,
    emissive: 0xef4444,
    emissiveIntensity: 1.1,
    metalness: 0.45,
    roughness: 0.22,
  });
  const coilMesh = new THREE.Mesh(new THREE.TubeGeometry(coilCurve, 84, 0.082, 12, false), coilMat);
  coilMesh.castShadow = true;
  group.add(coilMesh);

  // Thermal Flame/Heat Rising Sparks inside furnace
  const sparkCount = 18;
  const sparkMesh = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.074, 8, 8),
    new THREE.MeshBasicMaterial({ color: 0xffd166 }),
    sparkCount
  );
  sparkMesh.frustumCulled = false;
  group.add(sparkMesh);

  const selectionRing = addSelectionHalo(group, 1.32, palette);
  tagClickable(group, equipmentId);

  return {
    group,
    selectionRing,
    update: (_dt, elapsed, live) => {
      const heat = THREE.MathUtils.clamp(getTempNorm ? getTempNorm(live) : 0.65, 0.1, 1);
      const pulse = live.isRunning ? Math.sin(elapsed * 5.2) * 0.14 : 0;
      coilMat.emissiveIntensity = 0.45 + heat * 0.9 + pulse;
      hearthMat.emissiveIntensity = 0.45 + heat * 1.1 + pulse;

      const rate = live.isRunning ? 1.1 : 0.15;
      for (let i = 0; i < sparkCount; i++) {
        const f = ((i / sparkCount) + elapsed * (0.45 + (i % 3) * 0.12) * rate) % 1;
        const x = Math.sin(i * 2.1 + elapsed * 2) * 0.48;
        const z = Math.cos(i * 1.7 + elapsed * 1.8) * 0.3;
        _vec3.set(x, 0.28 + f * 1.55, z);
        _scale.setScalar((1 - f * 0.65) * (0.65 + heat * 0.6));
        _mat4.compose(_vec3, _quat, _scale);
        sparkMesh.setMatrixAt(i, _mat4);
      }
      sparkMesh.instanceMatrix.needsUpdate = true;
    },
  };
}

/**
 * 5. Composite Heat Exchanger / Condenser / Quench TLE Unit
 */
export function createExchangerUnit(opts: {
  equipmentId: string;
  position: [number, number, number];
  palette: LabMaterialPalette;
  tubeColor: number;
}): SceneUnitHandle {
  const { equipmentId, position, palette, tubeColor } = opts;
  const group = new THREE.Group();
  group.position.set(...position);
  addPlinth(group, 1.65, 1.15, palette);

  // Two saddles
  const saddleGeo = new THREE.BoxGeometry(0.18, 0.42, 0.72);
  [-0.48, 0.48].forEach((sx) => {
    const s = new THREE.Mesh(saddleGeo, palette.steelDark);
    s.position.set(sx, 0.32, 0);
    s.castShadow = true;
    group.add(s);
  });

  const centerY = 0.85;
  // Horizontal translucent shell
  const shell = new THREE.Mesh(
    new THREE.CylinderGeometry(0.38, 0.38, 1.25, 24),
    palette.glassShell
  );
  shell.rotation.z = Math.PI / 2;
  shell.position.y = centerY;
  shell.renderOrder = 2;
  group.add(shell);

  // End bonnets
  const capGeo = new THREE.CylinderGeometry(0.41, 0.41, 0.18, 24);
  [-0.68, 0.68].forEach((cx) => {
    const c = new THREE.Mesh(capGeo, palette.steelBody);
    c.rotation.z = Math.PI / 2;
    c.position.set(cx, centerY, 0);
    c.castShadow = true;
    group.add(c);
  });

  // Internal U-tube bundle
  const tubeMat = new THREE.MeshStandardMaterial({
    color: tubeColor,
    emissive: tubeColor,
    emissiveIntensity: 0.4,
    metalness: 0.72,
    roughness: 0.25,
  });
  [-0.14, 0, 0.14].forEach((dz) => {
    const tCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.56, centerY + 0.12, dz),
      new THREE.Vector3(0.46, centerY + 0.12, dz),
      new THREE.Vector3(0.55, centerY, dz),
      new THREE.Vector3(0.46, centerY - 0.12, dz),
      new THREE.Vector3(-0.56, centerY - 0.12, dz),
    ]);
    const tube = new THREE.Mesh(new THREE.TubeGeometry(tCurve, 32, 0.032, 8, false), tubeMat);
    tube.renderOrder = 1;
    group.add(tube);
  });

  const selectionRing = addSelectionHalo(group, 1.08, palette);
  tagClickable(group, equipmentId);

  return {
    group,
    selectionRing,
    update: (_dt, elapsed, live) => {
      tubeMat.emissiveIntensity = live.isRunning
        ? 0.35 + 0.2 * Math.sin(elapsed * 3.1)
        : 0.22;
    },
  };
}

/**
 * 6. Composite Gas-Liquid / 3-Phase Separator Drum
 */
export function createSeparatorUnit(opts: {
  equipmentId: string;
  position: [number, number, number];
  palette: LabMaterialPalette;
  bottomColor: number;
  topColor: number;
}): SceneUnitHandle {
  const { equipmentId, position, palette, bottomColor, topColor } = opts;
  const group = new THREE.Group();
  group.position.set(...position);
  addPlinth(group, 1.45, 1.45, palette);

  const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.56, 0.35, 22), palette.steelDark);
  skirt.position.y = 0.31;
  group.add(skirt);

  const baseY = 0.48;
  const shell = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 1.65, 26), palette.glassShell);
  shell.position.y = baseY + 0.825;
  shell.renderOrder = 2;
  group.add(shell);

  const topCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.5, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2),
    palette.steelBody
  );
  topCap.scale.set(1, 0.5, 1);
  topCap.position.y = baseY + 1.65;
  group.add(topCap);

  // Lower heavy phase + upper light phase
  const lower = new THREE.Mesh(
    new THREE.CylinderGeometry(0.43, 0.43, 0.58, 22),
    new THREE.MeshStandardMaterial({
      color: bottomColor,
      emissive: bottomColor,
      emissiveIntensity: 0.35,
      roughness: 0.25,
    })
  );
  lower.position.y = baseY + 0.32;
  lower.renderOrder = 1;
  group.add(lower);

  const upper = new THREE.Mesh(
    new THREE.CylinderGeometry(0.43, 0.43, 0.36, 22),
    new THREE.MeshStandardMaterial({
      color: topColor,
      emissive: topColor,
      emissiveIntensity: 0.35,
      roughness: 0.2,
    })
  );
  upper.position.y = baseY + 0.8;
  upper.renderOrder = 1;
  group.add(upper);

  const selectionRing = addSelectionHalo(group, 0.95, palette);
  tagClickable(group, equipmentId);

  return {
    group,
    selectionRing,
    update: (_dt, elapsed, live) => {
      if (!live.isRunning) return;
      upper.position.y = baseY + 0.8 + Math.sin(elapsed * 2.5) * 0.015;
    },
  };
}

/**
 * 7. Compact Instrumented Skid / Pump / Pelletizer / Receiver Module
 */
export function createSkidUnit(opts: {
  equipmentId: string;
  position: [number, number, number];
  palette: LabMaterialPalette;
  accentColor: number;
  width?: number;
  height?: number;
  depth?: number;
}): SceneUnitHandle {
  const {
    equipmentId,
    position,
    palette,
    accentColor,
    width = 1.25,
    height = 0.95,
    depth = 1.05,
  } = opts;

  const group = new THREE.Group();
  group.position.set(...position);
  addPlinth(group, width + 0.22, depth + 0.22, palette);

  const body = new THREE.Mesh(
    new THREE.BoxGeometry(width, height, depth),
    palette.steelDark
  );
  body.position.y = 0.14 + height / 2;
  body.castShadow = true;
  group.add(body);

  // Brushed steel top manifold plate
  const topPlate = new THREE.Mesh(
    new THREE.BoxGeometry(width * 0.9, 0.1, depth * 0.88),
    palette.steelBody
  );
  topPlate.position.y = 0.14 + height + 0.05;
  group.add(topPlate);

  // High-contrast glowing status core / viewing cylinder on top
  const coreMat = new THREE.MeshStandardMaterial({
    color: accentColor,
    emissive: accentColor,
    emissiveIntensity: 0.55,
    roughness: 0.25,
    metalness: 0.2,
  });
  const core = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.24, 0.34, 18),
    coreMat
  );
  core.position.y = 0.14 + height + 0.24;
  group.add(core);

  // Side accent bezel
  const bezel = new THREE.Mesh(
    new THREE.BoxGeometry(width * 0.72, height * 0.32, 0.04),
    coreMat
  );
  bezel.position.set(0, 0.14 + height * 0.55, depth / 2 + 0.015);
  group.add(bezel);

  const selectionRing = addSelectionHalo(group, Math.max(width, depth) * 0.78, palette);
  tagClickable(group, equipmentId);

  return {
    group,
    selectionRing,
    update: (_dt, elapsed, live) => {
      coreMat.emissiveIntensity = live.isRunning
        ? 0.45 + 0.25 * Math.sin(elapsed * 3.0 + position[0])
        : 0.25;
    },
  };
}

/**
 * 8. High-Contrast 3D Pipeline with Animated Luminous Fluid Beads (InstancedMesh)
 */
export function createFlowPipe(opts: {
  points: [number, number, number][];
  stream: StreamKind;
  radius?: number;
  particleCount?: number;
  dashed?: boolean;
  speedMultiplier?: number;
}): { group: THREE.Group; update: UnitUpdater } {
  const {
    points,
    stream,
    radius = 0.064,
    particleCount = 8,
    dashed = false,
    speedMultiplier = 1,
  } = opts;

  const group = new THREE.Group();
  const color = STREAM_COLORS[stream];
  const vecPts = points.map((p) => new THREE.Vector3(...p));
  const curve = new THREE.CatmullRomCurve3(vecPts, false, 'catmullrom', 0.12);

  // Translucent tinted outer pipe sleeve so luminous directional beads inside pop sharply
  const pipeGeo = new THREE.TubeGeometry(curve, Math.max(24, points.length * 14), radius, 10, false);
  const pipeMat = new THREE.MeshStandardMaterial({
    color,
    emissive: color,
    emissiveIntensity: dashed ? 0.14 : 0.24,
    metalness: 0.25,
    roughness: 0.22,
    transparent: true,
    opacity: dashed ? 0.35 : 0.48,
  });
  const pipeMesh = new THREE.Mesh(pipeGeo, pipeMat);
  group.add(pipeMesh);

  // Luminous glowing directional flow beads riding along curve
  const beadGeo = new THREE.SphereGeometry(radius * 1.65, 12, 12);
  const brightBead = new THREE.Color(color).lerp(new THREE.Color(0xffffff), 0.28);
  const beadMat = new THREE.MeshBasicMaterial({ color: brightBead });
  const beads = new THREE.InstancedMesh(beadGeo, beadMat, particleCount);
  beads.frustumCulled = false;
  group.add(beads);

  return {
    group,
    update: (_dt, elapsed, live) => {
      const activeSpeed = live.isRunning ? 0.34 * speedMultiplier : 0;
      for (let i = 0; i < particleCount; i++) {
        const u = ((i / particleCount) + elapsed * activeSpeed) % 1;
        curve.getPointAt(u, _vec3);
        curve.getTangentAt(u, _tan);
        _quat.setFromUnitVectors(_up, _tan);
        _scale.set(0.92, 1.55, 0.92);
        _mat4.compose(_vec3, _quat, _scale);
        beads.setMatrixAt(i, _mat4);
      }
      beads.instanceMatrix.needsUpdate = true;
    },
  };
}

/**
 * 9. Exp 7 Specialized 3D Droplet Polymerization Chamber
 *    Shows 3D unreacted VCM spheres transforming into coiled PVC polymer chains [–CH2–CHCl–]n
 */
export function createPvcDropletStage(opts: {
  position: [number, number, number];
  palette: LabMaterialPalette;
}): SceneUnitHandle {
  const { position, palette } = opts;
  const group = new THREE.Group();
  group.position.set(...position);
  addPlinth(group, 3.2, 3.2, palette);

  const centerY = 1.65;
  const sphereR = 1.38;

  // Transparent Aqueous Suspension Droplet Chamber
  const chamber = new THREE.Mesh(
    new THREE.SphereGeometry(sphereR, 32, 24),
    palette.glassShell
  );
  chamber.position.y = centerY;
  chamber.renderOrder = 3;
  group.add(chamber);

  // Equatorial measurement ring
  const eqRing = new THREE.Mesh(
    new THREE.TorusGeometry(sphereR + 0.04, 0.03, 12, 48),
    palette.steelFlange
  );
  eqRing.rotation.x = Math.PI / 2;
  eqRing.position.y = centerY;
  group.add(eqRing);

  // 18 floating 3D monomer / polymer clusters
  interface Cluster {
    basePos: THREE.Vector3;
    vel: THREE.Vector3;
    monomerMesh: THREE.Mesh;
    polymerGroup: THREE.Group;
  }
  const clusters: Cluster[] = [];
  const monoGeo = new THREE.SphereGeometry(0.095, 12, 12);
  const monoMat = new THREE.MeshStandardMaterial({
    color: 0xf1f5f9,
    emissive: 0x94a3b8,
    emissiveIntensity: 0.4,
    roughness: 0.28,
  });
  const backboneMat = new THREE.MeshStandardMaterial({
    color: 0x00c2ff,
    emissive: 0x0284c7,
    emissiveIntensity: 0.55,
    roughness: 0.2,
  });
  const clMat = new THREE.MeshStandardMaterial({
    color: 0x00f5d4,
    emissive: 0x0d9488,
    emissiveIntensity: 0.65,
    roughness: 0.18,
  });

  // Shared coiled polymer curve geometry
  const coilPts: THREE.Vector3[] = [];
  for (let s = 0; s < 7; s++) {
    coilPts.push(
      new THREE.Vector3((s - 3) * 0.08, Math.sin(s * 1.4) * 0.07, Math.cos(s * 1.4) * 0.07)
    );
  }
  const polyGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(coilPts), 24, 0.028, 8, false);
  const clGeo = new THREE.SphereGeometry(0.042, 10, 10);

  for (let i = 0; i < 18; i++) {
    const phi = Math.acos(1 - (2 * (i + 0.5)) / 18);
    const theta = Math.PI * (1 + Math.sqrt(5)) * i;
    const r = 0.45 + (i % 3) * 0.25;
    const basePos = new THREE.Vector3(
      r * Math.sin(phi) * Math.cos(theta),
      centerY + r * Math.cos(phi),
      r * Math.sin(phi) * Math.sin(theta)
    );

    const monomerMesh = new THREE.Mesh(monoGeo, monoMat);
    monomerMesh.position.copy(basePos);
    group.add(monomerMesh);

    const polymerGroup = new THREE.Group();
    polymerGroup.position.copy(basePos);
    polymerGroup.rotation.set(i * 0.5, i * 0.9, 0);
    const chain = new THREE.Mesh(polyGeo, backboneMat);
    polymerGroup.add(chain);
    [0.06, -0.06].forEach((ox, k) => {
      const cl = new THREE.Mesh(clGeo, clMat);
      cl.position.set(ox * 2.2, (k === 0 ? 1 : -1) * 0.09, 0.04);
      polymerGroup.add(cl);
    });
    group.add(polymerGroup);

    clusters.push({
      basePos,
      vel: new THREE.Vector3(
        Math.sin(i * 1.3) * 0.45,
        Math.cos(i * 1.9) * 0.35,
        Math.sin(i * 2.7) * 0.45
      ),
      monomerMesh,
      polymerGroup,
    });
  }

  const selectionRing = addSelectionHalo(group, 1.75, palette);
  tagClickable(group, 'poly-reactor');

  return {
    group,
    selectionRing,
    update: (_dt, elapsed, live) => {
      const convRatio = THREE.MathUtils.clamp(Number(live.streams.convPct ?? 80) / 100, 0, 1);
      const polyCount = Math.round(convRatio * clusters.length);

      clusters.forEach((c, idx) => {
        const isPoly = idx < polyCount;
        c.monomerMesh.visible = !isPoly;
        c.polymerGroup.visible = isPoly;

        const t = live.isRunning ? elapsed : 0;
        const ox = Math.sin(t * 1.3 + idx) * 0.14;
        const oy = Math.cos(t * 1.1 + idx * 1.4) * 0.12;
        const oz = Math.sin(t * 0.9 + idx * 0.8) * 0.14;

        c.monomerMesh.position.set(c.basePos.x + ox, c.basePos.y + oy, c.basePos.z + oz);
        c.polymerGroup.position.copy(c.monomerMesh.position);
        if (live.isRunning) {
          c.polymerGroup.rotation.y += 0.012;
          c.polymerGroup.rotation.x += 0.006;
        }
      });
    },
  };
}

/**
 * 10. Exp 8 Specialized 3D Polyolefin Molecular Architecture Display (LDPE vs HDPE vs PP)
 */
export function createPolyolefinChainStage(opts: {
  position: [number, number, number];
  palette: LabMaterialPalette;
}): SceneUnitHandle {
  const { position, palette } = opts;
  const group = new THREE.Group();
  group.position.set(...position);
  addPlinth(group, 3.6, 2.8, palette);

  const stageY = 1.45;
  // Frame enclosure
  const boxGeo = new THREE.BoxGeometry(3.2, 2.2, 2.2);
  const frame = new THREE.LineSegments(
    new THREE.EdgesGeometry(boxGeo),
    new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.72 })
  );
  frame.position.y = stageY;
  group.add(frame);

  // Build 3 switchable molecular sub-groups (LDPE, HDPE, PP)
  const ldpeGrp = new THREE.Group();
  const hdpeGrp = new THREE.Group();
  const ppGrp = new THREE.Group();
  group.add(ldpeGrp, hdpeGrp, ppGrp);

  const tealMat = new THREE.MeshStandardMaterial({ color: 0x00f5d4, emissive: 0x0d9488, emissiveIntensity: 0.55, roughness: 0.22 });
  const amberMat = new THREE.MeshStandardMaterial({ color: 0xffb703, emissive: 0xd97706, emissiveIntensity: 0.52, roughness: 0.24 });
  const indigoMat = new THREE.MeshStandardMaterial({ color: 0xa78bfa, emissive: 0x6d28d9, emissiveIntensity: 0.55, roughness: 0.22 });
  const methylMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.65, roughness: 0.18 });

  // LDPE: Branched chaotic backbones
  const makeChain = (pts: [number, number, number][], mat: THREE.Material, rad = 0.055) => {
    const c = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
    return new THREE.Mesh(new THREE.TubeGeometry(c, 32, rad, 10, false), mat);
  };
  ldpeGrp.add(
    makeChain([[-1.3, stageY + 0.4, 0.2], [-0.4, stageY + 0.55, -0.1], [0.5, stageY + 0.35, 0.15], [1.3, stageY + 0.5, -0.1]], amberMat),
    makeChain([[-0.4, stageY + 0.55, -0.1], [-0.15, stageY + 0.95, 0.35], [0.2, stageY + 1.05, 0.5]], tealMat, 0.042),
    makeChain([[0.45, stageY + 0.36, 0.14], [0.85, stageY - 0.15, 0.45], [1.2, stageY - 0.2, 0.2]], tealMat, 0.042),
    makeChain([[-1.3, stageY - 0.35, -0.2], [-0.3, stageY - 0.5, 0.15], [0.7, stageY - 0.3, -0.25], [1.3, stageY - 0.45, 0.1]], tealMat),
    makeChain([[-0.5, stageY - 0.46, 0.1], [-0.8, stageY - 0.9, -0.35]], amberMat, 0.042)
  );

  // HDPE: 5 tightly packed parallel linear lamellar chains
  [-0.56, -0.28, 0, 0.28, 0.56].forEach((dy, idx) => {
    const z = (idx % 2 === 0 ? 1 : -1) * 0.24;
    hdpeGrp.add(
      makeChain(
        [[-1.35, stageY + dy, z], [-0.45, stageY + dy, z], [0.45, stageY + dy, z], [1.35, stageY + dy, z]],
        idx % 2 === 0 ? tealMat : indigoMat,
        0.058
      )
    );
  });

  // PP: Isotactic chains with aligned -CH3 pendant spheres
  [-0.35, 0.35].forEach((dy, rowIdx) => {
    const mat = rowIdx === 0 ? tealMat : indigoMat;
    ppGrp.add(makeChain([[-1.3, stageY + dy, 0], [0, stageY + dy, 0], [1.3, stageY + dy, 0]], mat, 0.058));
    for (let k = -3; k <= 3; k++) {
      const x = k * 0.36;
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.22, 8), palette.steelBody);
      stem.position.set(x, stageY + dy + 0.13, 0);
      ppGrp.add(stem);
      const ch3 = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 12), methylMat);
      ch3.position.set(x, stageY + dy + 0.25, 0);
      ppGrp.add(ch3);
    }
  });

  const selectionRing = addSelectionHalo(group, 1.85, palette);
  tagClickable(group, 'pelletizer');

  return {
    group,
    selectionRing,
    update: (_dt, elapsed, live) => {
      const pType = String(live.params.polymerType || 'LDPE');
      ldpeGrp.visible = pType === 'LDPE';
      hdpeGrp.visible = pType === 'HDPE';
      ppGrp.visible = pType === 'PP';

      if (live.isRunning) {
        const sway = Math.sin(elapsed * 1.4) * 0.06;
        ldpeGrp.rotation.y = sway;
        hdpeGrp.rotation.y = sway * 0.5;
        ppGrp.rotation.y = sway * 0.7;
      }
    },
  };
}

/**
 * 11. Exp 9 Specialized Nylon 6,10 Interfacial Beaker + Continuous Filament + Rotating Winding Spool
 */
export function createNylonInterfacialStage(opts: {
  palette: LabMaterialPalette;
}): {
  units: Record<string, SceneUnitHandle>;
  root: THREE.Group;
  update: UnitUpdater;
} {
  const { palette } = opts;
  const root = new THREE.Group();
  const units: Record<string, SceneUnitHandle> = {};

  // Left: Aqueous HMDA Flask & Organic Sebacoyl Flask
  const aqTank = createTankUnit({
    equipmentId: 'aq-cont',
    position: [-5.2, 0, -1.2],
    palette,
    liquidColor: STREAM_COLORS.cooling,
    radius: 0.56,
    height: 1.3,
    getLevel: () => 0.78,
  });
  const orgTank = createTankUnit({
    equipmentId: 'org-cont',
    position: [-5.2, 0, 1.4],
    palette,
    liquidColor: STREAM_COLORS.hydrocarbon,
    radius: 0.56,
    height: 1.3,
    getLevel: () => 0.74,
  });
  units['aq-cont'] = aqTank;
  units['org-cont'] = orgTank;
  root.add(aqTank.group, orgTank.group);

  // Dispenser Manifold
  const dispSkid = createSkidUnit({
    equipmentId: 'disp-sys',
    position: [-2.8, 0, 0],
    palette,
    accentColor: STREAM_COLORS.olefin,
    width: 1.1,
    height: 0.85,
  });
  units['disp-sys'] = dispSkid;
  root.add(dispSkid.group);

  // Center: Transparent Interfacial Beaker
  const beakerGrp = new THREE.Group();
  beakerGrp.position.set(0, 0, 0);
  addPlinth(beakerGrp, 2.5, 2.5, palette);
  const beakerRing = addSelectionHalo(beakerGrp, 1.35, palette);

  const beakerGlass = new THREE.Mesh(
    new THREE.CylinderGeometry(0.98, 0.94, 2.15, 32, 1, true),
    palette.glassShell
  );
  beakerGlass.position.y = 0.14 + 1.075;
  beakerGlass.renderOrder = 3;
  beakerGrp.add(beakerGlass);

  // Lip ring
  const lip = new THREE.Mesh(
    new THREE.TorusGeometry(0.99, 0.035, 10, 36),
    palette.steelBody
  );
  lip.rotation.x = Math.PI / 2;
  lip.position.y = 0.14 + 2.15;
  beakerGrp.add(lip);

  // Bottom Aqueous HMDA Layer (vivid cerulean-blue)
  const aqLayer = new THREE.Mesh(
    new THREE.CylinderGeometry(0.89, 0.86, 0.88, 28),
    new THREE.MeshStandardMaterial({
      color: 0x0284c7,
      emissive: 0x0369a1,
      emissiveIntensity: 0.35,
      roughness: 0.16,
      transparent: true,
      opacity: 0.88,
    })
  );
  aqLayer.position.y = 0.16 + 0.44;
  aqLayer.renderOrder = 1;
  beakerGrp.add(aqLayer);

  // Top Organic Sebacoyl Chloride Layer (bright warm amber-gold)
  const orgLayer = new THREE.Mesh(
    new THREE.CylinderGeometry(0.89, 0.89, 0.68, 28),
    new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: 0xd97706,
      emissiveIntensity: 0.34,
      roughness: 0.16,
      transparent: true,
      opacity: 0.78,
    })
  );
  orgLayer.position.y = 0.16 + 0.88 + 0.34;
  orgLayer.renderOrder = 1;
  beakerGrp.add(orgLayer);

  // Rippling Interfacial Nylon Film Disc
  const filmY = 0.16 + 0.88;
  const filmMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.88, 0.88, 0.05, 28),
    new THREE.MeshStandardMaterial({
      color: 0x00f5d4,
      emissive: 0x14b8a6,
      emissiveIntensity: 0.85,
      roughness: 0.2,
    })
  );
  filmMesh.position.y = filmY;
  filmMesh.renderOrder = 2;
  beakerGrp.add(filmMesh);

  // Meniscus Hook Cone rising from interface
  const hookGrp = new THREE.Group();
  const hook = new THREE.Mesh(
    new THREE.ConeGeometry(0.15, 0.3, 16),
    new THREE.MeshStandardMaterial({ color: 0x00f5d4, emissive: 0x14b8a6, emissiveIntensity: 0.75 })
  );
  hook.position.set(0, filmY + 0.15, 0);
  hookGrp.add(hook);
  const hookRing = addSelectionHalo(hookGrp, 0.55, palette);
  hookRing.position.y = filmY + 0.02;
  tagClickable(hookGrp, 'pull-tool');
  root.add(hookGrp);

  tagClickable(beakerGrp, 'rxn-beaker');
  units['rxn-beaker'] = { group: beakerGrp, selectionRing: beakerRing };
  units['pull-tool'] = { group: hookGrp, selectionRing: hookRing };
  root.add(beakerGrp);

  // Continuous Nylon 6,10 Filament curving from meniscus up onto the winding spool
  const filamentCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, filmY + 0.2, 0),
    new THREE.Vector3(0.15, 2.55, 0),
    new THREE.Vector3(1.5, 3.15, 0),
    new THREE.Vector3(3.3, 2.95, 0),
  ]);
  const filamentMat = new THREE.MeshStandardMaterial({
    color: 0xf0fdfa,
    emissive: 0x2dd4bf,
    emissiveIntensity: 0.82,
    roughness: 0.2,
  });
  const filamentMesh = new THREE.Mesh(
    new THREE.TubeGeometry(filamentCurve, 48, 0.058, 10, false),
    filamentMat
  );
  root.add(filamentMesh);

  // High-contrast golden-amber bead markers along filament to visualize continuous drawing
  const fibBeadCount = 10;
  const fibBeads = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.085, 10, 10),
    new THREE.MeshBasicMaterial({ color: 0xffb703 }),
    fibBeadCount
  );
  fibBeads.frustumCulled = false;
  root.add(fibBeads);

  // Right: Motorized Fibre Winding Spool Stand
  const winderGrp = new THREE.Group();
  winderGrp.position.set(3.4, 0, 0);
  addPlinth(winderGrp, 1.8, 1.5, palette);
  const winderRing = addSelectionHalo(winderGrp, 1.05, palette);

  const standPost = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 2.85, 16), palette.steelDark);
  standPost.position.set(0, 0.14 + 1.425, -0.45);
  winderGrp.add(standPost);

  const spoolRotor = new THREE.Group();
  spoolRotor.position.set(0, 2.85, 0);
  const coreDrum = new THREE.Mesh(
    new THREE.CylinderGeometry(0.46, 0.46, 0.72, 24),
    new THREE.MeshStandardMaterial({ color: 0x0d9488, emissive: 0x0f766e, emissiveIntensity: 0.35, roughness: 0.32 })
  );
  coreDrum.rotation.x = Math.PI / 2;
  spoolRotor.add(coreDrum);

  [-0.38, 0.38].forEach((fz) => {
    const flangeDisc = new THREE.Mesh(
      new THREE.CylinderGeometry(0.72, 0.72, 0.06, 28),
      palette.steelBody
    );
    flangeDisc.rotation.x = Math.PI / 2;
    flangeDisc.position.z = fz;
    spoolRotor.add(flangeDisc);

    // High-contrast spoke bar so rotation is unmistakably clear!
    const spoke = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.08, 0.08), palette.steelDark);
    spoke.position.z = fz + (fz > 0 ? 0.03 : -0.03);
    spoolRotor.add(spoke);
  });
  winderGrp.add(spoolRotor);

  tagClickable(winderGrp, 'winder');
  units['winder'] = { group: winderGrp, selectionRing: winderRing };
  root.add(winderGrp);

  // Far Right: Digital Timer Console Skid
  const timerSkid = createSkidUnit({
    equipmentId: 'timer',
    position: [5.7, 0, 0],
    palette,
    accentColor: STREAM_COLORS.hydrogen,
    width: 1.3,
    height: 1.15,
  });
  units['timer'] = timerSkid;
  root.add(timerSkid.group);

  // Feed pipelines
  const p1 = createFlowPipe({
    points: [
      [-4.6, 0.95, -1.2],
      [-3.4, 0.95, -0.35],
      [-2.8, 0.65, -0.25],
    ],
    stream: 'cooling',
    particleCount: 5,
  });
  const p2 = createFlowPipe({
    points: [
      [-4.6, 0.95, 1.4],
      [-3.4, 0.95, 0.35],
      [-2.8, 0.65, 0.25],
    ],
    stream: 'hydrocarbon',
    particleCount: 5,
  });
  const p3 = createFlowPipe({
    points: [
      [-2.2, 0.7, 0],
      [-0.9, 1.55, 0],
    ],
    stream: 'olefin',
    particleCount: 5,
  });
  root.add(p1.group, p2.group, p3.group);

  let phaseAcc = 0;
  const update: UnitUpdater = (dt, elapsed, live) => {
    aqTank.update?.(dt, elapsed, live);
    orgTank.update?.(dt, elapsed, live);
    dispSkid.update?.(dt, elapsed, live);
    timerSkid.update?.(dt, elapsed, live);
    p1.update(dt, elapsed, live);
    p2.update(dt, elapsed, live);
    p3.update(dt, elapsed, live);

    const pulling = live.nylonDrawing ?? live.isRunning;
    const drawSpeed = Number(live.streams.extractionSpeed ?? 4);
    if (pulling) {
      spoolRotor.rotation.z -= dt * drawSpeed * 0.85;
      phaseAcc += dt * (0.28 + drawSpeed * 0.06);
      filmMesh.scale.y = 1 + Math.sin(elapsed * 4) * 0.16;
    }

    for (let i = 0; i < fibBeadCount; i++) {
      const u = ((i / fibBeadCount) + phaseAcc) % 1;
      filamentCurve.getPointAt(u, _vec3);
      _scale.setScalar(1);
      _mat4.compose(_vec3, _quat, _scale);
      fibBeads.setMatrixAt(i, _mat4);
    }
    fibBeads.instanceMatrix.needsUpdate = true;
  };

  return { units, root, update };
}

/**
 * 12. Exp 10 Specialized Capillary Viscometer + Constant-Temperature Bath 3D Apparatus
 */
export function createViscometerStage(opts: {
  palette: LabMaterialPalette;
}): {
  units: Record<string, SceneUnitHandle>;
  root: THREE.Group;
  update: UnitUpdater;
} {
  const { palette } = opts;
  const root = new THREE.Group();
  const units: Record<string, SceneUnitHandle> = {};

  // Left: Lubricant Sample Container
  const sampleTank = createTankUnit({
    equipmentId: 'sample-cont',
    position: [-5.2, 0, 0],
    palette,
    liquidColor: STREAM_COLORS.hydrocarbon,
    radius: 0.62,
    height: 1.45,
    getLevel: () => 0.72,
  });
  units['sample-cont'] = sampleTank;
  root.add(sampleTank.group);

  // Center: Constant-Temperature Glass Bath + Cannon-Fenske U-Tube Viscometer
  const bathGrp = new THREE.Group();
  bathGrp.position.set(-0.5, 0, 0);
  addPlinth(bathGrp, 4.2, 2.7, palette);
  const bathRing = addSelectionHalo(bathGrp, 2.25, palette);

  const bathGlass = new THREE.Mesh(
    new THREE.BoxGeometry(3.75, 2.85, 2.2),
    palette.glassShell
  );
  bathGlass.position.y = 0.14 + 1.425;
  bathGlass.renderOrder = 3;
  bathGrp.add(bathGlass);

  // Translucent sky-azure bath water volume
  const bathWaterMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0284c7,
    emissiveIntensity: 0.22,
    roughness: 0.15,
    transparent: true,
    opacity: 0.24,
    depthWrite: false,
  });
  const bathWater = new THREE.Mesh(
    new THREE.BoxGeometry(3.55, 2.52, 2.0),
    bathWaterMat
  );
  bathWater.position.y = 0.16 + 1.26;
  bathWater.renderOrder = 1;
  bathGrp.add(bathWater);

  // Immersion Heater Coil inside bath
  const heaterRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.15, 0.055, 10, 32),
    palette.copperCoil
  );
  heaterRing.rotation.x = Math.PI / 2;
  heaterRing.position.y = 0.34;
  bathGrp.add(heaterRing);

  tagClickable(bathGrp, 'temp-bath');
  units['temp-bath'] = { group: bathGrp, selectionRing: bathRing };
  root.add(bathGrp);

  // Cannon-Fenske Glass U-Tube Viscometer inside the bath
  const viscGrp = new THREE.Group();
  viscGrp.position.set(-0.5, 0, 0);
  const viscRing = addSelectionHalo(viscGrp, 1.35, palette);

  const uCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.78, 3.35, 0),
    new THREE.Vector3(-0.78, 0.78, 0),
    new THREE.Vector3(-0.4, 0.48, 0),
    new THREE.Vector3(0.4, 0.48, 0),
    new THREE.Vector3(0.78, 0.78, 0),
    new THREE.Vector3(0.78, 3.15, 0),
  ]);
  const glassTube = new THREE.Mesh(
    new THREE.TubeGeometry(uCurve, 64, 0.135, 16, false),
    palette.glassShell
  );
  glassTube.renderOrder = 2;
  viscGrp.add(glassTube);

  // Measuring bulb on left limb
  const bulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.26, 20, 16),
    palette.glassShell
  );
  bulb.scale.set(1, 1.35, 1);
  bulb.position.set(-0.78, 2.1, 0);
  bulb.renderOrder = 2;
  viscGrp.add(bulb);

  // Mark A (upper y=2.68) & Mark B (lower y=1.35) crimson timing rings
  const markMat = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: 0xdc2626,
    emissiveIntensity: 0.75,
  });
  const markAGeo = new THREE.TorusGeometry(0.17, 0.026, 10, 24);
  markAGeo.rotateX(Math.PI / 2);
  const markA = new THREE.Mesh(markAGeo, markMat);
  markA.position.set(-0.78, 2.68, 0);
  const markB = new THREE.Mesh(markAGeo, markMat);
  markB.position.set(-0.78, 1.35, 0);
  viscGrp.add(markA, markB);

  // Animated Amber Lubricant Oil Column in Left Limb + U-Bend + Right Limb
  const oilMat = new THREE.MeshStandardMaterial({
    color: 0xffaa00,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.62,
    roughness: 0.18,
  });
  // Static U-bend + right-limb oil
  const baseOilCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.78, 0.85, 0),
    new THREE.Vector3(-0.4, 0.48, 0),
    new THREE.Vector3(0.4, 0.48, 0),
    new THREE.Vector3(0.78, 0.78, 0),
    new THREE.Vector3(0.78, 1.55, 0),
  ]);
  const baseOil = new THREE.Mesh(
    new THREE.TubeGeometry(baseOilCurve, 40, 0.105, 12, false),
    oilMat
  );
  baseOil.renderOrder = 1;
  viscGrp.add(baseOil);

  // Dynamic draining left oil column (bottom fixed at y=0.82, top meniscus animates from 2.75 down to 1.32)
  const colMaxH = 1.95;
  const colGeo = new THREE.CylinderGeometry(0.105, 0.105, colMaxH, 16);
  colGeo.translate(0, colMaxH / 2, 0);
  const leftOilCol = new THREE.Mesh(colGeo, oilMat);
  leftOilCol.position.set(-0.78, 0.82, 0);
  leftOilCol.renderOrder = 1;
  viscGrp.add(leftOilCol);

  // High-contrast glowing crimson meniscus ring that rides smoothly with oil top
  const meniscusDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(0.135, 0.135, 0.06, 16),
    new THREE.MeshBasicMaterial({ color: 0xff2e63 })
  );
  meniscusDisc.position.set(-0.78, 2.68, 0);
  viscGrp.add(meniscusDisc);

  tagClickable(viscGrp, 'viscometer');
  units['viscometer'] = { group: viscGrp, selectionRing: viscRing };
  root.add(viscGrp);

  // Thermometer & Stopwatch & Density & Drain Units
  const thermoSkid = createSkidUnit({
    equipmentId: 'thermometer',
    position: [2.8, 0, -1.35],
    palette,
    accentColor: STREAM_COLORS.steam,
    width: 1.15,
    height: 1.0,
  });
  const stopwatchSkid = createSkidUnit({
    equipmentId: 'stopwatch',
    position: [2.8, 0, 1.35],
    palette,
    accentColor: STREAM_COLORS.olefin,
    width: 1.15,
    height: 1.0,
  });
  const densitySkid = createSkidUnit({
    equipmentId: 'density-unit',
    position: [5.0, 0, -1.35],
    palette,
    accentColor: STREAM_COLORS.aromatic,
    width: 1.15,
    height: 0.9,
  });
  const drainTank = createTankUnit({
    equipmentId: 'drain-vessel',
    position: [5.0, 0, 1.35],
    palette,
    liquidColor: STREAM_COLORS.fuel,
    radius: 0.56,
    height: 1.25,
    getLevel: (live) => 0.25 + (live.viscometerProgress ?? 0.5) * 0.55,
  });

  units['thermometer'] = thermoSkid;
  units['stopwatch'] = stopwatchSkid;
  units['density-unit'] = densitySkid;
  units['drain-vessel'] = drainTank;
  root.add(thermoSkid.group, stopwatchSkid.group, densitySkid.group, drainTank.group);

  const samplePipe = createFlowPipe({
    points: [
      [-4.5, 1.2, 0],
      [-2.8, 1.2, 0],
      [-1.3, 3.25, 0],
    ],
    stream: 'hydrocarbon',
    particleCount: 5,
  });
  root.add(samplePipe.group);

  const update: UnitUpdater = (dt, elapsed, live) => {
    sampleTank.update?.(dt, elapsed, live);
    thermoSkid.update?.(dt, elapsed, live);
    stopwatchSkid.update?.(dt, elapsed, live);
    densitySkid.update?.(dt, elapsed, live);
    drainTank.update?.(dt, elapsed, live);
    samplePipe.update(dt, elapsed, live);

    const tempNorm = THREE.MathUtils.clamp((Number(live.params.temperature ?? 40) - 20) / 80, 0, 1);
    bathWaterMat.emissive.setHex(tempNorm > 0.55 ? 0xea580c : 0x0369a1);
    bathWaterMat.emissiveIntensity = 0.2 + tempNorm * 0.35;

    const prog = THREE.MathUtils.clamp(live.viscometerProgress ?? 0.5, 0, 1);
    // Meniscus drops smoothly from Mark A (y=2.68) to Mark B (y=1.35)
    const meniscusY = THREE.MathUtils.lerp(2.68, 1.35, prog);
    const colH = Math.max(0.25, meniscusY - 0.82);
    leftOilCol.scale.y = colH / colMaxH;
    meniscusDisc.position.y = meniscusY;
  };

  return { units, root, update };
}
