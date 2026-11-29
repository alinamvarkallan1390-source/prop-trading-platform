import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, RotateCcw } from 'lucide-react';
import { SiteConfig } from '../types/site';

interface InteractiveRose3DProps {
  config: SiteConfig['rose'];
}

function buildRosePetalGeometry(layerRatio: number): THREE.BufferGeometry {
  const segU = 16;
  const segV = 20;
  const geom = new THREE.BufferGeometry();
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const height = 0.88 + layerRatio * 0.58;
  const maxWidth = 0.42 + layerRatio * 0.46;

  for (let iv = 0; iv <= segV; iv++) {
    const v = iv / segV; // 0 = base at stem, 1 = top lip
    // Authentic rounded rose petal silhouette: narrow base, lush wide upper belly, gentle heart cleft
    const widthCurve = Math.pow(Math.sin(v * Math.PI * 0.88), 0.72);
    const cleft = v > 0.85 ? 1 - 0.06 * Math.cos(((v - 0.85) / 0.15) * Math.PI) : 1;

    for (let iu = 0; iu <= segU; iu++) {
      const u = (iu / segU) * 2 - 1; // -1..1
      const x = u * maxWidth * widthCurve;
      const y = v * height * cleft * (1 - 0.05 * (1 - u * u) * (v > 0.88 ? 1 : 0));

      // Concave velvet bowl + outward recurved lip on outer petals
      const bowl = (1 - u * u) * Math.sin(v * Math.PI) * (0.22 + 0.08 * (1 - layerRatio));
      const lipCurl =
        v > 0.68
          ? -Math.pow((v - 0.68) / 0.32, 2.1) *
            (0.12 + layerRatio * 0.28) *
            (0.55 + 0.45 * Math.abs(u))
          : 0;
      const z = bowl + lipCurl;

      positions.push(x, y, z);
      uvs.push(iu / segU, v);
    }
  }

  for (let iv = 0; iv < segV; iv++) {
    for (let iu = 0; iu < segU; iu++) {
      const a = iv * (segU + 1) + iu;
      const b = a + 1;
      const c = a + (segU + 1);
      const d = c + 1;
      indices.push(a, b, d);
      indices.push(a, d, c);
    }
  }

  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  return geom;
}

function buildLeafGeometry(): THREE.BufferGeometry {
  const segU = 10;
  const segV = 14;
  const geom = new THREE.BufferGeometry();
  const positions: number[] = [];
  const indices: number[] = [];

  for (let iv = 0; iv <= segV; iv++) {
    const v = iv / segV;
    const width = Math.sin(v * Math.PI) * (1 - 0.25 * v) * 0.28;
    for (let iu = 0; iu <= segU; iu++) {
      const u = (iu / segU) * 2 - 1;
      const x = u * width;
      const y = v * 0.85;
      const z = Math.abs(u) * 0.05 - Math.pow(v, 1.8) * 0.18;
      positions.push(x, y, z);
    }
  }

  for (let iv = 0; iv < segV; iv++) {
    for (let iu = 0; iu < segU; iu++) {
      const a = iv * (segU + 1) + iu;
      const b = a + 1;
      const c = a + (segU + 1);
      const d = c + 1;
      indices.push(a, b, d);
      indices.push(a, d, c);
    }
  }

  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  return geom;
}

export const InteractiveRose3D: React.FC<InteractiveRose3DProps> = ({ config }) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [isBloomed, setIsBloomed] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);

  const toggleBloomRef = useRef<((targetBloom: boolean) => void) | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      40,
      container.clientWidth / Math.max(1, container.clientHeight),
      0.1,
      40
    );
    camera.position.set(0, 1.55, 5.1);
    camera.lookAt(0, 0.25, 0);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    container.appendChild(renderer.domElement);

    // Three-point luxury lighting
    const ambient = new THREE.AmbientLight(0xffe5ec, 0.72);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xfff1d6, 2.5);
    keyLight.position.set(3.5, 5.5, 4.2);
    scene.add(keyLight);

    const crimsonFill = new THREE.PointLight(0xe02454, 2.2, 14);
    crimsonFill.position.set(-3.5, 1.8, 3.0);
    scene.add(crimsonFill);

    const goldRim = new THREE.SpotLight(0xffcf6e, 3.4, 16, Math.PI / 4, 0.6);
    goldRim.position.set(0, 4.5, -4.2);
    scene.add(goldRim);

    const roseRoot = new THREE.Group();
    roseRoot.position.y = 0.15;
    scene.add(roseRoot);

    // Stem (graceful subtle S-curve)
    const stemCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -2.35, 0.08),
      new THREE.Vector3(-0.06, -1.35, -0.03),
      new THREE.Vector3(0.03, -0.55, 0.02),
      new THREE.Vector3(0, 0.02, 0),
    ]);
    const stemGeom = new THREE.TubeGeometry(stemCurve, 28, 0.055, 12, false);
    const greenMat = new THREE.MeshStandardMaterial({
      color: 0x1b4728,
      roughness: 0.55,
      metalness: 0.08,
      side: THREE.DoubleSide,
    });
    const stemMesh = new THREE.Mesh(stemGeom, greenMat);
    roseRoot.add(stemMesh);

    // Receptacle / Calyx base
    const calyxBaseGeom = new THREE.SphereGeometry(0.18, 16, 14);
    calyxBaseGeom.scale(1, 1.25, 1);
    const calyxBase = new THREE.Mesh(calyxBaseGeom, greenMat);
    calyxBase.position.y = -0.04;
    roseRoot.add(calyxBase);

    // Leaves on stem
    const leafGeom = buildLeafGeometry();
    const leaf1 = new THREE.Mesh(leafGeom, greenMat);
    leaf1.position.set(-0.04, -0.95, 0);
    leaf1.rotation.set(0.55, 0.4, 0.95);
    roseRoot.add(leaf1);

    const leaf2 = new THREE.Mesh(leafGeom, greenMat);
    leaf2.position.set(0.04, -1.45, 0.02);
    leaf2.rotation.set(0.5, -0.5, -0.92);
    leaf2.scale.setScalar(0.92);
    roseRoot.add(leaf2);

    // 5 Sepals beneath petals
    const sepalPivots: THREE.Group[] = [];
    for (let s = 0; s < 5; s++) {
      const pivot = new THREE.Group();
      pivot.rotation.y = (s / 5) * Math.PI * 2;
      const sep = new THREE.Mesh(leafGeom, greenMat);
      sep.scale.set(0.45, 0.62, 0.45);
      sep.position.z = 0.11;
      pivot.add(sep);
      pivot.rotation.x = 0.65;
      roseRoot.add(pivot);
      sepalPivots.push(pivot);
    }

    // 42 Parametric Velvet Petals arranged in Golden Angle Phyllotaxis
    const totalPetals = 42;
    const goldenAngle = 2.39996323; // 137.508 deg in radians
    const geometriesToDispose: THREE.BufferGeometry[] = [stemGeom, calyxBaseGeom, leafGeom];
    const materialsToDispose: THREE.Material[] = [greenMat];

    interface PetalRig {
      pivot: THREE.Group;
      mesh: THREE.Mesh;
      closedTilt: number;
      openTilt: number;
      layerRatio: number;
    }

    const petalRigs: PetalRig[] = [];

    for (let i = 0; i < totalPetals; i++) {
      const layerRatio = i / (totalPetals - 1); // 0 = innermost core, 1 = outermost royal petals
      const geom = buildRosePetalGeometry(layerRatio);
      geometriesToDispose.push(geom);

      // Rich crimson gradient: deeper ruby core -> luminous velvet crimson -> warm gold-kissed outer sheen
      const hue = 0.968 + layerRatio * 0.012;
      const sat = 0.88 - layerRatio * 0.06;
      const light = 0.16 + layerRatio * 0.17;
      const color = new THREE.Color().setHSL(hue % 1, sat, light);

      const mat = new THREE.MeshPhysicalMaterial({
        color,
        emissive: new THREE.Color().setHSL(0.97, 0.9, 0.04 + layerRatio * 0.02),
        roughness: 0.44,
        metalness: 0.05,
        clearcoat: 0.18,
        clearcoatRoughness: 0.45,
        sheen: 1.0,
        sheenRoughness: 0.35,
        sheenColor: new THREE.Color(layerRatio > 0.65 ? 0xffd7a8 : 0xff8da8),
        side: THREE.DoubleSide,
      });
      materialsToDispose.push(mat);

      const holder = new THREE.Group();
      holder.rotation.y = i * goldenAngle;

      const pivot = new THREE.Group();
      const radiusOffset = 0.03 + Math.pow(layerRatio, 1.15) * 0.24;
      const heightOffset = 0.06 - layerRatio * 0.07;
      pivot.position.set(0, heightOffset, radiusOffset);

      const mesh = new THREE.Mesh(geom, mat);
      pivot.add(mesh);
      holder.add(pivot);
      roseRoot.add(holder);

      // Closed bud tilts inward/upright; bloomed state opens progressively wider
      const closedTilt = -0.14 + layerRatio * 0.26;
      const openTilt = 0.06 + Math.pow(layerRatio, 1.08) * 1.18;

      pivot.rotation.x = closedTilt;
      petalRigs.push({ pivot, mesh, closedTilt, openTilt, layerRatio });
    }

    // Golden dewdrops / floating aura particles around the rose
    const auraCount = 90;
    const auraGeom = new THREE.BufferGeometry();
    const auraPositions = new Float32Array(auraCount * 3);
    const auraRadii = new Float32Array(auraCount);
    const auraAngles = new Float32Array(auraCount);
    const auraHeights = new Float32Array(auraCount);

    for (let i = 0; i < auraCount; i++) {
      auraRadii[i] = 0.65 + Math.random() * 1.85;
      auraAngles[i] = Math.random() * Math.PI * 2;
      auraHeights[i] = (Math.random() - 0.35) * 2.6;
      auraPositions[i * 3] = Math.cos(auraAngles[i]) * auraRadii[i];
      auraPositions[i * 3 + 1] = auraHeights[i];
      auraPositions[i * 3 + 2] = Math.sin(auraAngles[i]) * auraRadii[i];
    }
    auraGeom.setAttribute('position', new THREE.BufferAttribute(auraPositions, 3));
    geometriesToDispose.push(auraGeom);

    const glowCanvas = document.createElement('canvas');
    glowCanvas.width = 64;
    glowCanvas.height = 64;
    const gCtx = glowCanvas.getContext('2d');
    if (gCtx) {
      const gr = gCtx.createRadialGradient(32, 32, 0, 32, 32, 32);
      gr.addColorStop(0, 'rgba(255, 248, 220, 1)');
      gr.addColorStop(0.4, 'rgba(212, 175, 55, 0.85)');
      gr.addColorStop(1, 'rgba(212, 175, 55, 0)');
      gCtx.fillStyle = gr;
      gCtx.fillRect(0, 0, 64, 64);
    }
    const glowTex = new THREE.CanvasTexture(glowCanvas);
    const auraMat = new THREE.PointsMaterial({
      size: 0.11,
      map: glowTex,
      transparent: true,
      opacity: 0.65,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    materialsToDispose.push(auraMat);
    const auraPoints = new THREE.Points(auraGeom, auraMat);
    scene.add(auraPoints);

    // Bloom controller using GSAP
    const state = { bloom: 0, auraBoost: 0 };

    const applyBloomState = (b: number) => {
      for (const rig of petalRigs) {
        // Outer petals start opening slightly earlier, inner petals unfurl gracefully right after
        const staggerStart = (1 - rig.layerRatio) * 0.28;
        const localProgress = THREE.MathUtils.clamp((b - staggerStart) / (1 - staggerStart), 0, 1);
        const eased =
          localProgress < 0.5
            ? 2 * localProgress * localProgress
            : 1 - Math.pow(-2 * localProgress + 2, 2) / 2;
        rig.pivot.rotation.x = THREE.MathUtils.lerp(rig.closedTilt, rig.openTilt, eased);
      }
      sepalPivots.forEach((sp) => {
        sp.rotation.x = THREE.MathUtils.lerp(0.55, 1.38, b);
      });
    };
    applyBloomState(0);

    toggleBloomRef.current = (targetBloom: boolean) => {
      setIsAnimating(true);
      gsap.killTweensOf(state);
      gsap.to(state, {
        bloom: targetBloom ? 1 : 0,
        duration: targetBloom ? 3.1 : 1.8,
        ease: 'power2.inOut',
        onUpdate: () => applyBloomState(state.bloom),
        onComplete: () => {
          setIsBloomed(targetBloom);
          setIsAnimating(false);
        },
      });
      if (targetBloom) {
        setIsBloomed(true);
        gsap.fromTo(
          state,
          { auraBoost: 1 },
          { auraBoost: 0, duration: 2.8, ease: 'power2.out' }
        );
        gsap.to(roseRoot.rotation, {
          y: roseRoot.rotation.y + Math.PI * 1.15,
          duration: 3.1,
          ease: 'power2.out',
        });
      }
    };

    // Pointer drag rotation + click detection
    let isDragging = false;
    let prevX = 0;
    let prevY = 0;
    let movedDist = 0;
    let userVelY = 0;

    const dom = renderer.domElement;
    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      prevX = e.clientX;
      prevY = e.clientY;
      movedDist = 0;
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - prevX;
      const dy = e.clientY - prevY;
      movedDist += Math.abs(dx) + Math.abs(dy);
      prevX = e.clientX;
      prevY = e.clientY;
      userVelY = dx * 0.008;
      roseRoot.rotation.y += userVelY;
      roseRoot.rotation.x = THREE.MathUtils.clamp(
        roseRoot.rotation.x + dy * 0.004,
        -0.38,
        0.52
      );
    };
    const onPointerUp = () => {
      if (isDragging && movedDist < 10) {
        if (state.bloom < 0.5) {
          toggleBloomRef.current?.(true);
        } else {
          // Gentle joyful spin + sparkle burst if already bloomed
          gsap.fromTo(
            state,
            { auraBoost: 1 },
            { auraBoost: 0, duration: 2.2, ease: 'power2.out' }
          );
          gsap.to(roseRoot.rotation, {
            y: roseRoot.rotation.y + Math.PI * 0.85,
            duration: 1.8,
            ease: 'power2.out',
          });
        }
      }
      isDragging = false;
    };

    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    let raf = 0;
    const clock = new THREE.Clock();

    const renderLoop = () => {
      raf = requestAnimationFrame(renderLoop);
      const t = clock.getElapsedTime();

      if (!isDragging) {
        roseRoot.rotation.y += 0.0045;
      }
      // Subtle organic breathing motion
      roseRoot.position.y = 0.15 + Math.sin(t * 1.4) * 0.045;

      const arr = auraGeom.attributes.position.array as Float32Array;
      for (let i = 0; i < auraCount; i++) {
        auraAngles[i] += 0.004 + state.auraBoost * 0.025;
        const r = auraRadii[i] * (1 + state.auraBoost * 0.28);
        arr[i * 3] = Math.cos(auraAngles[i]) * r;
        arr[i * 3 + 1] =
          auraHeights[i] + Math.sin(t * 1.2 + i) * 0.12 + state.auraBoost * 0.25;
        arr[i * 3 + 2] = Math.sin(auraAngles[i]) * r;
      }
      auraGeom.attributes.position.needsUpdate = true;
      auraMat.opacity = 0.58 + state.auraBoost * 0.4;

      renderer.render(scene, camera);
    };
    renderLoop();

    return () => {
      cancelAnimationFrame(raf);
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('resize', onResize);
      geometriesToDispose.forEach((g) => g.dispose());
      materialsToDispose.forEach((m) => m.dispose());
      glowTex.dispose();
      renderer.dispose();
      if (dom.parentNode === container) {
        container.removeChild(dom);
      }
    };
  }, []);

  return (
    <section
      id="section-rose"
      className="relative py-24 sm:py-32 px-4 sm:px-8 overflow-hidden"
    >
      {/* Radial velvet crimson spotlight */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 48%, rgba(163, 29, 64, 0.28) 0%, rgba(212, 175, 55, 0.08) 34%, transparent 70%)',
        }}
      />

      <div className="relative z-10 max-w-5xl mx-auto text-center">
        <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs sm:text-sm font-medium bg-[#2a0712]/80 border border-gold-500/35 text-gold-200 mb-4">
          <Sparkles className="w-3.5 h-3.5 text-gold-400" />
          {config.badge}
        </span>

        <h2 className="text-3xl sm:text-5xl font-extrabold text-gold-gradient leading-tight mb-3">
          {config.title}
        </h2>

        <p className="text-cream-200/80 text-sm sm:text-base max-w-xl mx-auto mb-6">
          {isBloomed ? config.subtextAfterBloom : config.instructionBefore}
        </p>

        {/* 3D Interactive Canvas Frame */}
        <div className="relative mx-auto max-w-2xl">
          <div
            ref={mountRef}
            role="button"
            tabIndex={0}
            aria-label="گل رز سه‌بعدی تعاملی — برای باز شدن گلبرگ‌ها کلیک کنید"
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                toggleBloomRef.current?.(!isBloomed);
              }
            }}
            className="w-full h-[390px] sm:h-[470px] cursor-grab active:cursor-grabbing rounded-3xl border border-gold-500/25 bg-gradient-to-b from-[#1d050d]/70 via-[#0e0307]/80 to-[#18040b]/75 shadow-gold-glow backdrop-blur-md touch-none select-none"
          />

          {/* Interactive Action Pill */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            {!isBloomed ? (
              <button
                type="button"
                disabled={isAnimating}
                onClick={() => toggleBloomRef.current?.(true)}
                className="group relative inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full font-bold text-sm sm:text-base text-[#1b050b] bg-gradient-to-r from-gold-200 via-gold-400 to-gold-300 shadow-gold-glow hover:scale-105 active:scale-95 transition-all duration-300"
              >
                <Sparkles className="w-4 h-4 text-[#5c0f24]" />
                <span>شکفتن گلبرگ‌های رز برای مامان</span>
              </button>
            ) : (
              <button
                type="button"
                disabled={isAnimating}
                onClick={() => toggleBloomRef.current?.(false)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm text-gold-200 border border-gold-500/35 bg-[#1e060e]/80 hover:bg-[#2d0915] transition-all"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>بستن غنچه و تماشای دوباره شکفتن</span>
              </button>
            )}
          </div>
        </div>

        {/* Poetic Reveal Quote After Bloom */}
        <AnimatePresence>
          {isBloomed && (
            <motion.div
              initial={{ opacity: 0, y: 24, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.96 }}
              transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
              className="mt-10 mx-auto max-w-2xl luxury-glass rounded-3xl p-6 sm:p-9 border border-gold-400/40 shadow-gold-glow"
            >
              <p className="text-2xl sm:text-4xl font-extrabold text-crimson-gold leading-relaxed">
                «{config.quoteAfterBloom}»
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
};
