import { memo, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import type { BengaluruTimeInfo } from '../utils/bengaluruTime';

interface SpaceCanvasProps {
  timeInfo: BengaluruTimeInfo;
  reducedMotion: boolean;
  overdrive: boolean;
}

const NEBULA_VERTEX = /* glsl */ `
  varying vec3 vWorldPos;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

// Lightweight analytical nebula shader — ~10x faster than 3D hash noise on laptops & high-DPI displays.
const NEBULA_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform vec3 uColorC;
  uniform float uOverdrive;
  varying vec3 vWorldPos;

  void main() {
    vec3 dir = normalize(vWorldPos);
    float t = uTime * 0.18;
    float w1 = sin(dir.x * 3.1 + t + cos(dir.y * 2.4 - t * 0.6)) * 0.5 + 0.5;
    float w2 = cos(dir.z * 2.8 - t * 0.7 + sin(dir.x * 2.1 + dir.y * 1.9)) * 0.5 + 0.5;
    float cloud = smoothstep(0.22, 0.92, w1 * 0.58 + w2 * 0.42);

    vec3 base = mix(vec3(0.012, 0.024, 0.07), uColorA, cloud * 0.46);
    base = mix(base, uColorB, smoothstep(0.38, 0.95, w2) * 0.36);
    float horizon = pow(1.0 - abs(dir.y), 3.0);
    base += uColorC * horizon * 0.25;

    if (uOverdrive > 0.01) {
      base += vec3(0.16, 0.03, 0.2) * cloud * uOverdrive;
    }

    gl_FragColor = vec4(base, 1.0);
  }
`;

export const SpaceCanvas = memo(function SpaceCanvas({
  timeInfo,
  reducedMotion,
  overdrive,
}: SpaceCanvasProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  const uniformsRef = useRef<{
    uTime: { value: number };
    uColorA: { value: THREE.Color };
    uColorB: { value: THREE.Color };
    uColorC: { value: THREE.Color };
    uOverdrive: { value: number };
  } | null>(null);

  const targetColorsRef = useRef({
    a: new THREE.Color(...timeInfo.nebulaA),
    b: new THREE.Color(...timeInfo.nebulaB),
    c: new THREE.Color(...timeInfo.nebulaC),
    starOpacity: timeInfo.starOpacity,
    overdrive: overdrive ? 1 : 0,
  });

  useEffect(() => {
    targetColorsRef.current = {
      a: new THREE.Color(...timeInfo.nebulaA),
      b: new THREE.Color(...timeInfo.nebulaB),
      c: new THREE.Color(...timeInfo.nebulaC),
      starOpacity: timeInfo.starOpacity,
      overdrive: overdrive ? 1 : 0,
    };
  }, [timeInfo, overdrive]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: false,
        alpha: false,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 1.0);
    renderer.setPixelRatio(dpr);
    renderer.setSize(window.innerWidth, window.innerHeight);
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(56, window.innerWidth / window.innerHeight, 0.1, 160);
    camera.position.set(0, 0.4, 10.5);

    // 1. Lightweight GLSL Nebula Sky Dome
    const nebulaUniforms = {
      uTime: { value: 0 },
      uColorA: { value: new THREE.Color(...timeInfo.nebulaA) },
      uColorB: { value: new THREE.Color(...timeInfo.nebulaB) },
      uColorC: { value: new THREE.Color(...timeInfo.nebulaC) },
      uOverdrive: { value: overdrive ? 1 : 0 },
    };
    uniformsRef.current = nebulaUniforms;

    const skyGeo = new THREE.SphereGeometry(75, 20, 14);
    const skyMat = new THREE.ShaderMaterial({
      vertexShader: NEBULA_VERTEX,
      fragmentShader: NEBULA_FRAGMENT,
      uniforms: nebulaUniforms,
      side: THREE.BackSide,
      depthWrite: false,
    });
    const skyMesh = new THREE.Mesh(skyGeo, skyMat);
    scene.add(skyMesh);

    // 2. Procedural multi-depth starfield
    const isCompact = window.innerWidth < 768;
    const starCount = isCompact ? 420 : 780;
    const starPositions = new Float32Array(starCount * 3);
    const starColors = new Float32Array(starCount * 3);
    const colorPool = [
      new THREE.Color('#eef7ff'),
      new THREE.Color('#7de8ff'),
      new THREE.Color('#9ab6ff'),
      new THREE.Color('#cbb6ff'),
    ];

    for (let i = 0; i < starCount; i++) {
      const r = 18 + Math.random() * 44;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      starPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPositions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      starPositions[i * 3 + 2] = r * Math.cos(phi);
      const c = colorPool[i % colorPool.length];
      starColors[i * 3] = c.r;
      starColors[i * 3 + 1] = c.g;
      starColors[i * 3 + 2] = c.b;
    }

    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    starGeo.setAttribute('color', new THREE.BufferAttribute(starColors, 3));
    const starMat = new THREE.PointsMaterial({
      size: isCompact ? 0.14 : 0.13,
      vertexColors: true,
      transparent: true,
      opacity: timeInfo.starOpacity,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);

    // 3. Ambient Hero Geometric Core & Orbital Rings
    const coreGroup = new THREE.Group();
    coreGroup.position.set(isCompact ? 0 : 3.65, 0.35, -2.2);
    scene.add(coreGroup);

    const icoGeo = new THREE.IcosahedronGeometry(1.55, 1);
    const wireMat = new THREE.MeshBasicMaterial({
      color: 0x38e8ff,
      wireframe: true,
      transparent: true,
      opacity: 0.26,
    });
    const coreWire = new THREE.Mesh(icoGeo, wireMat);
    coreGroup.add(coreWire);

    const innerGeo = new THREE.SphereGeometry(0.68, 28, 28);
    const innerMat = new THREE.MeshBasicMaterial({
      color: 0x164ca8,
      transparent: true,
      opacity: 0.42,
    });
    const innerOrb = new THREE.Mesh(innerGeo, innerMat);
    coreGroup.add(innerOrb);

    const ringGeo1 = new THREE.TorusGeometry(2.55, 0.014, 12, 96);
    const ringMat1 = new THREE.MeshBasicMaterial({
      color: 0x4f8cff,
      transparent: true,
      opacity: 0.34,
    });
    const ring1 = new THREE.Mesh(ringGeo1, ringMat1);
    ring1.rotation.set(Math.PI * 0.42, 0.25, 0.1);
    coreGroup.add(ring1);

    const ringGeo2 = new THREE.TorusGeometry(3.25, 0.01, 12, 112);
    const ringMat2 = new THREE.MeshBasicMaterial({
      color: 0x38e8ff,
      transparent: true,
      opacity: 0.22,
    });
    const ring2 = new THREE.Mesh(ringGeo2, ringMat2);
    ring2.rotation.set(Math.PI * 0.54, -0.32, 0.3);
    coreGroup.add(ring2);

    let pointerX = 0;
    let pointerY = 0;
    let scrollProgress = 0;

    const onPointerMove = (e: PointerEvent) => {
      pointerX = (e.clientX / window.innerWidth - 0.5) * 2;
      pointerY = (e.clientY / window.innerHeight - 0.5) * 2;
    };

    const onScroll = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      scrollProgress = window.scrollY / maxScroll;
    };

    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
      const compact = window.innerWidth < 768;
      coreGroup.position.x = compact ? 0 : 3.65;
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);

    let rafId = 0;
    let hidden = document.hidden;
    const clock = new THREE.Clock();

    const onVisibility = () => {
      hidden = document.hidden;
      if (!hidden) {
        clock.getDelta();
        rafId = requestAnimationFrame(render);
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    const render = () => {
      if (hidden) return;
      rafId = requestAnimationFrame(render);
      const dt = Math.min(clock.getDelta(), 0.05);
      const speedMult = reducedMotion ? 0.12 : 1 + targetColorsRef.current.overdrive * 2.1;

      nebulaUniforms.uTime.value += dt * speedMult;
      nebulaUniforms.uColorA.value.lerp(targetColorsRef.current.a, 0.025);
      nebulaUniforms.uColorB.value.lerp(targetColorsRef.current.b, 0.025);
      nebulaUniforms.uColorC.value.lerp(targetColorsRef.current.c, 0.025);
      nebulaUniforms.uOverdrive.value +=
        (targetColorsRef.current.overdrive - nebulaUniforms.uOverdrive.value) * 0.05;

      starMat.opacity += (targetColorsRef.current.starOpacity - starMat.opacity) * 0.03;

      stars.rotation.y += dt * 0.012 * speedMult;
      stars.rotation.x += dt * 0.004 * speedMult;

      coreWire.rotation.y += dt * 0.16 * speedMult;
      coreWire.rotation.x += dt * 0.09 * speedMult;
      ring1.rotation.z += dt * 0.12 * speedMult;
      ring2.rotation.z -= dt * 0.08 * speedMult;

      // Subtle architectural recede as the user scrolls past the Hero
      const targetCoreY = 0.35 + scrollProgress * 4.5;
      const targetCoreOpacity = Math.max(0.05, 0.21 - scrollProgress * 0.42);
      coreGroup.position.y += (targetCoreY - coreGroup.position.y) * 0.06;
      wireMat.opacity = targetCoreOpacity;
      innerMat.opacity = targetCoreOpacity * 1.4;
      ringMat1.opacity = targetCoreOpacity * 1.2;
      ringMat2.opacity = targetCoreOpacity * 0.85;

      // Smooth pointer parallax camera
      const targetCamX = pointerX * 0.75;
      const targetCamY = 0.4 - pointerY * 0.45 - scrollProgress * 1.2;
      camera.position.x += (targetCamX - camera.position.x) * 0.04;
      camera.position.y += (targetCamY - camera.position.y) * 0.04;
      camera.lookAt(0, -scrollProgress * 0.5, -2);

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibility);
      skyGeo.dispose();
      skyMat.dispose();
      starGeo.dispose();
      starMat.dispose();
      icoGeo.dispose();
      wireMat.dispose();
      innerGeo.dispose();
      innerMat.dispose();
      ringGeo1.dispose();
      ringMat1.dispose();
      ringGeo2.dispose();
      ringMat2.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reducedMotion]);

  return (
    <div className="space-canvas-wrap" ref={hostRef} aria-hidden="true">
      {webglFailed && <div className="space-fallback-stars" />}
    </div>
  );
});
