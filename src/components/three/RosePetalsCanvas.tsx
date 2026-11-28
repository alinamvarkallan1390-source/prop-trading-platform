import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

interface RosePetalsCanvasProps {
  burst?: boolean;
  density?: 'normal' | 'subtle';
  className?: string;
}

function createCurvedPetalGeometry(): THREE.BufferGeometry {
  const segU = 10;
  const segV = 12;
  const geom = new THREE.BufferGeometry();
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let iv = 0; iv <= segV; iv++) {
    const v = iv / segV; // 0 = base, 1 = tip
    // Tear/heart-like width profile of a real rose petal
    const widthProfile = Math.sin(v * Math.PI * 0.92) * (0.55 + 0.55 * v);
    const notch = v > 0.82 ? 1 - 0.14 * Math.pow((v - 0.82) / 0.18, 2) : 1;

    for (let iu = 0; iu <= segU; iu++) {
      const u = (iu / segU) * 2 - 1; // -1..1
      const x = u * 0.28 * widthProfile;
      const y = (v * notch - 0.5) * 0.62;
      // Cupped curvature + delicate curled tip
      const cupZ = (1 - u * u) * Math.sin(v * Math.PI) * 0.09;
      const curlZ = v > 0.7 ? -Math.pow((v - 0.7) / 0.3, 2) * 0.06 : 0;
      const z = cupZ + curlZ;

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

export const RosePetalsCanvas: React.FC<RosePetalsCanvasProps> = ({
  burst = false,
  density = 'normal',
  className = 'fixed inset-0 pointer-events-none z-0',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const burstRef = useRef(burst);
  burstRef.current = burst;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const isMobile = window.innerWidth < 768;
    const petalCount =
      density === 'subtle' ? (isMobile ? 18 : 30) : isMobile ? 28 : 48;
    const sparkCount = isMobile ? 45 : 85;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      52,
      container.clientWidth / Math.max(1, container.clientHeight),
      0.1,
      50
    );
    camera.position.z = 7.5;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isMobile,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const ambient = new THREE.AmbientLight(0xffd9df, 0.9);
    scene.add(ambient);

    const goldLight = new THREE.PointLight(0xffd27d, 2.6, 25);
    goldLight.position.set(3, 4, 6);
    scene.add(goldLight);

    const crimsonLight = new THREE.PointLight(0xd92656, 2.1, 25);
    crimsonLight.position.set(-4, -2, 5);
    scene.add(crimsonLight);

    const petalGeom = createCurvedPetalGeometry();
    const materials = [
      new THREE.MeshPhysicalMaterial({
        color: 0x9b1436,
        emissive: 0x26030c,
        roughness: 0.48,
        metalness: 0.06,
        sheen: 0.9,
        sheenColor: new THREE.Color(0xff9eb5),
        side: THREE.DoubleSide,
      }),
      new THREE.MeshPhysicalMaterial({
        color: 0x760c27,
        emissive: 0x1c0208,
        roughness: 0.52,
        metalness: 0.08,
        sheen: 0.85,
        sheenColor: new THREE.Color(0xffc99e),
        side: THREE.DoubleSide,
      }),
      new THREE.MeshPhysicalMaterial({
        color: 0xb81d45,
        emissive: 0x2d040f,
        roughness: 0.44,
        metalness: 0.05,
        sheen: 0.95,
        sheenColor: new THREE.Color(0xffbfd0),
        side: THREE.DoubleSide,
      }),
    ];

    interface PetalData {
      mesh: THREE.Mesh;
      speedY: number;
      swayAmp: number;
      swayFreq: number;
      phase: number;
      rotSpeedX: number;
      rotSpeedY: number;
      rotSpeedZ: number;
      baseX: number;
    }

    const petals: PetalData[] = [];
    for (let i = 0; i < petalCount; i++) {
      const mesh = new THREE.Mesh(petalGeom, materials[i % materials.length]);
      const scale = 0.48 + Math.random() * 0.62;
      mesh.scale.setScalar(scale);
      const baseX = (Math.random() - 0.5) * 13;
      mesh.position.set(
        baseX,
        (Math.random() - 0.5) * 11,
        (Math.random() - 0.5) * 6 - 0.5
      );
      mesh.rotation.set(
        Math.random() * Math.PI * 2,
        Math.random() * Math.PI * 2,
        Math.random() * Math.PI * 2
      );
      scene.add(mesh);

      petals.push({
        mesh,
        baseX,
        speedY: 0.008 + Math.random() * 0.014,
        swayAmp: 0.35 + Math.random() * 0.75,
        swayFreq: 0.4 + Math.random() * 0.7,
        phase: Math.random() * Math.PI * 2,
        rotSpeedX: (Math.random() - 0.5) * 0.018,
        rotSpeedY: (Math.random() - 0.5) * 0.022,
        rotSpeedZ: (Math.random() - 0.5) * 0.014,
      });
    }

    // Golden bokeh dust particles
    const sparkGeom = new THREE.BufferGeometry();
    const sparkPos = new Float32Array(sparkCount * 3);
    for (let i = 0; i < sparkCount; i++) {
      sparkPos[i * 3] = (Math.random() - 0.5) * 15;
      sparkPos[i * 3 + 1] = (Math.random() - 0.5) * 12;
      sparkPos[i * 3 + 2] = (Math.random() - 0.5) * 7;
    }
    sparkGeom.setAttribute('position', new THREE.BufferAttribute(sparkPos, 3));

    // Soft circular glow sprite via canvas texture
    const spriteCanvas = document.createElement('canvas');
    spriteCanvas.width = 64;
    spriteCanvas.height = 64;
    const sCtx = spriteCanvas.getContext('2d');
    if (sCtx) {
      const grad = sCtx.createRadialGradient(32, 32, 0, 32, 32, 32);
      grad.addColorStop(0, 'rgba(255, 245, 210, 1)');
      grad.addColorStop(0.35, 'rgba(226, 182, 74, 0.75)');
      grad.addColorStop(1, 'rgba(212, 175, 55, 0)');
      sCtx.fillStyle = grad;
      sCtx.fillRect(0, 0, 64, 64);
    }
    const sparkTex = new THREE.CanvasTexture(spriteCanvas);
    const sparkMat = new THREE.PointsMaterial({
      size: isMobile ? 0.16 : 0.13,
      map: sparkTex,
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const sparks = new THREE.Points(sparkGeom, sparkMat);
    scene.add(sparks);

    let pointerX = 0;
    let pointerY = 0;
    const onPointerMove = (e: PointerEvent) => {
      pointerX = (e.clientX / window.innerWidth - 0.5) * 2;
      pointerY = -(e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();
      const speedMult = burstRef.current ? 3.8 : 1.0;

      camera.position.x += (pointerX * 0.45 - camera.position.x) * 0.04;
      camera.position.y += (pointerY * 0.3 - camera.position.y) * 0.04;
      camera.lookAt(0, 0, 0);

      for (const p of petals) {
        p.mesh.position.y -= p.speedY * speedMult;
        p.mesh.position.x =
          p.baseX + Math.sin(elapsed * p.swayFreq + p.phase) * p.swayAmp;

        if (burstRef.current) {
          p.mesh.position.z += 0.045;
        }

        p.mesh.rotation.x += p.rotSpeedX * speedMult;
        p.mesh.rotation.y += p.rotSpeedY * speedMult;
        p.mesh.rotation.z += p.rotSpeedZ * speedMult;

        if (p.mesh.position.y < -6.2) {
          p.mesh.position.y = 6.2;
          p.baseX = (Math.random() - 0.5) * 13;
        }
        if (p.mesh.position.z > 6.5) {
          p.mesh.position.z = -3.5;
        }
      }

      const posArr = sparkGeom.attributes.position.array as Float32Array;
      for (let i = 0; i < sparkCount; i++) {
        posArr[i * 3 + 1] += 0.004 * speedMult;
        if (posArr[i * 3 + 1] > 6.2) {
          posArr[i * 3 + 1] = -6.2;
        }
      }
      sparkGeom.attributes.position.needsUpdate = true;
      sparks.rotation.y = elapsed * 0.03;

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      petalGeom.dispose();
      materials.forEach((m) => m.dispose());
      sparkGeom.dispose();
      sparkTex.dispose();
      sparkMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [density]);

  return <div ref={containerRef} className={className} aria-hidden="true" />;
};
