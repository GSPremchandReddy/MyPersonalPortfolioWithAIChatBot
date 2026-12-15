"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { BEYOND_CHAPTERS, SceneChapter, SceneHotspot, SceneId } from "./storyData";
import { createCloudSpriteTexture, createRadialGlowTexture } from "./proceduralTextures";

export type StageId = "intro" | SceneId;

export interface ProjectedHotspot {
  id: string;
  xPct: number;
  yPct: number;
  visible: boolean;
}

interface BeyondCanvas3DProps {
  stage: StageId;
  activeHotspot: SceneHotspot | null;
  reducedMotion: boolean;
  isMobile: boolean;
  onHotspotPositionsUpdate: (items: ProjectedHotspot[]) => void;
}

interface PhotoSceneLayer {
  id: SceneId;
  chapter: SceneChapter;
  root: THREE.Group;
  photoMaterial: THREE.MeshBasicMaterial;
  photoMesh: THREE.Mesh;
  vfxGroup: THREE.Group;
  updateVfx: (elapsed: number, dt: number, opacity: number) => void;
}

/** Creates an anamorphic horizontal lens-flare streak texture for transitions & highlights. */
function createAnamorphicFlareTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createRadialGradient(256, 64, 4, 256, 64, 250);
    grad.addColorStop(0, "rgba(255, 255, 255, 0.95)");
    grad.addColorStop(0.18, "rgba(56, 189, 248, 0.72)");
    grad.addColorStop(0.55, "rgba(139, 92, 246, 0.22)");
    grad.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.save();
    ctx.scale(1, 0.28);
    ctx.translate(0, 165);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 128);
    ctx.restore();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Creates soft diagonal volumetric god-ray light beam texture. */
function createSunbeamTexture(colorHex: string): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0, colorHex);
    grad.addColorStop(0.5, "rgba(255,255,255,0.18)");
    grad.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = grad;

    ctx.beginPath();
    ctx.moveTo(96, 0);
    ctx.lineTo(160, 0);
    ctx.lineTo(256, 512);
    ctx.lineTo(0, 512);
    ctx.closePath();
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Sculpts a PlaneGeometry into a multi-plane 2.5D depth surface using image luminance
 * plus natural foreground-ground forward projection & concave IMAX screen wrap.
 */
function sculptPhotoDepthGeometry(img: HTMLImageElement, segX = 64, segY = 38): THREE.BufferGeometry {
  const geo = new THREE.PlaneGeometry(16.8, 9.45, segX, segY);
  const posAttr = geo.attributes.position as THREE.BufferAttribute;

  const off = document.createElement("canvas");
  off.width = segX + 1;
  off.height = segY + 1;
  const ctx = off.getContext("2d");
  let pixels: Uint8ClampedArray | null = null;
  if (ctx) {
    ctx.drawImage(img, 0, 0, off.width, off.height);
    pixels = ctx.getImageData(0, 0, off.width, off.height).data;
  }

  for (let iy = 0; iy <= segY; iy++) {
    for (let ix = 0; ix <= segX; ix++) {
      const idx = iy * (segX + 1) + ix;
      const x = posAttr.getX(idx);
      const y = posAttr.getY(idx);

      // Vertical perspective depth: bottom foreground comes forward, upper sky recedes
      const vNorm = iy / segY; // 0 top .. 1 bottom
      const groundRelief = (vNorm - 0.35) * 0.95;

      // Subtle luminance relief (bright architecture / clouds gain micro-depth separation)
      let lumPush = 0;
      if (pixels) {
        const pIdx = idx * 4;
        const lum = (pixels[pIdx] * 0.299 + pixels[pIdx + 1] * 0.587 + pixels[pIdx + 2] * 0.114) / 255;
        lumPush = (lum - 0.5) * 0.28;
      }

      // Concave panoramic wrap along X so horizontal camera pans feel 3D
      const wrapCurve = -(x * x) * 0.016 + (y * y) * 0.008;
      posAttr.setZ(idx, groundRelief + lumPush + wrapCurve);
    }
  }
  posAttr.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

/** Builds custom volumetric VFX layer tailored specifically for each photo chapter. */
function buildChapterVfx(
  chapter: SceneChapter,
  isMobile: boolean,
  glowTex: THREE.CanvasTexture,
  cloudTex: THREE.CanvasTexture,
  flareTex: THREE.CanvasTexture,
  texturesToDispose: THREE.Texture[]
): { vfxGroup: THREE.Group; updateVfx: (elapsed: number, dt: number, opacity: number) => void } {
  const vfxGroup = new THREE.Group();

  // 1. Diagonal Volumetric Sunbeams / Atmospheric Light Shafts
  const beamTex = createSunbeamTexture(chapter.sunBeamColor);
  texturesToDispose.push(beamTex);
  const beams: { mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; phase: number; baseOp: number }[] = [];

  const beamConfigs =
    chapter.id === "work"
      ? [
          { x: -3.2, y: 2.2, z: 0.9, rotZ: -0.25, w: 3.4, h: 9.0, op: 0.12 },
          { x: 2.8, y: 2.4, z: 1.0, rotZ: 0.28, w: 3.8, h: 9.2, op: 0.13 },
        ]
      : [
          { x: 2.6, y: 2.6, z: 0.85, rotZ: 0.42, w: 4.5, h: 10.5, op: 0.16 },
          { x: 0.4, y: 2.8, z: 0.95, rotZ: 0.36, w: 3.6, h: 9.8, op: 0.11 },
        ];

  beamConfigs.forEach((cfg, idx) => {
    const mat = new THREE.MeshBasicMaterial({
      map: beamTex,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(cfg.w, cfg.h), mat);
    mesh.position.set(cfg.x, cfg.y, cfg.z);
    mesh.rotation.z = cfg.rotZ;
    vfxGroup.add(mesh);
    beams.push({ mesh, mat, phase: idx * 1.9, baseOp: cfg.op });
  });

  // 2. Drifting Foreground Mist / Atmospheric Clouds
  const mistSprites: {
    sprite: THREE.Sprite;
    mat: THREE.SpriteMaterial;
    baseX: number;
    baseY: number;
    speed: number;
    baseOp: number;
    riseSpeed: number;
  }[] = [];

  const cloudCount = isMobile ? 4 : 7;
  for (let i = 0; i < cloudCount; i++) {
    const mat = new THREE.SpriteMaterial({
      map: cloudTex,
      color: chapter.id === "roots" ? "#fde68a" : chapter.id === "horizon" ? "#e0f2fe" : "#bae6fd",
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    const sprite = new THREE.Sprite(mat);

    const isWaterfallMist = chapter.id === "horizon" && i < 3;
    const bx = isWaterfallMist ? -2.2 + i * 2.1 : (Math.random() - 0.5) * 14;
    const by = isWaterfallMist ? -1.4 + Math.random() * 0.9 : 1.5 + Math.random() * 2.2;
    sprite.position.set(bx, by, 1.15 + Math.random() * 0.6);
    sprite.scale.set(isWaterfallMist ? 3.8 : 6.2, isWaterfallMist ? 2.1 : 2.6, 1);
    vfxGroup.add(sprite);

    mistSprites.push({
      sprite,
      mat,
      baseX: bx,
      baseY: by,
      speed: isWaterfallMist ? 0.08 : 0.22 + Math.random() * 0.16,
      baseOp: isWaterfallMist ? 0.34 : 0.18,
      riseSpeed: isWaterfallMist ? 0.25 : 0,
    });
  }

  // 3. Scene-Matched Glowing Kinetic Particles (pollen, cyber sparks, waterfall mist)
  const pCount = isMobile ? 55 : 120;
  const pPos = new Float32Array(pCount * 3);
  for (let i = 0; i < pCount; i++) {
    pPos[i * 3] = (Math.random() - 0.5) * 14;
    pPos[i * 3 + 1] = (Math.random() - 0.5) * 7.5;
    pPos[i * 3 + 2] = 0.55 + Math.random() * 2.4;
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
  const pMat = new THREE.PointsMaterial({
    size: chapter.id === "work" ? 0.16 : 0.21,
    map: glowTex,
    color: chapter.particleColor,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const particles = new THREE.Points(pGeo, pMat);
  vfxGroup.add(particles);

  // 4. Water Shimmer Sparkles (Village canal / Corporate lake / Horizon lake)
  let waterSparkles: THREE.Points | null = null;
  let waterMat: THREE.PointsMaterial | null = null;
  if (chapter.id !== "college") {
    const wCount = isMobile ? 22 : 44;
    const wPos = new Float32Array(wCount * 3);
    for (let i = 0; i < wCount; i++) {
      // Positioned cleanly over bottom water zones of respective photos
      wPos[i * 3] = chapter.id === "roots" ? 1.0 + Math.random() * 4.5 : (Math.random() - 0.3) * 6.5;
      wPos[i * 3 + 1] = -3.4 + Math.random() * 1.4;
      wPos[i * 3 + 2] = 1.05 + Math.random() * 0.4;
    }
    const wGeo = new THREE.BufferGeometry();
    wGeo.setAttribute("position", new THREE.BufferAttribute(wPos, 3));
    waterMat = new THREE.PointsMaterial({
      size: 0.24,
      map: glowTex,
      color: chapter.id === "roots" ? "#fef08a" : "#67e8f9",
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    waterSparkles = new THREE.Points(wGeo, waterMat);
    vfxGroup.add(waterSparkles);
  }

  // 5. Key Focal Bloom Flare (Temple dome, College dome, Center tower, Salesforce Spire)
  const flareMat = new THREE.SpriteMaterial({
    map: flareTex,
    color: chapter.accentColor,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const focalFlare = new THREE.Sprite(flareMat);
  const flarePos: [number, number, number] =
    chapter.id === "roots"
      ? [2.4, 2.2, 1.25]
      : chapter.id === "college"
      ? [1.9, 1.8, 1.25]
      : chapter.id === "work"
      ? [-0.5, 2.1, 1.25]
      : [-1.45, 2.4, 1.25];
  focalFlare.position.set(...flarePos);
  focalFlare.scale.set(5.5, 1.4, 1);
  vfxGroup.add(focalFlare);

  // 6. Foreground Cinematic Anamorphic Bokeh Orbs (shallow-DOF luminous lens depth)
  const bokehSprites: { sprite: THREE.Sprite; mat: THREE.SpriteMaterial; baseX: number; baseY: number; phase: number; speed: number }[] = [];
  const bokehCount = isMobile ? 6 : 12;
  for (let i = 0; i < bokehCount; i++) {
    const mat = new THREE.SpriteMaterial({
      map: glowTex,
      color: i % 2 === 0 ? chapter.accentColor : chapter.particleColor,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const sprite = new THREE.Sprite(mat);
    const bx = (Math.random() - 0.5) * 12;
    const by = (Math.random() - 0.5) * 6;
    const sz = 0.55 + Math.random() * 0.75;
    sprite.position.set(bx, by, 1.65 + Math.random() * 0.9);
    sprite.scale.set(sz, sz, 1);
    vfxGroup.add(sprite);
    bokehSprites.push({
      sprite,
      mat,
      baseX: bx,
      baseY: by,
      phase: Math.random() * Math.PI * 2,
      speed: 0.12 + Math.random() * 0.14,
    });
  }

  // 7. Chapter 03 Holographic Data Scan Ring over Enterprise Towers
  let techRing: THREE.Mesh | null = null;
  let techRingMat: THREE.MeshBasicMaterial | null = null;
  if (chapter.id === "work") {
    techRingMat = new THREE.MeshBasicMaterial({
      color: "#22d3ee",
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    techRing = new THREE.Mesh(new THREE.RingGeometry(2.8, 2.86, 64, 1, 0, Math.PI * 0.65), techRingMat);
    techRing.position.set(0.2, 0.8, 1.15);
    vfxGroup.add(techRing);
  }

  const updateVfx = (elapsed: number, dt: number, opacity: number) => {
    beams.forEach((b) => {
      b.mat.opacity = opacity * (b.baseOp + Math.sin(elapsed * 0.9 + b.phase) * 0.05);
      b.mesh.rotation.z = (b.phase > 0 ? 0.36 : 0.42) + Math.sin(elapsed * 0.35 + b.phase) * 0.06;
    });

    mistSprites.forEach((m) => {
      m.mat.opacity = opacity * m.baseOp;
      m.sprite.position.x = ((m.baseX + elapsed * m.speed + 8) % 16) - 8;
      if (m.riseSpeed > 0) {
        m.sprite.position.y = m.baseY + ((elapsed * m.riseSpeed) % 1.5);
      }
    });

    bokehSprites.forEach((b) => {
      b.mat.opacity = opacity * (0.14 + Math.sin(elapsed * 1.1 + b.phase) * 0.07);
      b.sprite.position.x = b.baseX + Math.sin(elapsed * b.speed + b.phase) * 0.55;
      b.sprite.position.y = b.baseY + Math.cos(elapsed * b.speed * 0.8 + b.phase) * 0.35;
    });

    if (techRing && techRingMat) {
      techRingMat.opacity = opacity * 0.28;
      techRing.rotation.z = elapsed * 0.28;
    }

    pMat.opacity = opacity * 0.72;
    const posArr = pGeo.attributes.position as THREE.BufferAttribute;
    const driftY = chapter.id === "horizon" || chapter.id === "work" ? 0.24 : 0.1;
    for (let i = 0; i < posArr.count; i++) {
      let y = posArr.getY(i) + dt * driftY;
      let x = posArr.getX(i) + dt * (chapter.id === "roots" ? 0.14 : 0.06);
      if (y > 4.0) y = -3.8;
      if (x > 7.2) x = -7.2;
      posArr.setXY(i, x, y);
    }
    posArr.needsUpdate = true;

    if (waterMat && waterSparkles) {
      waterMat.opacity = opacity * (0.45 + Math.sin(elapsed * 3.1) * 0.22);
      waterSparkles.position.x = Math.sin(elapsed * 0.8) * 0.12;
    }

    flareMat.opacity = opacity * (0.28 + Math.sin(elapsed * 1.4) * 0.12);
    focalFlare.scale.x = 5.0 + Math.sin(elapsed * 1.1) * 0.9;
  };

  return { vfxGroup, updateVfx };
}

export default function BeyondCanvas3D({
  stage,
  activeHotspot,
  reducedMotion,
  isMobile,
  onHotspotPositionsUpdate,
}: BeyondCanvas3DProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  const stageRef = useRef<StageId>(stage);
  const hotspotRef = useRef<SceneHotspot | null>(activeHotspot);
  const reducedMotionRef = useRef(reducedMotion);
  const callbackRef = useRef(onHotspotPositionsUpdate);
  const transitionPulseRef = useRef(0);

  useEffect(() => {
    callbackRef.current = onHotspotPositionsUpdate;
  }, [onHotspotPositionsUpdate]);

  useEffect(() => {
    reducedMotionRef.current = reducedMotion;
  }, [reducedMotion]);

  useEffect(() => {
    hotspotRef.current = activeHotspot;
  }, [activeHotspot]);

  useEffect(() => {
    if (stageRef.current !== stage) {
      transitionPulseRef.current = 1.0;
      stageRef.current = stage;
    }
  }, [stage]);

  useEffect(() => {
    const container = hostRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isMobile,
        alpha: false,
        powerPreference: "high-performance",
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    const width = container.clientWidth || window.innerWidth || 1280;
    const height = container.clientHeight || window.innerHeight || 720;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    renderer.setClearColor(new THREE.Color("#050812"), 1);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const aspect = width / height;
    const baseFov = aspect < 1 ? 52 : 44;
    const camera = new THREE.PerspectiveCamera(baseFov, aspect, 0.1, 60);
    camera.position.set(0, 0, 9.2);

    // Subtle film bloom on desktop for atmospheric highlights & lens flares
    let composer: EffectComposer | null = null;
    if (!isMobile && !reducedMotionRef.current) {
      composer = new EffectComposer(renderer);
      composer.addPass(new RenderPass(scene, camera));
      composer.addPass(
        new UnrealBloomPass(new THREE.Vector2(width, height), 0.34, 0.55, 0.78)
      );
    }

    const glowTex = createRadialGlowTexture("rgba(255,255,255,0.95)", "rgba(56,189,248,0.32)");
    const cloudTex = createCloudSpriteTexture();
    const flareTex = createAnamorphicFlareTexture();
    const disposablesTextures: THREE.Texture[] = [glowTex, cloudTex, flareTex];

    // Intro Volumetric Portal Starfield + Sweeping Anamorphic Flare
    const introGroup = new THREE.Group();
    const introStarCount = isMobile ? 80 : 170;
    const introPos = new Float32Array(introStarCount * 3);
    for (let i = 0; i < introStarCount; i++) {
      introPos[i * 3] = (Math.random() - 0.5) * 18;
      introPos[i * 3 + 1] = (Math.random() - 0.5) * 11;
      introPos[i * 3 + 2] = -4 + Math.random() * 10;
    }
    const introGeo = new THREE.BufferGeometry();
    introGeo.setAttribute("position", new THREE.BufferAttribute(introPos, 3));
    const introMat = new THREE.PointsMaterial({
      size: 0.24,
      map: glowTex,
      color: "#7dd3fc",
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const introStars = new THREE.Points(introGeo, introMat);
    introGroup.add(introStars);
    scene.add(introGroup);

    // Global Transition Lens Sweep Streak
    const transFlareMat = new THREE.SpriteMaterial({
      map: flareTex,
      color: "#67e8f9",
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const transFlare = new THREE.Sprite(transFlareMat);
    transFlare.scale.set(16, 2.2, 1);
    transFlare.position.set(0, 0, 3.2);
    scene.add(transFlare);

    // Build all 4 real-photo 2.5D depth + VFX stages
    let isDisposed = false;
    const layers: Record<SceneId, PhotoSceneLayer> = {} as Record<SceneId, PhotoSceneLayer>;
    const sceneOpacities: Record<SceneId, number> = {
      roots: 0,
      college: 0,
      work: 0,
      horizon: 0,
    };

    BEYOND_CHAPTERS.forEach((chapter) => {
      const root = new THREE.Group();
      root.visible = false;
      scene.add(root);

      const fallbackGeo: THREE.BufferGeometry = new THREE.PlaneGeometry(16.8, 9.45, 16, 12);
      const photoMat = new THREE.MeshBasicMaterial({
        color: "#ffffff",
        transparent: true,
        opacity: 0,
        depthWrite: true,
      });
      const photoMesh = new THREE.Mesh(fallbackGeo, photoMat);
      root.add(photoMesh);

      const { vfxGroup, updateVfx } = buildChapterVfx(
        chapter,
        isMobile,
        glowTex,
        cloudTex,
        flareTex,
        disposablesTextures
      );
      root.add(vfxGroup);

      layers[chapter.id] = {
        id: chapter.id,
        chapter,
        root,
        photoMaterial: photoMat,
        photoMesh,
        vfxGroup,
        updateVfx,
      };

      // Load user's high-resolution image, sculpt real 2.5D depth geometry & bind texture
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        if (isDisposed) return;
        const tex = new THREE.Texture(img);
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = 4;
        tex.needsUpdate = true;
        disposablesTextures.push(tex);

        const sculptedGeo = sculptPhotoDepthGeometry(img);
        photoMesh.geometry.dispose();
        photoMesh.geometry = sculptedGeo;
        photoMat.map = tex;
        photoMat.needsUpdate = true;
      };
      img.src = chapter.imageSrc;
    });

    // Interactive Pointer Parallax & Smooth Camera Choreography
    const pointer = { x: 0, y: 0 };
    const smoothPointer = { x: 0, y: 0 };
    const camPosCurrent = new THREE.Vector3(0, 0, 9.2);
    const camTargetCurrent = new THREE.Vector3(0, 0, 0);
    const desiredPos = new THREE.Vector3();
    const desiredTarget = new THREE.Vector3();
    const scratchVec = new THREE.Vector3();

    const onPointerMove = (e: PointerEvent) => {
      pointer.x = (e.clientX / (window.innerWidth || 1)) * 2 - 1;
      pointer.y = (e.clientY / (window.innerHeight || 1)) * 2 - 1;
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    const handleResize = () => {
      if (!container || !renderer) return;
      const nw = container.clientWidth || window.innerWidth;
      const nh = container.clientHeight || window.innerHeight;
      const newAspect = nw / nh;
      camera.aspect = newAspect;
      camera.fov = newAspect < 1 ? 52 : 44;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
      composer?.setSize(nw, nh);
    };
    window.addEventListener("resize", handleResize);

    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;
    let chapterClock = 0;
    let prevTrackedStage: StageId = stageRef.current;

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      if (!renderer) return;

      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      elapsed += dt;

      const activeStage = stageRef.current;
      if (activeStage !== prevTrackedStage) {
        chapterClock = 0;
        prevTrackedStage = activeStage;
      } else {
        chapterClock += dt;
      }

      // Smooth Mouse Parallax
      const pWeight = reducedMotionRef.current ? 0.12 : 1.0;
      smoothPointer.x += (pointer.x - smoothPointer.x) * Math.min(1, dt * 4.5);
      smoothPointer.y += (pointer.y - smoothPointer.y) * Math.min(1, dt * 4.5);

      // Update Intro opacity vs Chapter Crossfade Opacities
      const introTargetOp = activeStage === "intro" ? 1 : 0;
      introMat.opacity += (introTargetOp * 0.88 - introMat.opacity) * Math.min(1, dt * 3.5);
      introGroup.visible = introMat.opacity > 0.02;
      introStars.rotation.z = elapsed * 0.05;
      introStars.position.z = ((elapsed * 0.9) % 4) - 2;

      (Object.keys(layers) as SceneId[]).forEach((sid, idx) => {
        const layer = layers[sid];
        const targetOp = activeStage === sid ? 1 : 0;
        sceneOpacities[sid] += (targetOp - sceneOpacities[sid]) * Math.min(1, dt * 3.2);
        const op = sceneOpacities[sid];

        layer.root.visible = op > 0.015;
        layer.photoMaterial.opacity = op;
        // Subtle iris-zoom settle on entrance + clean cross-dissolve Z separation
        const entryScale = activeStage === sid ? 1 + (1 - op) * 0.065 : 1.03;
        layer.photoMesh.scale.set(entryScale, entryScale, 1);
        layer.root.position.z = activeStage === sid ? 0.04 : -0.04 * (idx + 1);
        if (layer.root.visible) {
          layer.updateVfx(elapsed, dt, op);
        }
      });

      // Transition Anamorphic Flare Sweep & Gentle FOV Breath
      if (transitionPulseRef.current > 0.005) {
        transitionPulseRef.current = Math.max(0, transitionPulseRef.current - dt * 1.1);
        const pulse = Math.sin(transitionPulseRef.current * Math.PI);
        transFlareMat.opacity = pulse * 0.65;
        transFlare.position.x = (0.5 - transitionPulseRef.current) * 8.0;
        const targetFov = (camera.aspect < 1 ? 52 : 44) - pulse * 3.5;
        if (Math.abs(camera.fov - targetFov) > 0.05) {
          camera.fov = targetFov;
          camera.updateProjectionMatrix();
        }
      } else {
        transFlareMat.opacity = 0;
      }

      // Camera Choreography (Intro Dolly -> Slow Scenic Ken Burns + Portrait Pan -> Hotspot Focus)
      if (activeStage === "intro") {
        const p = Math.min(1, chapterClock / 5.5);
        desiredPos.set(smoothPointer.x * 0.4 * pWeight, -smoothPointer.y * 0.25 * pWeight, 10.6 - p * 3.2);
        desiredTarget.set(0, 0, 0);
      } else {
        const chapter = layers[activeStage].chapter;
        const focused = hotspotRef.current;

        if (focused) {
          desiredTarget.set(...focused.worldPosition);
          desiredPos.set(
            focused.worldPosition[0] + focused.cameraFocusOffset[0] + smoothPointer.x * 0.28 * pWeight,
            focused.worldPosition[1] + focused.cameraFocusOffset[1] - smoothPointer.y * 0.2 * pWeight,
            focused.worldPosition[2] + focused.cameraFocusOffset[2]
          );
        } else {
          // Smooth scenic drone flyover trajectory + gentle alive depth sway
          const cycle = reducedMotionRef.current ? 0.5 : (1 - Math.cos(chapterClock * 0.22)) * 0.5;
          const aliveBreath = reducedMotionRef.current ? 0 : Math.sin(elapsed * 0.45) * 0.16;
          const portraitPanBoost = camera.aspect < 1 && !reducedMotionRef.current ? Math.sin(elapsed * 0.24) * 1.45 : 0;
          const portraitZPull = camera.aspect < 1 ? 0.55 : 0;

          desiredPos.set(
            chapter.cameraBase[0] + chapter.cameraDrift[0] * 1.3 * cycle + aliveBreath + portraitPanBoost + smoothPointer.x * 0.48 * pWeight,
            chapter.cameraBase[1] + chapter.cameraDrift[1] * 1.3 * cycle - smoothPointer.y * 0.3 * pWeight,
            chapter.cameraBase[2] + chapter.cameraDrift[2] * 1.25 * cycle + portraitZPull
          );
          desiredTarget.set(
            chapter.cameraTarget[0] + portraitPanBoost * 0.55 + smoothPointer.x * 0.15 * pWeight,
            chapter.cameraTarget[1] - smoothPointer.y * 0.12 * pWeight,
            chapter.cameraTarget[2]
          );
        }
      }

      const damp = Math.min(1, dt * 2.8);
      camPosCurrent.lerp(desiredPos, damp);
      camTargetCurrent.lerp(desiredTarget, damp);
      camera.position.copy(camPosCurrent);
      camera.lookAt(camTargetCurrent);

      // Clear background tint shift per chapter
      const targetBg =
        activeStage === "intro"
          ? new THREE.Color("#050812")
          : new THREE.Color(layers[activeStage].chapter.fogColor);
      const curClear = new THREE.Color();
      renderer.getClearColor(curClear);
      curClear.lerp(targetBg, Math.min(1, dt * 3));
      renderer.setClearColor(curClear, 1);

      // Project interactive landmarks cleanly onto viewport
      if (activeStage !== "intro") {
        const chapter = layers[activeStage].chapter;
        const projected: ProjectedHotspot[] = chapter.hotspots.map((hs) => {
          scratchVec.set(...hs.worldPosition);
          scratchVec.project(camera);
          const inFront = scratchVec.z < 1;
          const rawX = (scratchVec.x * 0.5 + 0.5) * 100;
          const rawY = (-scratchVec.y * 0.5 + 0.5) * 100;
          return {
            id: hs.id,
            xPct: isMobile ? Math.max(25, Math.min(75, rawX)) : Math.max(12, Math.min(88, rawX)),
            yPct: Math.max(18, Math.min(68, rawY)),
            visible: inFront && sceneOpacities[activeStage] > 0.35,
          };
        });
        callbackRef.current(projected);
      } else {
        callbackRef.current([]);
      }

      if (composer) {
        composer.render();
      } else {
        renderer.render(scene, camera);
      }
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      isDisposed = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", handleResize);

      disposablesTextures.forEach((t) => t.dispose());
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.Points || obj instanceof THREE.Sprite) {
          obj.geometry?.dispose();
          const mat = obj.material;
          if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
          else mat?.dispose();
        }
      });

      composer?.dispose();
      if (renderer) {
        renderer.dispose();
        if (renderer.domElement.parentNode === container) {
          container.removeChild(renderer.domElement);
        }
      }
    };
  }, [isMobile]);

  if (webglUnavailable) {
    const activeChapter = stage === "intro" ? null : BEYOND_CHAPTERS.find((c) => c.id === stage);
    return (
      <div
        data-testid="beyond-webgl-fallback"
        className="absolute inset-0 bg-[#050812] overflow-hidden"
      >
        {activeChapter && (
          <img
            src={activeChapter.imageSrc}
            alt={activeChapter.title}
            className="w-full h-full object-cover opacity-85 scale-105 transition-transform duration-1000"
          />
        )}
      </div>
    );
  }

  return <div ref={hostRef} data-testid="beyond-3d-canvas-host" className="absolute inset-0 w-full h-full" />;
}
