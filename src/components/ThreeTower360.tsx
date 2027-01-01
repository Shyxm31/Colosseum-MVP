"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import type { LightingMode } from "@/data/colosseum";

interface ThreeTower360Props {
  lighting: LightingMode;
  hoveredFloor: number | null;
  selectedFloor: number | null;
  resetSignal: number;
  onHoverFloor: (floor: number | null) => void;
  onClickFloor: (floor: number) => void;
  onAzimuthChange?: (deg: number) => void;
}

const FLOOR_COUNT = 27;
const PODIUM_H = 3.2;
const GARDEN_H = 1.45;
const TYPICAL_H = 1.02;
const REFUGE_FLOORS = new Set([3, 8, 13, 18, 23]);
const FIRE_TANK_FLOORS = new Set([16, 17]);

function floorBottomY(f: number) {
  if (f <= 1) return PODIUM_H;
  return PODIUM_H + GARDEN_H + (f - 2) * TYPICAL_H;
}
function floorHeight(f: number) {
  return f === 1 ? GARDEN_H : TYPICAL_H;
}

/** Tactile carved limestone ashlar PBR bump + diffuse map */
function createLimestoneMaps() {
  const size = 256;
  const diffCanvas = document.createElement("canvas");
  diffCanvas.width = size;
  diffCanvas.height = size;
  const dCtx = diffCanvas.getContext("2d")!;

  const bumpCanvas = document.createElement("canvas");
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext("2d")!;

  dCtx.fillStyle = "#d5c5ab";
  dCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = "#909090";
  bCtx.fillRect(0, 0, size, size);

  const rows = 8;
  const rh = size / rows;
  for (let r = 0; r < rows; r++) {
    const offset = r % 2 === 0 ? 0 : 32;
    for (let c = -1; c < 5; c++) {
      const shade = 198 + Math.round(Math.sin(r * 7.3 + c * 13.1) * 10);
      dCtx.fillStyle = `rgb(${shade}, ${shade - 15}, ${shade - 38})`;
      dCtx.fillRect(c * 64 + offset + 1, r * rh + 1, 62, rh - 2);
      bCtx.fillStyle = `rgb(${155 + Math.round(Math.sin(r * 3 + c * 5) * 18)},${155 + Math.round(Math.sin(r * 3 + c * 5) * 18)},${155 + Math.round(Math.sin(r * 3 + c * 5) * 18)})`;
      bCtx.fillRect(c * 64 + offset + 1, r * rh + 1, 62, rh - 2);
    }
  }
  const map = new THREE.CanvasTexture(diffCanvas);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  return { map, bumpMap };
}

/** High-detail residential facade texture with mullions, curtains & warm interior depth */
function createFacadeTexture(seedOffset = 0) {
  const w = 512;
  const h = 128;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;

  // Limestone surround
  ctx.fillStyle = "#cfc0a5";
  ctx.fillRect(0, 0, w, h);

  // Subtle carved shadow molding
  ctx.fillStyle = "#e3d6c0";
  ctx.fillRect(0, 0, w, 10);
  ctx.fillStyle = "rgba(50,38,24,0.28)";
  ctx.fillRect(0, 10, w, 4);
  ctx.fillStyle = "#e1d4bc";
  ctx.fillRect(0, h - 10, w, 10);

  const cols = 8;
  const cw = w / cols;
  for (let i = 0; i < cols; i++) {
    const x = i * cw + 9;
    const ww = cw - 18;
    // Recessed dark-bronze UPVC frame
    ctx.fillStyle = "#2b231c";
    ctx.fillRect(x - 2, 19, ww + 4, h - 36);

    const rand = Math.abs(Math.sin((i + 1) * 14.13 + seedOffset * 71.9));
    const lit = rand > 0.38;
    const grad = ctx.createLinearGradient(x, 21, x, h - 19);
    if (lit) {
      grad.addColorStop(0, "#4f463c");
      grad.addColorStop(0.35, "#f0c884");
      grad.addColorStop(0.75, "#c99550");
      grad.addColorStop(1, "#7d5830");
    } else {
      grad.addColorStop(0, "#46586b");
      grad.addColorStop(0.55, "#2b3744");
      grad.addColorStop(1, "#1e242c");
    }
    ctx.fillStyle = grad;
    ctx.fillRect(x, 21, ww, h - 40);

    // Subtle sheer curtain edge
    ctx.fillStyle = lit ? "rgba(255,244,225,0.24)" : "rgba(180,200,220,0.12)";
    ctx.fillRect(x, 21, ww * 0.18, h - 40);
    ctx.fillRect(x + ww * 0.82, 21, ww * 0.18, h - 40);

    // Mullion bar
    ctx.fillStyle = "#312820";
    ctx.fillRect(x + ww * 0.5 - 1, 21, 2, h - 40);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createEmissiveTexture(seedOffset = 0) {
  const w = 512;
  const h = 128;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#000000";
  ctx.fillRect(0, 0, w, h);

  const cols = 8;
  const cw = w / cols;
  for (let i = 0; i < cols; i++) {
    const rand = Math.abs(Math.sin((i + 1) * 14.13 + seedOffset * 71.9));
    if (rand > 0.44) {
      const x = i * cw + 11;
      const ww = cw - 22;
      ctx.fillStyle = rand > 0.78 ? "#ffe2b0" : "#cb944c";
      ctx.fillRect(x, 24, ww, h - 46);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Generate a synthetic sunset HDRI-like environment map for realistic glass/metal reflections */
function createSkyEnvMap(renderer: THREE.WebGLRenderer, topHex: string, midHex: string, horHex: string) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  const geo = new THREE.SphereGeometry(20, 24, 16);
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    uniforms: {
      uTop: { value: new THREE.Color(topHex) },
      uMid: { value: new THREE.Color(midHex) },
      uHor: { value: new THREE.Color(horHex) },
    },
    vertexShader: `varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: `uniform vec3 uTop,uMid,uHor; varying vec3 vP; void main(){ float h = clamp(vP.y*0.5+0.5,0.0,1.0); vec3 c = mix(uHor,uMid,smoothstep(0.35,0.62,h)); c = mix(c,uTop,smoothstep(0.62,1.0,h)); gl_FragColor = vec4(c,1.0); }`,
  });
  envScene.add(new THREE.Mesh(geo, mat));
  // Subtle bright sun disc for specular window glint
  const disc = new THREE.Mesh(
    new THREE.SphereGeometry(1.5, 12, 12),
    new THREE.MeshBasicMaterial({ color: "#fff0cc" })
  );
  disc.position.set(-14, 8, 10);
  envScene.add(disc);
  const rt = pmrem.fromScene(envScene, 0.04);
  geo.dispose();
  mat.dispose();
  pmrem.dispose();
  return rt.texture;
}

function buildRotundaCrown(yBase: number, stoneMat: THREE.Material, goldGlowMat: THREE.Material) {
  const g = new THREE.Group();
  g.position.y = yBase;
  const base = new THREE.Mesh(new THREE.CylinderGeometry(5.2, 5.9, 0.55, 32), stoneMat);
  base.position.y = 0.28;
  g.add(base);

  const drum = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.4, 2.55, 24), goldGlowMat);
  drum.position.y = 1.6;
  g.add(drum);

  const colGeo = new THREE.CylinderGeometry(0.18, 0.22, 2.8, 12);
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const col = new THREE.Mesh(colGeo, stoneMat);
    col.position.set(Math.cos(a) * 4.55, 1.78, Math.sin(a) * 4.55);
    g.add(col);
  }

  const ring = new THREE.Mesh(new THREE.TorusGeometry(4.55, 0.36, 14, 40), stoneMat);
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 3.22;
  g.add(ring);

  // Subtle glowing accent ring inside cornice
  const glowRing = new THREE.Mesh(new THREE.TorusGeometry(4.25, 0.09, 8, 40), goldGlowMat);
  glowRing.rotation.x = Math.PI / 2;
  glowRing.position.y = 3.0;
  g.add(glowRing);

  return g;
}

function buildOrganicTree(x: number, z: number, scale: number, trunkMat: THREE.Material, leafMats: THREE.Material[]) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.16 * scale, 0.28 * scale, 2.1 * scale, 7), trunkMat);
  trunk.position.y = 1.05 * scale;
  trunk.castShadow = true;
  g.add(trunk);

  // Multi-cluster layered canopy for softer ArchViz silhouette
  const puffs = [
    [0, 2.8, 0, 1.25],
    [0.65, 2.45, 0.4, 0.92],
    [-0.6, 2.5, -0.35, 0.98],
    [0.15, 3.3, -0.25, 0.85],
  ];
  puffs.forEach(([px, py, pz, r], idx) => {
    const m = new THREE.Mesh(
      new THREE.IcosahedronGeometry(r * scale, 1),
      leafMats[idx % leafMats.length]
    );
    m.position.set(px * scale, py * scale, pz * scale);
    m.scale.set(1.12, 0.82, 1.05);
    m.castShadow = true;
    g.add(m);
  });
  return g;
}

function buildCompanionTower(
  x: number,
  z: number,
  floors: number,
  stoneMat: THREE.Material,
  trimMat: THREE.Material,
  glowMat: THREE.Material
) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  const h = floors * 1.0 + 1.4;
  const fTex = createFacadeTexture(x + z);
  fTex.wrapS = fTex.wrapT = THREE.RepeatWrapping;
  fTex.repeat.set(1, floors);
  const eTex = createEmissiveTexture(x + z);
  eTex.wrapS = eTex.wrapT = THREE.RepeatWrapping;
  eTex.repeat.set(1, floors);

  const bodyMat = new THREE.MeshStandardMaterial({
    map: fTex,
    emissive: new THREE.Color("#ffb866"),
    emissiveMap: eTex,
    emissiveIntensity: 0.4,
    roughness: 0.56,
    metalness: 0.16,
  });

  const pod = new THREE.Mesh(new THREE.BoxGeometry(12.5, 2.6, 10.5), stoneMat);
  pod.position.y = 1.3;
  g.add(pod);

  const shaft = new THREE.Mesh(new THREE.BoxGeometry(10.5, h, 8.6), bodyMat);
  shaft.position.y = 2.6 + h / 2;
  g.add(shaft);

  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const pil = new THREE.Mesh(new THREE.BoxGeometry(1.15, h + 0.6, 1.15), trimMat);
      pil.position.set(sx * 5.2, 2.6 + h / 2, sz * 4.25);
      g.add(pil);
    }
  }

  const crown = buildRotundaCrown(2.6 + h, trimMat, glowMat);
  crown.scale.setScalar(0.84);
  g.add(crown);
  return { group: g, bodyMat };
}

export function ThreeTower360({
  lighting,
  hoveredFloor,
  selectedFloor,
  resetSignal,
  onHoverFloor,
  onClickFloor,
  onAzimuthChange,
}: ThreeTower360Props) {
  const mountRef = useRef<HTMLDivElement>(null);
  const stateRef = useRef({ hoveredFloor, selectedFloor, lighting });
  stateRef.current = { hoveredFloor, selectedFloor, lighting };

  const applyHighlightRef = useRef<(() => void) | null>(null);
  const applyLightingRef = useRef<((mode: LightingMode) => void) | null>(null);
  const flyTargetRef = useRef<{ pos: THREE.Vector3; target: THREE.Vector3 } | null>(null);

  useEffect(() => {
    applyHighlightRef.current?.();
  }, [hoveredFloor, selectedFloor]);

  useEffect(() => {
    applyLightingRef.current?.(lighting);
  }, [lighting]);

  useEffect(() => {
    if (!selectedFloor) return;
    const y = floorBottomY(selectedFloor) + floorHeight(selectedFloor) / 2;
    flyTargetRef.current = {
      pos: new THREE.Vector3(24, y + 6, 30),
      target: new THREE.Vector3(0, y, 0),
    };
  }, [selectedFloor]);

  useEffect(() => {
    if (resetSignal === 0) return;
    flyTargetRef.current = {
      pos: new THREE.Vector3(34, 23, 48),
      target: new THREE.Vector3(0, 15.5, 0),
    };
  }, [resetSignal]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    container.appendChild(renderer.domElement);

    const camera = new THREE.PerspectiveCamera(40, container.clientWidth / container.clientHeight, 0.5, 600);
    camera.position.set(34, 23, 48);

    // Post-processing with subtle cinematic bloom on glowing rotunda crown & windows
    const composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    const bloomPass = new UnrealBloomPass(
      new THREE.Vector2(container.clientWidth, container.clientHeight),
      0.28, // strength
      0.55, // radius
      0.78  // threshold
    );
    composer.addPass(bloomPass);
    composer.addPass(new OutputPass());

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.target.set(0, 15.5, 0);
    controls.minDistance = 16;
    controls.maxDistance = 115;
    controls.minPolarAngle = 0.22;
    controls.maxPolarAngle = Math.PI * 0.485;
    controls.update();

    const stopFly = () => {
      flyTargetRef.current = null;
    };
    controls.addEventListener("start", stopFly);

    // Sky dome shader
    const skyUniforms = {
      uTop: { value: new THREE.Color("#2b3650") },
      uMid: { value: new THREE.Color("#9e7f68") },
      uHorizon: { value: new THREE.Color("#f0be86") },
    };
    const skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: skyUniforms,
      vertexShader: `varying vec3 vW; void main(){ vec4 wp = modelMatrix * vec4(position,1.0); vW = wp.xyz; gl_Position = projectionMatrix * viewMatrix * wp; }`,
      fragmentShader: `
        uniform vec3 uTop,uMid,uHorizon; varying vec3 vW;
        void main(){
          float h = clamp(normalize(vW).y, 0.0, 1.0);
          vec3 col = mix(uHorizon, uMid, smoothstep(0.0, 0.22, h));
          col = mix(col, uTop, smoothstep(0.22, 0.78, h));
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    scene.add(new THREE.Mesh(new THREE.SphereGeometry(280, 32, 20), skyMat));

    // Twinkling starfield (shown in Night mode)
    const starCount = 650;
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const th = Math.random() * Math.PI * 2;
      const ph = Math.random() * Math.PI * 0.45;
      const r = 240;
      starPos[i * 3] = Math.sin(ph) * Math.cos(th) * r;
      starPos[i * 3 + 1] = Math.cos(ph) * r + 15;
      starPos[i * 3 + 2] = Math.sin(ph) * Math.sin(th) * r;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
    const starMat = new THREE.PointsMaterial({ color: "#e8eeff", size: 1.05, transparent: true, opacity: 0 });
    scene.add(new THREE.Points(starGeo, starMat));

    scene.fog = new THREE.FogExp2("#483a36", 0.0038);

    // Lighting rig
    const hemi = new THREE.HemisphereLight("#ffe4bf", "#243025", 0.85);
    scene.add(hemi);
    const sun = new THREE.DirectionalLight("#ffd49b", 2.4);
    sun.position.set(-48, 42, 38);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.left = -45;
    sun.shadow.camera.right = 45;
    sun.shadow.camera.top = 50;
    sun.shadow.camera.bottom = -20;
    sun.shadow.bias = -0.0004;
    scene.add(sun);

    const rim = new THREE.DirectionalLight("#8cb2e8", 0.72);
    rim.position.set(45, 30, -45);
    scene.add(rim);

    // PBR Limestone textures
    const limestone = createLimestoneMaps();
    const stoneMat = new THREE.MeshStandardMaterial({
      map: limestone.map,
      bumpMap: limestone.bumpMap,
      bumpScale: 0.08,
      roughness: 0.74,
      metalness: 0.05,
    });
    const trimMat = new THREE.MeshStandardMaterial({
      color: "#e2d6c0",
      bumpMap: limestone.bumpMap,
      bumpScale: 0.03,
      roughness: 0.62,
      metalness: 0.08,
    });
    const darkFrameMat = new THREE.MeshStandardMaterial({ color: "#2a221c", roughness: 0.42, metalness: 0.55 });
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: "#6b8294",
      roughness: 0.08,
      metalness: 0.15,
      transmission: 0.35,
      transparent: true,
      opacity: 0.82,
      reflectivity: 0.9,
    });
    const railGlassMat = new THREE.MeshStandardMaterial({
      color: "#94b1c4",
      roughness: 0.12,
      metalness: 0.65,
      transparent: true,
      opacity: 0.42,
    });
    const goldGlowMat = new THREE.MeshStandardMaterial({
      color: "#ffe4b5",
      emissive: new THREE.Color("#f0b55b"),
      emissiveIntensity: 1.15,
      roughness: 0.3,
    });
    const lawnMat = new THREE.MeshStandardMaterial({ color: "#2b4228", roughness: 0.95 });
    const deckMat = new THREE.MeshStandardMaterial({ color: "#52493f", roughness: 0.82 });
    const roadMat = new THREE.MeshStandardMaterial({ color: "#222326", roughness: 0.86 });
    const poolMat = new THREE.MeshPhysicalMaterial({
      color: "#2ea4b8",
      emissive: new THREE.Color("#146375"),
      emissiveIntensity: 0.48,
      roughness: 0.06,
      metalness: 0.35,
      clearcoat: 1.0,
    });
    const fireLouverMat = new THREE.MeshStandardMaterial({ color: "#8c6d46", roughness: 0.42, metalness: 0.62 });
    const refugeMat = new THREE.MeshStandardMaterial({ color: "#3d5e45", roughness: 0.85 });

    // Environment reflections per lighting preset
    const envs = {
      day: createSkyEnvMap(renderer, "#3a72b8", "#8bb6e2", "#e5eff7"),
      golden: createSkyEnvMap(renderer, "#2b3650", "#9e7f68", "#f0be86"),
      night: createSkyEnvMap(renderer, "#070b18", "#111a33", "#1f2842"),
    };
    scene.environment = envs.golden;

    // Ground + boulevard + glowing pathway bollards
    const ground = new THREE.Mesh(new THREE.CircleGeometry(210, 64), lawnMat);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    const roadRing = new THREE.Mesh(new THREE.RingGeometry(24, 30, 72), roadMat);
    roadRing.rotation.x = -Math.PI / 2;
    roadRing.position.y = 0.03;
    scene.add(roadRing);

    const bollardGeo = new THREE.CylinderGeometry(0.11, 0.13, 0.9, 8);
    const bulbGeo = new THREE.SphereGeometry(0.16, 8, 8);
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      const bx = Math.cos(a) * 23.2;
      const bz = Math.sin(a) * 23.2;
      const post = new THREE.Mesh(bollardGeo, darkFrameMat);
      post.position.set(bx, 0.45, bz);
      scene.add(post);
      const bulb = new THREE.Mesh(bulbGeo, goldGlowMat);
      bulb.position.set(bx, 0.98, bz);
      scene.add(bulb);
    }

    // Rolling Sahyadri hills ring
    const hillMat = new THREE.MeshStandardMaterial({ color: "#263326", roughness: 0.96 });
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2;
      const dist = 118 + Math.sin(i * 2.1) * 16;
      const r = 24 + (i % 3) * 8;
      const hill = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 12), hillMat);
      hill.scale.set(1.6, 0.52 + (i % 4) * 0.09, 1.3);
      hill.position.set(Math.cos(a) * dist, -2, Math.sin(a) * dist);
      scene.add(hill);
    }

    // Organic multi-cluster canopy trees
    const trunkMat = new THREE.MeshStandardMaterial({ color: "#4a392a", roughness: 0.92 });
    const leafMats = [
      new THREE.MeshStandardMaterial({ color: "#344f2f", roughness: 0.88 }),
      new THREE.MeshStandardMaterial({ color: "#3f5c36", roughness: 0.86 }),
      new THREE.MeshStandardMaterial({ color: "#2b4228", roughness: 0.9 }),
    ];
    for (let i = 0; i < 50; i++) {
      const a = (i / 50) * Math.PI * 2 + (i % 2) * 0.04;
      const dist = 34 + (i % 5) * 6.5;
      scene.add(buildOrganicTree(Math.cos(a) * dist, Math.sin(a) * dist, 0.85 + (i % 4) * 0.22, trunkMat, leafMats));
    }

    // Tower E grand podium + glass arcade + pool deck + rooftop trees
    const podium = new THREE.Group();
    const podCore = new THREE.Mesh(new THREE.BoxGeometry(22, PODIUM_H, 16), stoneMat);
    podCore.position.y = PODIUM_H / 2;
    podCore.castShadow = true;
    podCore.receiveShadow = true;
    podium.add(podCore);

    const arcade = new THREE.Mesh(new THREE.BoxGeometry(22.18, PODIUM_H * 0.65, 16.18), glassMat);
    arcade.position.y = PODIUM_H * 0.42;
    podium.add(arcade);

    const pilGeo = new THREE.BoxGeometry(0.48, PODIUM_H, 0.48);
    for (let i = -9; i <= 9; i += 3) {
      for (const sz of [-8.1, 8.1]) {
        const p = new THREE.Mesh(pilGeo, trimMat);
        p.position.set(i, PODIUM_H / 2, sz);
        podium.add(p);
      }
    }
    const roofDeck = new THREE.Mesh(new THREE.BoxGeometry(22.6, 0.35, 16.6), deckMat);
    roofDeck.position.y = PODIUM_H;
    roofDeck.receiveShadow = true;
    podium.add(roofDeck);

    const pool = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.16, 2.9), poolMat);
    pool.position.set(0, PODIUM_H + 0.19, 6.2);
    podium.add(pool);

    // Subtle podium corner accent planters
    for (const [tx, tz] of [
      [-9.2, 6.0],
      [9.2, 6.0],
      [-9.2, -6.0],
      [9.2, -6.0],
    ]) {
      const bush = buildOrganicTree(tx, tz, 0.48, trunkMat, leafMats);
      bush.position.y = PODIUM_H + 0.1;
      podium.add(bush);
    }
    scene.add(podium);

    // ===== EXACT 27-FLOOR INTERACTIVE TOWER E =====
    const floorMeshes: THREE.Mesh[] = [];
    const floorHighlights: Map<number, THREE.Mesh> = new Map();
    const emissiveMats: THREE.MeshStandardMaterial[] = [];

    const towerE = new THREE.Group();
    const facadeTexCache = [0, 1, 2, 3].map((s) => ({
      map: createFacadeTexture(s),
      emissiveMap: createEmissiveTexture(s),
    }));

    for (let f = 1; f <= FLOOR_COUNT; f++) {
      const fy = floorBottomY(f);
      const fh = floorHeight(f);
      const isGarden = f === 1;
      const isRefuge = REFUGE_FLOORS.has(f);
      const isFire = FIRE_TANK_FLOORS.has(f);

      const fg = new THREE.Group();
      fg.position.y = fy;

      const tex = facadeTexCache[f % facadeTexCache.length];
      const fMat = new THREE.MeshStandardMaterial({
        map: tex.map,
        emissive: new THREE.Color("#ffbe6b"),
        emissiveMap: tex.emissiveMap,
        emissiveIntensity: 0.5,
        roughness: 0.48,
        metalness: 0.22,
      });
      emissiveMats.push(fMat);

      const core = new THREE.Mesh(new THREE.BoxGeometry(3.8, fh, 5.2), stoneMat);
      core.position.set(0, fh / 2, 0);
      core.castShadow = true;
      core.receiveShadow = true;
      fg.add(core);

      const wingSpecs = isGarden
        ? [
            { x: -4.8, z: -0.6, w: 6.2, d: 7.4, lawn: true },
            { x: 4.8, z: -0.6, w: 6.2, d: 7.4, lawn: true },
          ]
        : [
            { x: -4.8, z: -2.0, w: 6.0, d: 4.3, refuge: isRefuge },
            { x: 4.8, z: -2.0, w: 6.0, d: 4.3 },
            { x: -4.2, z: 2.6, w: 5.4, d: 3.8, fire: isFire },
            { x: 4.2, z: 2.6, w: 5.4, d: 3.8 },
          ];

      for (const ws of wingSpecs) {
        if ("fire" in ws && ws.fire) {
          const bay = new THREE.Mesh(new THREE.BoxGeometry(ws.w, fh * 0.94, ws.d), fireLouverMat);
          bay.position.set(ws.x, fh / 2, ws.z);
          fg.add(bay);
        } else if ("refuge" in ws && ws.refuge) {
          const slab = new THREE.Mesh(new THREE.BoxGeometry(ws.w, 0.16, ws.d), refugeMat);
          slab.position.set(ws.x, 0.08, ws.z);
          fg.add(slab);
          const rail = new THREE.Mesh(new THREE.BoxGeometry(ws.w, 0.28, 0.08), railGlassMat);
          rail.position.set(ws.x, 0.24, ws.z - ws.d / 2 + 0.05);
          fg.add(rail);
          for (const sx of [-1, 1]) {
            for (const sz of [-1, 1]) {
              const col = new THREE.Mesh(new THREE.BoxGeometry(0.32, fh, 0.32), trimMat);
              col.position.set(ws.x + sx * (ws.w / 2 - 0.18), fh / 2, ws.z + sz * (ws.d / 2 - 0.18));
              fg.add(col);
            }
          }
        } else {
          const wing = new THREE.Mesh(new THREE.BoxGeometry(ws.w, fh * 0.92, ws.d), fMat);
          wing.position.set(ws.x, fh / 2, ws.z);
          wing.castShadow = true;
          wing.receiveShadow = true;
          fg.add(wing);

          // Balcony overhang slab + crisp glass railing edge
          const slab = new THREE.Mesh(new THREE.BoxGeometry(ws.w + 0.5, 0.12, ws.d + 0.5), trimMat);
          slab.position.set(ws.x, fh * 0.96, ws.z);
          fg.add(slab);

          const rail = new THREE.Mesh(new THREE.BoxGeometry(ws.w + 0.44, 0.22, ws.d + 0.44), railGlassMat);
          rail.position.set(ws.x, 0.18, ws.z);
          fg.add(rail);
        }

        if ("lawn" in ws && ws.lawn) {
          const lawn = new THREE.Mesh(new THREE.BoxGeometry(ws.w + 1.4, 0.12, 2.8), refugeMat);
          lawn.position.set(ws.x, 0.06, ws.z + ws.d / 2 + 1.3);
          fg.add(lawn);
        }
      }

      const hitGeo = new THREE.BoxGeometry(16.6, fh, 10.8);
      const hitMat = new THREE.MeshBasicMaterial({
        color: "#f0cf8e",
        transparent: true,
        opacity: 0,
        depthWrite: false,
      });
      const hitBox = new THREE.Mesh(hitGeo, hitMat);
      hitBox.position.y = fh / 2;
      hitBox.userData = { floor: f };
      fg.add(hitBox);
      floorMeshes.push(hitBox);

      const edgeGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(16.7, fh, 10.9));
      const edgeLine = new THREE.LineSegments(
        edgeGeo,
        new THREE.LineBasicMaterial({ color: "#fff3d6", transparent: true, opacity: 0 })
      );
      edgeLine.position.y = fh / 2;
      hitBox.add(edgeLine);
      floorHighlights.set(f, hitBox);

      towerE.add(fg);
    }

    const crownY = floorBottomY(27) + floorHeight(27);
    towerE.add(buildRotundaCrown(crownY, trimMat, goldGlowMat));
    scene.add(towerE);

    // Non-interactive companion towers
    const compLeft = buildCompanionTower(-30, -14, 24, stoneMat, trimMat, goldGlowMat);
    const compRight = buildCompanionTower(30, -14, 25, stoneMat, trimMat, goldGlowMat);
    scene.add(compLeft.group);
    scene.add(compRight.group);

    const applyHighlight = () => {
      const { hoveredFloor: hf, selectedFloor: sf } = stateRef.current;
      floorHighlights.forEach((mesh, f) => {
        const isH = f === hf;
        const isS = f === sf;
        const mat = mesh.material as THREE.MeshBasicMaterial;
        const eMat = (mesh.children[0] as THREE.LineSegments).material as THREE.LineBasicMaterial;
        if (isH) {
          mat.opacity = 0.24;
          eMat.opacity = 0.95;
        } else if (isS) {
          mat.opacity = 0.16;
          eMat.opacity = 0.85;
        } else {
          mat.opacity = 0;
          eMat.opacity = 0;
        }
      });
    };
    applyHighlightRef.current = applyHighlight;
    applyHighlight();

    const applyLighting = (m: LightingMode) => {
      scene.environment = envs[m];
      if (m === "day") {
        skyUniforms.uTop.value.set("#3a72b8");
        skyUniforms.uMid.value.set("#8bb6e2");
        skyUniforms.uHorizon.value.set("#e5eff7");
        starMat.opacity = 0;
        bloomPass.strength = 0.1;
        (scene.fog as THREE.FogExp2).color.set("#b9cde0");
        (scene.fog as THREE.FogExp2).density = 0.0028;
        sun.color.set("#fff7e8");
        sun.intensity = 2.6;
        sun.position.set(42, 68, 45);
        hemi.color.set("#ffffff");
        hemi.groundColor.set("#44573e");
        hemi.intensity = 1.05;
        renderer.toneMappingExposure = 1.04;
        goldGlowMat.emissiveIntensity = 0.2;
        emissiveMats.forEach((mat) => (mat.emissiveIntensity = 0.06));
        compLeft.bodyMat.emissiveIntensity = 0.05;
        compRight.bodyMat.emissiveIntensity = 0.05;
      } else if (m === "night") {
        skyUniforms.uTop.value.set("#060a16");
        skyUniforms.uMid.value.set("#111a33");
        skyUniforms.uHorizon.value.set("#1f2842");
        starMat.opacity = 0.9;
        bloomPass.strength = 0.42;
        (scene.fog as THREE.FogExp2).color.set("#0d1324");
        (scene.fog as THREE.FogExp2).density = 0.0044;
        sun.color.set("#7d9bd6");
        sun.intensity = 0.72;
        sun.position.set(-40, 48, 30);
        hemi.color.set("#354778");
        hemi.groundColor.set("#0e1314");
        hemi.intensity = 0.48;
        renderer.toneMappingExposure = 1.15;
        goldGlowMat.emissiveIntensity = 1.85;
        emissiveMats.forEach((mat) => (mat.emissiveIntensity = 1.25));
        compLeft.bodyMat.emissiveIntensity = 1.0;
        compRight.bodyMat.emissiveIntensity = 1.0;
      } else {
        skyUniforms.uTop.value.set("#2b3650");
        skyUniforms.uMid.value.set("#9e7f68");
        skyUniforms.uHorizon.value.set("#f0be86");
        starMat.opacity = 0.15;
        bloomPass.strength = 0.28;
        (scene.fog as THREE.FogExp2).color.set("#4c3e3a");
        (scene.fog as THREE.FogExp2).density = 0.0036;
        sun.color.set("#ffd196");
        sun.intensity = 2.4;
        sun.position.set(-48, 36, 38);
        hemi.color.set("#ffe4bf");
        hemi.groundColor.set("#243025");
        hemi.intensity = 0.85;
        renderer.toneMappingExposure = 1.08;
        goldGlowMat.emissiveIntensity = 1.15;
        emissiveMats.forEach((mat) => (mat.emissiveIntensity = 0.55));
        compLeft.bodyMat.emissiveIntensity = 0.42;
        compRight.bodyMat.emissiveIntensity = 0.42;
      }
    };
    applyLightingRef.current = applyLighting;
    applyLighting(stateRef.current.lighting);

    // Raycasting ONLY on Tower E floors
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downX = 0;
    let downY = 0;
    let lastHovered: number | null = null;

    const getHitFloor = (ev: PointerEvent): number | null => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(floorMeshes, false);
      return hits.length > 0 ? (hits[0].object.userData.floor as number) : null;
    };

    const onPointerMove = (ev: PointerEvent) => {
      const f = getHitFloor(ev);
      if (f !== lastHovered) {
        lastHovered = f;
        renderer.domElement.style.cursor = f ? "pointer" : "grab";
        onHoverFloor(f);
      }
    };
    const onPointerDown = (ev: PointerEvent) => {
      downX = ev.clientX;
      downY = ev.clientY;
    };
    const onPointerUp = (ev: PointerEvent) => {
      if (Math.hypot(ev.clientX - downX, ev.clientY - downY) > 6) return;
      const f = getHitFloor(ev);
      if (f) onClickFloor(f);
    };
    const onPointerLeave = () => {
      if (lastHovered !== null) {
        lastHovered = null;
        onHoverFloor(null);
      }
    };

    renderer.domElement.style.cursor = "grab";
    renderer.domElement.addEventListener("pointermove", onPointerMove);
    renderer.domElement.addEventListener("pointerdown", onPointerDown);
    renderer.domElement.addEventListener("pointerup", onPointerUp);
    renderer.domElement.addEventListener("pointerleave", onPointerLeave);

    const onResize = () => {
      if (!container) return;
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
      composer.setSize(container.clientWidth, container.clientHeight);
    };
    window.addEventListener("resize", onResize);

    let rafId = 0;
    let lastAz = -999;
    const animate = () => {
      rafId = requestAnimationFrame(animate);
      if (flyTargetRef.current) {
        camera.position.lerp(flyTargetRef.current.pos, 0.08);
        controls.target.lerp(flyTargetRef.current.target, 0.08);
        if (camera.position.distanceTo(flyTargetRef.current.pos) < 0.25) flyTargetRef.current = null;
      }
      controls.update();
      composer.render();

      const az = Math.round((controls.getAzimuthalAngle() * 180) / Math.PI);
      if (Math.abs(az - lastAz) >= 2) {
        lastAz = az;
        onAzimuthChange?.(az);
      }
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
      controls.removeEventListener("start", stopFly);
      renderer.domElement.removeEventListener("pointermove", onPointerMove);
      renderer.domElement.removeEventListener("pointerdown", onPointerDown);
      renderer.domElement.removeEventListener("pointerup", onPointerUp);
      renderer.domElement.removeEventListener("pointerleave", onPointerLeave);
      controls.dispose();
      composer.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) container.removeChild(renderer.domElement);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return <div ref={mountRef} className="h-full w-full touch-none" aria-label="Interactive ArchViz 360 degree 3D Tower E model" />;
}
