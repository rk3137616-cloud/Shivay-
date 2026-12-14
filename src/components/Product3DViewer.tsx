import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, ChevronUp, Layers, RotateCcw, RotateCw } from 'lucide-react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { ProductItem } from '../data/catalog';
import { buildProduct3DModel, BuiltProductModel } from '../three/medicineModels';
import { createContactShadowTexture } from '../three/proceduralTextures';

export type CameraPresetId = 'hero' | 'front' | 'top';

interface Product3DViewerProps {
  product: ProductItem;
  className?: string;
  heightClass?: string;
  initialAutoRotate?: boolean;
  showProductBadge?: boolean;
}

const CAMERA_PRESETS: Record<
  CameraPresetId,
  { pos: [number, number, number]; target: [number, number, number]; label: string }
> = {
  hero: { pos: [2.85, 2.05, 3.65], target: [0, 0.78, 0], label: '3/4' },
  front: { pos: [0.0, 1.05, 4.15], target: [0, 0.78, 0], label: 'Front' },
  top: { pos: [0.2, 4.35, 1.35], target: [0, 0.55, 0], label: 'Top' },
};

function detectSoftwareWebGL(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl =
      probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const renderer = ext
      ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || '')
      : '';
    const lose = gl.getExtension('WEBGL_lose_context');
    if (lose) lose.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(renderer);
  } catch {
    return true;
  }
}

export const Product3DViewer: React.FC<Product3DViewerProps> = ({
  product,
  className = '',
  heightClass = 'h-[340px] sm:h-[420px]',
  initialAutoRotate = true,
  showProductBadge = true,
}) => {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [exploded, setExploded] = useState(false);
  const [autoSpin, setAutoSpin] = useState(initialAutoRotate);
  const [activePreset, setActivePreset] = useState<CameraPresetId>('hero');
  const [hudCollapsed, setHudCollapsed] = useState(false);
  const [contextLost, setContextLost] = useState(false);
  const [isReducedMotion, setIsReducedMotion] = useState(false);

  const explodeTargetRef = useRef(0);
  const autoSpinRef = useRef(initialAutoRotate);
  const presetTriggerRef = useRef<((preset: CameraPresetId) => void) | null>(null);
  const requestRenderFnRef = useRef<(() => void) | null>(null);

  const productRef = useRef(product);
  productRef.current = product;

  const swapModelFnRef = useRef<((item: ProductItem) => void) | null>(null);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setIsReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setIsReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    explodeTargetRef.current = exploded ? 1 : 0;
    requestRenderFnRef.current?.();
  }, [exploded]);

  useEffect(() => {
    autoSpinRef.current = autoSpin && !isReducedMotion;
    requestRenderFnRef.current?.();
  }, [autoSpin, isReducedMotion]);

  useEffect(() => {
    setExploded(false);
    explodeTargetRef.current = 0;
    swapModelFnRef.current?.(product);
  }, [product]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const width = Math.max(host.clientWidth, 280);
    const height = Math.max(host.clientHeight, 240);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: false,
        powerPreference: isSoftwareGl ? 'low-power' : 'high-performance',
      });
    } catch {
      setContextLost(true);
      return;
    }

    const dpr = isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;

    if (!isSoftwareGl) {
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    }

    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.outline = 'none';
    renderer.domElement.style.touchAction = 'none';
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#EEF4F1');
    scene.fog = new THREE.Fog('#EEF4F1', 9, 22);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRT = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    scene.environmentIntensity = isSoftwareGl ? 0.65 : 0.9;
    roomEnv.dispose();
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 40);
    const heroPreset = CAMERA_PRESETS.hero;
    camera.position.set(...heroPreset.pos);

    // 3-Point Pharmacy Studio Lighting
    const hemi = new THREE.HemisphereLight('#FFFFFF', '#CFDCD5', 0.85);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight('#FFFBF5', 2.0);
    keyLight.position.set(4.2, 6.2, 4.6);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 16;
      keyLight.shadow.camera.left = -2.4;
      keyLight.shadow.camera.right = 2.4;
      keyLight.shadow.camera.top = 2.4;
      keyLight.shadow.camera.bottom = -2.4;
      keyLight.shadow.bias = -0.0005;
    }
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight('#DCEBFF', 0.75);
    fillLight.position.set(-4.0, 3.0, 2.0);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight('#FFFFFF', 0.65);
    rimLight.position.set(-1.5, 4.5, -4.5);
    scene.add(rimLight);

    // Studio ceramic plinth & radial contact shadow
    const pedestalGeo = new THREE.CylinderGeometry(1.55, 1.62, 0.09, 56);
    const pedestalMat = new THREE.MeshStandardMaterial({
      color: '#FFFFFF',
      roughness: 0.35,
      metalness: 0.04,
    });
    const pedestal = new THREE.Mesh(pedestalGeo, pedestalMat);
    pedestal.position.y = -0.046;
    pedestal.receiveShadow = !isSoftwareGl;
    scene.add(pedestal);

    const ringGeo = new THREE.RingGeometry(1.53, 1.565, 56);
    const ringMat = new THREE.MeshBasicMaterial({
      color: '#0D9488',
      transparent: true,
      opacity: 0.25,
      side: THREE.DoubleSide,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = -Math.PI * 0.5;
    ring.position.y = 0.002;
    scene.add(ring);

    const shadowTex = createContactShadowTexture();
    const shadowGeo = new THREE.PlaneGeometry(2.8, 2.8);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.85,
    });
    const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
    shadowPlane.rotation.x = -Math.PI * 0.5;
    shadowPlane.position.y = 0.004;
    scene.add(shadowPlane);

    // Controls tuned for mobile touch + desktop orbit
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...heroPreset.target);
    controls.enablePan = false;
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.08;
    controls.rotateSpeed = 0.85;
    controls.zoomSpeed = 0.9;
    controls.minDistance = 2.2;
    controls.maxDistance = 6.8;
    controls.minPolarAngle = Math.PI * 0.12;
    controls.maxPolarAngle = Math.PI * 0.48;
    controls.touches = {
      ONE: THREE.TOUCH.ROTATE,
      TWO: THREE.TOUCH.DOLLY_PAN,
    };
    controls.autoRotate = !isSoftwareGl && autoSpinRef.current;
    controls.autoRotateSpeed = 1.5;
    controls.update();

    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();

    let currentBuilt: BuiltProductModel | null = null;
    let currentExplodeProgress = 0;
    let currentEntryScale = 0.92;
    let userDragging = false;

    // Smoothly damped camera preset target
    let camTransitionActive = false;
    const camGoalPos = new THREE.Vector3(...heroPreset.pos);
    const camGoalTarget = new THREE.Vector3(...heroPreset.target);

    const stageGroup = new THREE.Group();
    scene.add(stageGroup);

    const loadProductModel = (item: ProductItem) => {
      if (currentBuilt) {
        stageGroup.remove(currentBuilt.root);
        currentBuilt.dispose();
        currentBuilt = null;
      }
      currentBuilt = buildProduct3DModel(item, {
        isSoftwareGl,
        maxAnisotropy,
      });
      stageGroup.add(currentBuilt.root);
      currentExplodeProgress = 0;
      currentEntryScale = isSoftwareGl ? 1 : 0.9;
      stageGroup.scale.setScalar(currentEntryScale);
      if (!isSoftwareGl) {
        renderer.compile(scene, camera);
      }
    };

    loadProductModel(productRef.current);

    // Scratch vars outside render loop (zero GC)
    const scratchPos = new THREE.Vector3();
    let rafId = 0;
    let timerId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let lastTime = performance.now();
    let disposed = false;

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        timerId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          timerId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          timerId = window.setTimeout(cb, 80);
        }
      };
      timerId = window.setTimeout(poll, 5);
    };

    const requestRender = () => {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      rafId = requestAnimationFrame(() => {
        if (disposed) return;
        renderDirty = false;

        const now = performance.now();
        const dt = Math.min((now - lastTime) * 0.001, 0.05);
        lastTime = now;

        let needsNext = false;

        // Smooth camera preset glide
        if (camTransitionActive) {
          if (isSoftwareGl) {
            camera.position.copy(camGoalPos);
            controls.target.copy(camGoalTarget);
            camTransitionActive = false;
          } else {
            camera.position.x = THREE.MathUtils.damp(camera.position.x, camGoalPos.x, 7, dt);
            camera.position.y = THREE.MathUtils.damp(camera.position.y, camGoalPos.y, 7, dt);
            camera.position.z = THREE.MathUtils.damp(camera.position.z, camGoalPos.z, 7, dt);
            controls.target.x = THREE.MathUtils.damp(controls.target.x, camGoalTarget.x, 7, dt);
            controls.target.y = THREE.MathUtils.damp(controls.target.y, camGoalTarget.y, 7, dt);
            controls.target.z = THREE.MathUtils.damp(controls.target.z, camGoalTarget.z, 7, dt);
            if (
              camera.position.distanceTo(camGoalPos) < 0.015 &&
              controls.target.distanceTo(camGoalTarget) < 0.015
            ) {
              camera.position.copy(camGoalPos);
              controls.target.copy(camGoalTarget);
              camTransitionActive = false;
            } else {
              needsNext = true;
            }
          }
        }

        // Explode view interpolation
        const targetExplode = explodeTargetRef.current;
        if (Math.abs(currentExplodeProgress - targetExplode) > 0.002) {
          currentExplodeProgress = isSoftwareGl
            ? targetExplode
            : THREE.MathUtils.damp(currentExplodeProgress, targetExplode, 7.5, dt);
          if (!isSoftwareGl) needsNext = true;
        } else {
          currentExplodeProgress = targetExplode;
        }

        if (currentBuilt) {
          for (let i = 0; i < currentBuilt.explodables.length; i++) {
            const item = currentBuilt.explodables[i];
            scratchPos.lerpVectors(item.basePos, item.explodePos, currentExplodeProgress);
            item.object.position.copy(scratchPos);
            if (item.baseRot && item.explodeRot) {
              item.object.rotation.set(
                THREE.MathUtils.lerp(item.baseRot.x, item.explodeRot.x, currentExplodeProgress),
                THREE.MathUtils.lerp(item.baseRot.y, item.explodeRot.y, currentExplodeProgress),
                THREE.MathUtils.lerp(item.baseRot.z, item.explodeRot.z, currentExplodeProgress)
              );
            }
          }
        }

        // Entry scale settle
        if (Math.abs(currentEntryScale - 1) > 0.002) {
          currentEntryScale = THREE.MathUtils.damp(currentEntryScale, 1, 9, dt);
          stageGroup.scale.setScalar(currentEntryScale);
          if (!isSoftwareGl) needsNext = true;
        } else if (currentEntryScale !== 1) {
          currentEntryScale = 1;
          stageGroup.scale.setScalar(1);
        }

        const shouldAutoRotate =
          !isSoftwareGl &&
          autoSpinRef.current &&
          !userDragging &&
          !camTransitionActive;
        controls.autoRotate = shouldAutoRotate;
        const controlsMoved = controls.update();
        if (shouldAutoRotate || (controls.enableDamping && controlsMoved)) {
          needsNext = true;
        }

        renderer.render(scene, camera);

        const done = () => {
          renderBusy = false;
          if (!disposed && (renderDirty || needsNext)) {
            requestRender();
          }
        };

        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    };

    requestRenderFnRef.current = requestRender;

    swapModelFnRef.current = (item: ProductItem) => {
      loadProductModel(item);
      requestRender();
    };

    presetTriggerRef.current = (presetId: CameraPresetId) => {
      const cfg = CAMERA_PRESETS[presetId];
      camGoalPos.set(...cfg.pos);
      camGoalTarget.set(...cfg.target);
      camTransitionActive = true;
      requestRender();
    };

    controls.addEventListener('change', requestRender);
    const onControlStart = () => {
      userDragging = true;
      camTransitionActive = false;
      requestRender();
    };
    const onControlEnd = () => {
      userDragging = false;
      requestRender();
    };
    controls.addEventListener('start', onControlStart);
    controls.addEventListener('end', onControlEnd);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
      cancelAnimationFrame(rafId);
      clearTimeout(timerId);
    };
    const onContextRestored = () => {
      setContextLost(false);
      requestRender();
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry || disposed) return;
      const w = Math.max(Math.round(entry.contentRect.width), 200);
      const h = Math.max(Math.round(entry.contentRect.height), 200);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    });
    resizeObserver.observe(host);

    requestRender();

    return () => {
      disposed = true;
      swapModelFnRef.current = null;
      presetTriggerRef.current = null;
      requestRenderFnRef.current = null;

      cancelAnimationFrame(rafId);
      clearTimeout(timerId);
      resizeObserver.disconnect();
      controls.removeEventListener('change', requestRender);
      controls.removeEventListener('start', onControlStart);
      controls.removeEventListener('end', onControlEnd);
      controls.dispose();

      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);

      if (currentBuilt) {
        stageGroup.remove(currentBuilt.root);
        currentBuilt.dispose();
        currentBuilt = null;
      }

      pedestalGeo.dispose();
      pedestalMat.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      shadowGeo.dispose();
      shadowMat.dispose();
      shadowTex.dispose();
      envRT.dispose();

      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, []);

  const handleSelectPreset = (presetId: CameraPresetId) => {
    setActivePreset(presetId);
    presetTriggerRef.current?.(presetId);
  };

  return (
    <div
      className={`relative overflow-hidden rounded-xl border border-slate-200 bg-[#EEF4F1] select-none ${heightClass} ${className}`}
    >
      {/* Isolated WebGL Canvas Container */}
      <div
        ref={hostRef}
        className="h-full w-full cursor-grab active:cursor-grabbing"
        aria-label={`Interactive 3D pack preview of ${product.name}`}
      />

      {contextLost && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#EEF4F1] p-6 text-center">
          <p className="font-display text-base font-bold text-slate-900">
            {product.name}
          </p>
          <p className="mt-1 text-xs text-slate-600">
            3D preview paused on this device. Product specifications and billing remain active.
          </p>
        </div>
      )}

      {/* Minimal Top-Left Pack Identity (opaque, zero blur over WebGL) */}
      {showProductBadge && !contextLost && (
        <div className="pointer-events-none absolute top-3 left-3 max-w-[calc(100%-24px)] rounded-lg border border-slate-200 bg-white px-3 py-2 shadow-xs">
          <div className="truncate font-mono text-[10px] font-semibold text-[#0F766E]">
            {product.brand} · 3D Pack
          </div>
          <div className="truncate font-display text-xs font-bold text-slate-900 sm:text-sm">
            {product.name}
          </div>
          <div className="truncate font-mono text-[11px] text-slate-500 tabular-nums">
            {product.packSize}
          </div>
        </div>
      )}

      {/* Collapsible Unified Bottom Control Dock (opaque, zero blur over WebGL) */}
      {!contextLost && (
        <div className="pointer-events-none absolute inset-x-3 bottom-3 flex flex-col items-center">
          <button
            type="button"
            onClick={() => setHudCollapsed((prev) => !prev)}
            aria-label={hudCollapsed ? 'Show 3D controls' : 'Hide 3D controls'}
            className="pointer-events-auto mb-1.5 inline-flex min-h-[32px] items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-600 shadow-xs hover:text-slate-900"
          >
            {hudCollapsed ? (
              <>
                <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Controls</span>
              </>
            ) : (
              <>
                <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Hide</span>
              </>
            )}
          </button>

          {!hudCollapsed && (
            <div className="pointer-events-auto flex max-w-full flex-wrap items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white p-1.5 shadow-sm">
              {/* Explode Pack */}
              <button
                type="button"
                onClick={() => setExploded((prev) => !prev)}
                aria-pressed={exploded}
                className={`inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-lg px-3 text-xs font-semibold whitespace-nowrap transition-colors ${
                  exploded
                    ? 'bg-[#0D9488] text-white'
                    : 'text-slate-800 hover:bg-slate-100'
                }`}
              >
                <Layers className="h-4 w-4" aria-hidden="true" />
                <span>{exploded ? 'Assemble' : 'Explode'}</span>
              </button>

              {/* Camera Presets */}
              <div className="flex items-center gap-0.5 rounded-lg bg-slate-100 p-0.5">
                {(['hero', 'front', 'top'] as CameraPresetId[]).map((presetId) => (
                  <button
                    key={presetId}
                    type="button"
                    onClick={() => handleSelectPreset(presetId)}
                    className={`min-h-[36px] rounded-md px-2.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                      activePreset === presetId
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {CAMERA_PRESETS[presetId].label}
                  </button>
                ))}
              </div>

              {/* Auto-Spin */}
              <button
                type="button"
                onClick={() => setAutoSpin((prev) => !prev)}
                aria-pressed={autoSpin}
                className={`inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                  autoSpin && !isReducedMotion
                    ? 'bg-teal-50 text-[#0F766E]'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Spin</span>
              </button>

              {/* Reset View */}
              <button
                type="button"
                onClick={() => {
                  setExploded(false);
                  handleSelectPreset('hero');
                }}
                aria-label="Reset 3D camera view"
                className="inline-flex min-h-[40px] min-w-[40px] shrink-0 items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
