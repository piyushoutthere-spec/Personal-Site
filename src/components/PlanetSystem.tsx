import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { PROJECTS, type ProjectItem } from '../data/universe';

interface PlanetSystemProps {
  selectedId: ProjectItem['id'];
  onSelect: (id: ProjectItem['id']) => void;
  reducedMotion: boolean;
}

const ATMOSPHERE_VERTEX = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vViewDir;
  void main() {
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const ATMOSPHERE_FRAGMENT = /* glsl */ `
  uniform vec3 uColor;
  uniform float uIntensity;
  varying vec3 vNormal;
  varying vec3 vViewDir;
  void main() {
    float rim = max(dot(-vNormal, vViewDir), 0.0);
    float glow = pow(rim, 3.6) * uIntensity;
    gl_FragColor = vec4(uColor, glow);
  }
`;

const STAR_FRAGMENT = /* glsl */ `
  uniform float uTime;
  varying vec3 vNormal;
  varying vec3 vViewDir;
  void main() {
    float facing = max(dot(vNormal, vViewDir), 0.0);
    float pulse = 0.92 + 0.08 * sin(uTime * 2.2);
    vec3 coreCol = vec3(0.86, 0.98, 1.0);
    vec3 midCol = vec3(0.16, 0.82, 1.0);
    vec3 edgeCol = vec3(0.12, 0.36, 0.95);
    vec3 col = mix(edgeCol, midCol, smoothstep(0.05, 0.55, facing));
    col = mix(col, coreCol, smoothstep(0.55, 0.98, facing));
    gl_FragColor = vec4(col * pulse, 1.0);
  }
`;

function createPlanetTexture(project: ProjectItem): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  const { surfaceStyle, colorPrimary, colorSecondary } = project.planet;

  // Base gradient
  const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
  grad.addColorStop(0, colorSecondary);
  grad.addColorStop(0.5, colorPrimary);
  grad.addColorStop(1, colorSecondary);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  if (surfaceStyle === 'arcade') {
    // Crisp retro scanlines & pixel block clusters (Game Jam identity)
    ctx.fillStyle = 'rgba(2, 10, 26, 0.55)';
    for (let y = 0; y < canvas.height; y += 16) {
      ctx.fillRect(0, y, canvas.width, 4);
    }
    ctx.fillStyle = 'rgba(130, 245, 255, 0.36)';
    for (let i = 0; i < 48; i++) {
      const x = (i * 73) % canvas.width;
      const y = 32 + ((i * 41) % (canvas.height - 64));
      ctx.fillRect(x, y, 18, 8);
    }
  } else if (surfaceStyle === 'arena') {
    // Twin Fire / Ice bands & geometric maze contours (Game Arena identity)
    ctx.fillStyle = 'rgba(255, 110, 62, 0.45)';
    ctx.fillRect(0, 0, canvas.width, canvas.height * 0.48);
    ctx.fillStyle = 'rgba(34, 210, 224, 0.42)';
    ctx.fillRect(0, canvas.height * 0.52, canvas.width, canvas.height * 0.48);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
    ctx.lineWidth = 3;
    for (let x = 24; x < canvas.width; x += 64) {
      ctx.strokeRect(x, 42, 34, canvas.height - 84);
    }
  } else if (surfaceStyle === 'os') {
    // Dark architectural window grid (OS3AM identity)
    ctx.fillStyle = '#0c1026';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = 'rgba(145, 128, 255, 0.42)';
    ctx.lineWidth = 2;
    for (let y = 24; y < canvas.height; y += 36) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(canvas.width, y);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(110, 225, 255, 0.26)';
    for (let i = 0; i < 20; i++) {
      ctx.fillRect((i * 59) % 460, 28 + ((i * 37) % 180), 42, 22);
    }
  } else {
    // Cosmic purple nebula swirls & asteroid speckles (Space Dodger identity)
    for (let i = 0; i < 22; i++) {
      const cx = (i * 89) % canvas.width;
      const cy = 24 + ((i * 53) % (canvas.height - 48));
      const r = 24 + (i % 4) * 18;
      const rg = ctx.createRadialGradient(cx, cy, 4, cx, cy, r);
      rg.addColorStop(0, i % 2 === 0 ? 'rgba(224, 122, 255, 0.52)' : 'rgba(56, 232, 255, 0.44)');
      rg.addColorStop(1, 'rgba(20, 14, 52, 0)');
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
    for (let i = 0; i < 55; i++) {
      ctx.fillRect((i * 97) % canvas.width, (i * 31) % canvas.height, 2, 2);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function PlanetSystem({ selectedId, onSelect, reducedMotion }: PlanetSystemProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const selectedRef = useRef(selectedId);
  const onSelectRef = useRef(onSelect);
  const [hoveredName, setHoveredName] = useState<string | null>(null);
  const [fallbackMode, setFallbackMode] = useState(false);

  useEffect(() => {
    selectedRef.current = selectedId;
  }, [selectedId]);

  useEffect(() => {
    onSelectRef.current = onSelect;
  }, [onSelect]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    } catch {
      setFallbackMode(true);
      return;
    }

    const width = Math.max(host.clientWidth, 300);
    const height = Math.max(host.clientHeight, 380);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.2));
    renderer.setSize(width, height);
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#040816');
    const camera = new THREE.PerspectiveCamera(46, width / height, 0.1, 120);
    camera.position.set(0, 9.2, 16.5);

    // Dynamic lights
    const ambient = new THREE.AmbientLight(0x88b4ff, 0.65);
    scene.add(ambient);

    const sunLight = new THREE.PointLight(0x8ef2ff, 48, 45);
    sunLight.position.set(0, 0, 0);
    scene.add(sunLight);

    const rimLight = new THREE.DirectionalLight(0x9b7cff, 1.1);
    rimLight.position.set(-10, 12, -8);
    scene.add(rimLight);

    // Central Star Core ("PIYUSH CORE") with smooth radial plasma shader
    const coreGeo = new THREE.SphereGeometry(0.92, 36, 36);
    const coreMat = new THREE.ShaderMaterial({
      vertexShader: ATMOSPHERE_VERTEX,
      fragmentShader: STAR_FRAGMENT,
      uniforms: {
        uTime: { value: 0 },
      },
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    scene.add(coreMesh);

    const coreHaloGeo = new THREE.SphereGeometry(1.72, 32, 32);
    const coreHaloMat = new THREE.ShaderMaterial({
      vertexShader: ATMOSPHERE_VERTEX,
      fragmentShader: ATMOSPHERE_FRAGMENT,
      uniforms: {
        uColor: { value: new THREE.Color('#38e8ff') },
        uIntensity: { value: 0.72 },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.BackSide,
    });
    scene.add(new THREE.Mesh(coreHaloGeo, coreHaloMat));

    const disposables: Array<{ dispose: () => void }> = [coreGeo, coreMat, coreHaloGeo, coreHaloMat];

    // Local micro-starfield
    const miniCount = 320;
    const miniPos = new Float32Array(miniCount * 3);
    for (let i = 0; i < miniCount; i++) {
      const r = 16 + Math.random() * 20;
      const t = Math.random() * Math.PI * 2;
      const p = Math.acos(2 * Math.random() - 1);
      miniPos[i * 3] = r * Math.sin(p) * Math.cos(t);
      miniPos[i * 3 + 1] = r * Math.sin(p) * Math.sin(t);
      miniPos[i * 3 + 2] = r * Math.cos(p);
    }
    const miniGeo = new THREE.BufferGeometry();
    miniGeo.setAttribute('position', new THREE.BufferAttribute(miniPos, 3));
    const miniMat = new THREE.PointsMaterial({ color: 0xb9dcff, size: 0.1, transparent: true, opacity: 0.55 });
    scene.add(new THREE.Points(miniGeo, miniMat));
    disposables.push(miniGeo, miniMat);

    // Build Project Planets
    interface PlanetNode {
      project: ProjectItem;
      group: THREE.Group;
      mesh: THREE.Mesh;
      atmoMat: THREE.ShaderMaterial;
      angle: number;
      moons: Array<{ mesh: THREE.Mesh; dist: number; speed: number; phase: number }>;
    }

    const planetNodes: PlanetNode[] = [];
    const pickTargets: THREE.Object3D[] = [];

    PROJECTS.forEach((proj) => {
      const cfg = proj.planet;

      // Orbit path line
      const orbitPoints: THREE.Vector3[] = [];
      for (let i = 0; i <= 96; i++) {
        const a = (i / 96) * Math.PI * 2;
        orbitPoints.push(new THREE.Vector3(Math.cos(a) * cfg.orbitRadius, 0, Math.sin(a) * cfg.orbitRadius));
      }
      const orbitGeo = new THREE.BufferGeometry().setFromPoints(orbitPoints);
      const orbitMat = new THREE.LineBasicMaterial({
        color: 0x3b65aa,
        transparent: true,
        opacity: 0.28,
      });
      scene.add(new THREE.Line(orbitGeo, orbitMat));
      disposables.push(orbitGeo, orbitMat);

      const group = new THREE.Group();
      scene.add(group);

      const tex = createPlanetTexture(proj);
      const sphereGeo = new THREE.SphereGeometry(cfg.size, 32, 24);
      const sphereMat = new THREE.MeshStandardMaterial({
        map: tex,
        roughness: 0.48,
        metalness: 0.18,
      });
      const mesh = new THREE.Mesh(sphereGeo, sphereMat);
      mesh.rotation.z = cfg.tilt;
      mesh.userData = { projectId: proj.id, projectName: proj.name };
      group.add(mesh);
      pickTargets.push(mesh);
      disposables.push(tex, sphereGeo, sphereMat);

      // Soft Fresnel atmosphere rim
      const atmoGeo = new THREE.SphereGeometry(cfg.size * 1.24, 28, 20);
      const atmoMat = new THREE.ShaderMaterial({
        vertexShader: ATMOSPHERE_VERTEX,
        fragmentShader: ATMOSPHERE_FRAGMENT,
        uniforms: {
          uColor: { value: new THREE.Color(cfg.colorAtmosphere) },
          uIntensity: { value: 0.65 },
        },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.BackSide,
      });
      const atmoMesh = new THREE.Mesh(atmoGeo, atmoMat);
      group.add(atmoMesh);
      disposables.push(atmoGeo, atmoMat);

      if (cfg.hasRings) {
        const ringGeo = new THREE.RingGeometry(cfg.size * 1.38, cfg.size * 1.9, 56);
        const ringMat = new THREE.MeshBasicMaterial({
          color: cfg.ringColor,
          transparent: true,
          opacity: 0.42,
          side: THREE.DoubleSide,
        });
        const ring = new THREE.Mesh(ringGeo, ringMat);
        ring.rotation.x = Math.PI / 2 - 0.25;
        ring.rotation.y = cfg.tilt;
        group.add(ring);
        disposables.push(ringGeo, ringMat);
      }

      // Orbiting moons
      const moons: PlanetNode['moons'] = [];
      for (let m = 0; m < cfg.moons; m++) {
        const mGeo = new THREE.SphereGeometry(0.11 + m * 0.02, 14, 12);
        const mMat = new THREE.MeshStandardMaterial({
          color: m % 2 === 0 ? 0xd9f7ff : 0x8eaaff,
          roughness: 0.6,
        });
        const mMesh = new THREE.Mesh(mGeo, mMat);
        group.add(mMesh);
        disposables.push(mGeo, mMat);
        moons.push({
          mesh: mMesh,
          dist: cfg.size * 1.55 + m * 0.34,
          speed: 0.9 + m * 0.35,
          phase: m * 2.1,
        });
      }

      planetNodes.push({ project: proj, group, mesh, atmoMat, angle: cfg.initialAngle, moons });
    });

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2(-9, -9);
    let hoveredId: string | null = null;

    const getIntersections = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      return raycaster.intersectObjects(pickTargets, false);
    };

    const onPointerMove = (e: PointerEvent) => {
      const hits = getIntersections(e);
      if (hits.length > 0) {
        const pid = hits[0].object.userData.projectId as string;
        const pname = hits[0].object.userData.projectName as string;
        hoveredId = pid;
        setHoveredName(pname);
        renderer.domElement.style.cursor = 'pointer';
      } else {
        hoveredId = null;
        setHoveredName(null);
        renderer.domElement.style.cursor = 'default';
      }
    };

    const onClick = (e: PointerEvent) => {
      const hits = getIntersections(e);
      if (hits.length > 0) {
        const pid = hits[0].object.userData.projectId as ProjectItem['id'];
        onSelectRef.current(pid);
      }
    };

    const onResize = () => {
      if (!host) return;
      const w = Math.max(host.clientWidth, 300);
      const h = Math.max(host.clientHeight, 380);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('click', onClick);
    window.addEventListener('resize', onResize);

    const clock = new THREE.Clock();
    let rafId = 0;
    let hidden = document.hidden;
    let inViewport = true;
    const lookTarget = new THREE.Vector3(0, 0, 0);
    // Reusable scratch vectors to avoid per-frame GC allocations
    const scaleScratch = new THREE.Vector3();
    const focusPos = new THREE.Vector3();
    const desiredTarget = new THREE.Vector3();
    const desiredCam = new THREE.Vector3();

    const shouldRun = () => !hidden && inViewport;

    const startLoop = () => {
      if (!rafId && shouldRun()) {
        clock.getDelta();
        rafId = requestAnimationFrame(render);
      }
    };

    const onVisibility = () => {
      hidden = document.hidden;
      if (shouldRun()) startLoop();
    };
    document.addEventListener('visibilitychange', onVisibility);

    // Pause the 3D planet WebGL pass completely when scrolled out of view!
    const io = new IntersectionObserver(
      (entries) => {
        inViewport = entries[0]?.isIntersecting ?? true;
        if (shouldRun()) startLoop();
      },
      { threshold: 0.02 }
    );
    io.observe(host);

    const render = () => {
      if (!shouldRun()) {
        rafId = 0;
        return;
      }
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.elapsedTime;
      const orbitScale = reducedMotion ? 0.08 : 1;

      coreMesh.rotation.y += dt * 0.25 * orbitScale;
      coreMat.uniforms.uTime.value = t;

      focusPos.set(0, 0, 0);

      for (const node of planetNodes) {
        node.angle += dt * node.project.planet.orbitSpeed * orbitScale;
        const r = node.project.planet.orbitRadius;
        node.group.position.set(Math.cos(node.angle) * r, Math.sin(t * 0.7 + node.angle) * 0.16, Math.sin(node.angle) * r);
        node.mesh.rotation.y += dt * 0.35 * orbitScale;

        const isSelected = node.project.id === selectedRef.current;
        const isHovered = node.project.id === hoveredId;
        const targetScale = isSelected ? 1.28 : isHovered ? 1.16 : 1;
        scaleScratch.set(targetScale, targetScale, targetScale);
        node.mesh.scale.lerp(scaleScratch, 0.1);
        node.atmoMat.uniforms.uIntensity.value +=
          ((isSelected ? 0.95 : isHovered ? 0.78 : 0.45) - node.atmoMat.uniforms.uIntensity.value) * 0.08;

        for (const moon of node.moons) {
          const ma = t * moon.speed * orbitScale + moon.phase;
          moon.mesh.position.set(Math.cos(ma) * moon.dist, Math.sin(ma * 0.6) * 0.25, Math.sin(ma) * moon.dist);
        }

        if (isSelected) {
          focusPos.copy(node.group.position);
        }
      }

      // Smoothly bias camera toward the selected planet while keeping the whole system legible
      const isNarrow = host.clientWidth < 520;
      const focusBias = isNarrow ? 0.14 : 0.34;
      desiredTarget.copy(focusPos).multiplyScalar(focusBias);
      lookTarget.lerp(desiredTarget, 0.045);
      desiredCam.set(
        focusPos.x * (isNarrow ? 0.1 : 0.24) + Math.sin(t * 0.08 * orbitScale) * (isNarrow ? 0.6 : 1.3),
        isNarrow ? 10.6 : 8.6 + focusPos.z * 0.1,
        isNarrow ? 21.5 : 16.0 + focusPos.z * 0.16
      );
      camera.position.lerp(desiredCam, 0.035);
      camera.lookAt(lookTarget);

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(render);
    };

    startLoop();

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      io.disconnect();
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('click', onClick);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibility);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, [reducedMotion]);

  if (fallbackMode) {
    return (
      <div
        className="planet-canvas-shell"
        style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}
      >
        <svg viewBox="0 0 420 260" style={{ width: '100%', maxWidth: 420 }} role="img" aria-label="Orbital project diagram">
          <circle cx="210" cy="130" r="18" fill="#38e8ff" opacity="0.85" />
          {PROJECTS.map((p, idx) => {
            const rx = 56 + idx * 42;
            const ry = 30 + idx * 21;
            const angle = idx * 1.5 + 0.5;
            const x = 210 + Math.cos(angle) * rx;
            const y = 130 + Math.sin(angle) * ry;
            const active = p.id === selectedId;
            return (
              <g key={p.id} onClick={() => onSelect(p.id)} style={{ cursor: 'pointer' }}>
                <ellipse cx="210" cy="130" rx={rx} ry={ry} fill="none" stroke="rgba(56,232,255,0.22)" />
                <circle
                  cx={x}
                  cy={y}
                  r={active ? 12 : 9}
                  fill={p.planet.colorPrimary}
                  stroke={active ? '#ffffff' : 'none'}
                  strokeWidth="2"
                />
              </g>
            );
          })}
        </svg>
      </div>
    );
  }

  return (
    <div className="planet-canvas-shell" ref={hostRef} aria-label="Interactive 3D project planet orbit system">
      <div className="planet-canvas-hud">
        <span className="planet-hud-pill">Orbital System · Click any planet</span>
        {hoveredName && <span className="planet-hud-pill" style={{ color: 'var(--accent)' }}>Target: {hoveredName}</span>}
      </div>

      <div className="planet-selector-bar" role="tablist" aria-label="Project planets">
        {PROJECTS.map((proj) => (
          <button
            key={proj.id}
            type="button"
            role="tab"
            aria-selected={proj.id === selectedId}
            className={`planet-chip ${proj.id === selectedId ? 'active' : ''}`}
            onClick={() => onSelect(proj.id)}
          >
            <span className="planet-chip-index">SECTOR {proj.index}</span>
            <span className="planet-chip-name">{proj.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
