import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export const STREAM_COLORS = {
  hydrocarbon: 0xffaa00, // Luminous amber-gold
  olefin: 0x00e5c3, // Vivid neon turquoise-teal
  aromatic: 0x8b5cf6, // Bright royal violet
  steam: 0xff476f, // Vivid coral-crimson (thermal / steam)
  cooling: 0x00c2ff, // Electric cerulean-cyan
  hydrogen: 0x22e55a, // Luminous spring-green
  recycle: 0x3b82f6, // Bright cobalt-blue
  fuel: 0x94a3b8, // Crisp brushed silver-slate
} as const;

export type StreamKind = keyof typeof STREAM_COLORS;

export const STREAM_HEX: Record<StreamKind, string> = {
  hydrocarbon: '#d97706',
  olefin: '#0d9488',
  aromatic: '#7c3aed',
  steam: '#e11d48',
  cooling: '#0284c7',
  hydrogen: '#16a34a',
  recycle: '#2563eb',
  fuel: '#64748b',
};

export interface LabMaterialPalette {
  steelBody: THREE.MeshStandardMaterial;
  steelDark: THREE.MeshStandardMaterial;
  steelFlange: THREE.MeshStandardMaterial;
  plinth: THREE.MeshStandardMaterial;
  glassShell: THREE.MeshPhysicalMaterial;
  catalystCore: THREE.MeshStandardMaterial;
  copperCoil: THREE.MeshStandardMaterial;
  selectionRing: THREE.MeshBasicMaterial;
  dispose: () => void;
}

export interface StudioContext {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  renderer: THREE.WebGLRenderer;
  controls: OrbitControls;
  isSoftwareGl: boolean;
  palette: LabMaterialPalette;
  dispose: () => void;
}

export function detectSoftwareGl(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export function createLabPalette(isSoftwareGl: boolean): LabMaterialPalette {
  const steelBody = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    metalness: 0.55,
    roughness: 0.22,
  });

  const steelDark = new THREE.MeshStandardMaterial({
    color: 0x0f2547,
    metalness: 0.45,
    roughness: 0.38,
  });

  const steelFlange = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    metalness: 0.78,
    roughness: 0.18,
  });

  const plinth = new THREE.MeshStandardMaterial({
    color: 0x0c1e3a,
    metalness: 0.25,
    roughness: 0.55,
  });

  const glassShell = new THREE.MeshPhysicalMaterial({
    color: 0xdbeafe,
    metalness: 0.02,
    roughness: 0.05,
    transmission: isSoftwareGl ? 0 : 0.82,
    transparent: true,
    opacity: isSoftwareGl ? 0.24 : 0.92,
    ior: 1.48,
    thickness: 0.3,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
    depthWrite: false,
  });

  const catalystCore = new THREE.MeshStandardMaterial({
    color: 0x00e5c3,
    emissive: 0x0d9488,
    emissiveIntensity: 0.55,
    metalness: 0.2,
    roughness: 0.42,
  });

  const copperCoil = new THREE.MeshStandardMaterial({
    color: 0xff7b2e,
    emissive: 0xea580c,
    emissiveIntensity: 0.5,
    metalness: 0.6,
    roughness: 0.22,
  });

  const selectionRing = new THREE.MeshBasicMaterial({
    color: 0x2dd4bf,
    transparent: true,
    opacity: 0.98,
    side: THREE.DoubleSide,
  });

  return {
    steelBody,
    steelDark,
    steelFlange,
    plinth,
    glassShell,
    catalystCore,
    copperCoil,
    selectionRing,
    dispose: () => {
      steelBody.dispose();
      steelDark.dispose();
      steelFlange.dispose();
      plinth.dispose();
      glassShell.dispose();
      catalystCore.dispose();
      copperCoil.dispose();
      selectionRing.dispose();
    },
  };
}

function createLabBackdropTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 16;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, '#1a365d'); // Clean rich sapphire-cobalt zenith
  grad.addColorStop(0.52, '#2a4d7e'); // Bright architectural steel-blue studio
  grad.addColorStop(1, '#385f94'); // Luminous cool horizon for high contrast
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 16, 512);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createLabFloorTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#1e3557';
  ctx.fillRect(0, 0, size, size);

  // Crisp architectural laboratory floor tiles
  ctx.strokeStyle = 'rgba(147, 197, 253, 0.22)';
  ctx.lineWidth = 1;
  const subStep = size / 8;
  for (let i = 0; i <= 8; i++) {
    const p = i * subStep;
    ctx.beginPath();
    ctx.moveTo(p, 0);
    ctx.lineTo(p, size);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, p);
    ctx.lineTo(size, p);
    ctx.stroke();
  }

  // Luminous teal major lab floor grid lines
  ctx.strokeStyle = 'rgba(45, 212, 191, 0.44)';
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, size - 2, size - 2);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(14, 14);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createLabStudioScene(mountEl: HTMLElement): StudioContext {
  const isSoftwareGl = detectSoftwareGl();

  const width = Math.max(mountEl.clientWidth, 320);
  const height = Math.max(mountEl.clientHeight, 240);

  const renderer = new THREE.WebGLRenderer({
    antialias: !isSoftwareGl,
    powerPreference: 'high-performance',
    preserveDrawingBuffer: false,
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.2;
  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(width, height);
  renderer.shadowMap.enabled = !isSoftwareGl;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  mountEl.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const bgTex = createLabBackdropTexture();
  scene.background = bgTex;
  scene.fog = new THREE.FogExp2(0x2a4d7e, 0.013);

  // Studio IBL reflections so brushed steel, flanges, and glass gleam crisply
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  pmrem.dispose();

  const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 120);
  camera.position.set(0, 5.4, 11.8);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(0, 1.35, 0);
  controls.enableDamping = !isSoftwareGl;
  controls.dampingFactor = 0.07;
  controls.minDistance = 3.2;
  controls.maxDistance = 26;
  controls.minPolarAngle = 0.14;
  controls.maxPolarAngle = Math.PI * 0.47;
  controls.autoRotateSpeed = 0.65;
  controls.update();

  // Bright High-Contrast Studio 3-Point Lighting Rig
  const hemi = new THREE.HemisphereLight(0xe0f2fe, 0x1e3a5f, 1.2);
  hemi.position.set(0, 22, 0);
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight(0xfffdf8, 2.45);
  keyLight.position.set(10, 17, 13);
  if (!isSoftwareGl) {
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 2;
    keyLight.shadow.camera.far = 42;
    const d = 13;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
  }
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0x5eead4, 1.15);
  rimLight.position.set(-12, 9, -11);
  scene.add(rimLight);

  const fillLight = new THREE.DirectionalLight(0xbae6fd, 0.9);
  fillLight.position.set(-9, 7, 11);
  scene.add(fillLight);

  // Grounded Architectural Cobalt-Slate Laboratory Floor
  const floorTex = createLabFloorTexture(renderer.capabilities.getMaxAnisotropy());
  const floorGeo = new THREE.PlaneGeometry(72, 72);
  const floorMat = new THREE.MeshStandardMaterial({
    map: floorTex,
    roughness: 0.78,
    metalness: 0.12,
  });
  const floorMesh = new THREE.Mesh(floorGeo, floorMat);
  floorMesh.rotation.x = -Math.PI / 2;
  floorMesh.position.y = -0.02;
  floorMesh.receiveShadow = !isSoftwareGl;
  scene.add(floorMesh);

  // Raised clean laboratory process deck with luminous teal trim
  const padGeo = new THREE.BoxGeometry(17.8, 0.14, 8.6);
  const padMat = new THREE.MeshStandardMaterial({
    color: 0x162b4a,
    metalness: 0.25,
    roughness: 0.48,
  });
  const padMesh = new THREE.Mesh(padGeo, padMat);
  padMesh.position.set(0, -0.07, 0);
  padMesh.receiveShadow = !isSoftwareGl;
  scene.add(padMesh);

  const padEdge = new THREE.LineSegments(
    new THREE.EdgesGeometry(padGeo),
    new THREE.LineBasicMaterial({ color: 0x2dd4bf, transparent: true, opacity: 0.85 })
  );
  padEdge.position.copy(padMesh.position);
  scene.add(padEdge);

  const palette = createLabPalette(isSoftwareGl);

  const dispose = () => {
    controls.dispose();
    palette.dispose();
    bgTex.dispose();
    floorTex.dispose();
    floorGeo.dispose();
    floorMat.dispose();
    padGeo.dispose();
    padMat.dispose();
    padEdge.geometry.dispose();
    (padEdge.material as THREE.Material).dispose();
    envTex.dispose();
    renderer.dispose();
    if (renderer.domElement.parentNode === mountEl) {
      mountEl.removeChild(renderer.domElement);
    }
  };

  return {
    scene,
    camera,
    renderer,
    controls,
    isSoftwareGl,
    palette,
    dispose,
  };
}

export function disposeObjectTree(root: THREE.Object3D, sharedMaterials?: Set<THREE.Material>): void {
  root.traverse((obj) => {
    if ((obj as THREE.Mesh).isMesh || (obj as THREE.Line).isLine || (obj as THREE.Points).isPoints) {
      const renderObj = obj as THREE.Mesh;
      renderObj.geometry?.dispose();
      const mats = Array.isArray(renderObj.material) ? renderObj.material : [renderObj.material];
      mats.forEach((m) => {
        if (!m) return;
        if (sharedMaterials?.has(m)) return;
        const std = m as THREE.MeshStandardMaterial;
        std.map?.dispose();
        std.normalMap?.dispose();
        std.roughnessMap?.dispose();
        std.emissiveMap?.dispose();
        m.dispose();
      });
    }
  });
}

export function scheduleAfterDraw(
  renderer: THREE.WebGLRenderer,
  onDone: () => void,
  setTimerId: (id: number) => void
): void {
  const gl = renderer.getContext() as WebGL2RenderingContext;
  if (!gl || typeof gl.fenceSync !== 'function') {
    setTimerId(window.setTimeout(onDone, 80));
    return;
  }
  const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
  gl.flush();
  const poll = () => {
    const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
    if (state === gl.UNSIGNALED) {
      setTimerId(window.setTimeout(poll, 6));
    } else {
      if (sync) gl.deleteSync(sync);
      setTimerId(window.setTimeout(onDone, 80));
    }
  };
  setTimerId(window.setTimeout(poll, 6));
}
