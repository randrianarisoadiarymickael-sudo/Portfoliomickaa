import * as THREE from "three";
import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";

/* Globe terrestre en points : Antananarivo envoie des signaux vers le monde.
   Glisser pour le faire tourner. */

const BASE = { lat: -18.9, lon: 47.5 }; // Antananarivo
const CITIES = [
  { lat: 48.85, lon: 2.35 }, // Paris
  { lat: 45.5, lon: -73.6 }, // Montréal
  { lat: 35.7, lon: 139.7 }, // Tokyo
  { lat: 25.2, lon: 55.3 }, // Dubaï
  { lat: -26.2, lon: 28 }, // Johannesburg
  { lat: 1.35, lon: 103.8 }, // Singapour
  { lat: -23.5, lon: -46.6 }, // São Paulo
  { lat: 40.7, lon: -74 }, // New York
];
const LAVENDER = "#5b93ff";
const PINK = "#e8edf7";
const CYAN = "#8fb4ff";

const toVec = (lat: number, lon: number, r = 1) => {
  const phi = ((90 - lat) * Math.PI) / 180;
  const theta = ((lon + 180) * Math.PI) / 180;
  return new THREE.Vector3(
    -r * Math.sin(phi) * Math.cos(theta),
    r * Math.cos(phi),
    r * Math.sin(phi) * Math.sin(theta)
  );
};

/* ---------- points des continents ---------- */

function useLandMask() {
  const [mask, setMask] = useState<{ w: number; h: number; data: Uint8ClampedArray } | null>(null);
  useEffect(() => {
    const img = new Image();
    img.onload = () => {
      const c = document.createElement("canvas");
      c.width = img.width;
      c.height = img.height;
      const ctx = c.getContext("2d");
      if (!ctx) return;
      ctx.drawImage(img, 0, 0);
      setMask({ w: c.width, h: c.height, data: ctx.getImageData(0, 0, c.width, c.height).data });
    };
    img.src = "/contact/land.png";
  }, []);
  return mask;
}

const dotsVertex = /* glsl */ `
  uniform float uSize;
  attribute float aSeed;
  varying float vFacing;
  varying float vSeed;
  varying float vY;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vec3 n = normalize(mat3(modelViewMatrix) * position);
    vFacing = dot(n, normalize(-mv.xyz));
    vSeed = aSeed;
    vY = position.y;
    gl_PointSize = uSize * (3.0 / -mv.z);
    gl_Position = projectionMatrix * mv;
  }
`;
const dotsFragment = /* glsl */ `
  uniform float uTime;
  varying float vFacing;
  varying float vSeed;
  varying float vY;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    float edge = smoothstep(0.5, 0.3, d);
    float front = smoothstep(0.0, 0.4, vFacing);
    vec3 lav = vec3(0.36, 0.58, 1.0);
    vec3 cyan = vec3(0.62, 0.74, 1.0);
    vec3 pink = vec3(0.92, 0.94, 0.98);
    vec3 col = mix(lav, cyan, smoothstep(-0.6, 0.9, vY) * 0.65);
    float tw = 0.5 + 0.5 * sin(uTime * 1.4 + vSeed * 40.0);
    col = mix(col, pink, step(0.965, vSeed) * tw);
    float a = edge * (0.25 + 0.75 * front) * (0.8 + 0.2 * tw);
    gl_FragColor = vec4(col, a);
  }
`;

function LandDots({ size }: { size: number }) {
  const mask = useLandMask();
  const mat = useRef<THREE.ShaderMaterial>(null);
  const geometry = useMemo(() => {
    if (!mask) return null;
    const N = 16000;
    const pos: number[] = [];
    const seed: number[] = [];
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < N; i++) {
      const y = 1 - (2 * (i + 0.5)) / N;
      const lat = (Math.asin(y) * 180) / Math.PI;
      const lon = ((((i * golden) % (2 * Math.PI)) / Math.PI) * 180) - 180;
      const u = Math.min(mask.w - 1, Math.floor(((lon + 180) / 360) * mask.w));
      const v = Math.min(mask.h - 1, Math.floor(((90 - lat) / 180) * mask.h));
      if (mask.data[(v * mask.w + u) * 4] > 127) {
        const p = toVec(lat, lon, 1.004);
        pos.push(p.x, p.y, p.z);
        seed.push(Math.random());
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("aSeed", new THREE.Float32BufferAttribute(seed, 1));
    return g;
  }, [mask]);

  useFrame((state) => {
    if (mat.current) mat.current.uniforms.uTime.value = state.clock.elapsedTime;
  });
  if (!geometry) return null;
  return (
    <points geometry={geometry}>
      <shaderMaterial
        ref={mat}
        transparent
        depthWrite={false}
        vertexShader={dotsVertex}
        fragmentShader={dotsFragment}
        uniforms={{ uTime: { value: 0 }, uSize: { value: size } }}
      />
    </points>
  );
}

/* ---------- sphère, atmosphère ---------- */

const bodyVertex = /* glsl */ `
  varying vec3 vN; varying vec3 vV;
  void main() {
    vN = normalize(normalMatrix * normal);
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vV = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`;
const bodyFragment = /* glsl */ `
  varying vec3 vN; varying vec3 vV;
  void main() {
    float f = pow(1.0 - max(dot(vN, vV), 0.0), 2.4);
    float l = dot(vN, normalize(vec3(-0.5, 0.6, 0.7)));
    vec3 base = mix(vec3(0.02, 0.03, 0.07), vec3(0.05, 0.08, 0.20), f);
    base *= 0.75 + 0.25 * l;
    base += vec3(0.30, 0.50, 1.0) * f * 0.35;
    gl_FragColor = vec4(base, 1.0);
  }
`;
const glowFragment = /* glsl */ `
  varying vec3 vN; varying vec3 vV;
  void main() {
    float a = clamp(-dot(vN, vV), 0.0, 1.0);
    float i = pow(clamp(a / 0.58, 0.0, 1.0), 2.2);
    vec3 col = mix(vec3(0.36, 0.58, 1.0), vec3(0.50, 0.68, 1.0), 0.35);
    gl_FragColor = vec4(col * i * 0.7, i * 0.7);
  }
`;

/* ---------- anneaux, arcs, marqueurs ---------- */

function Ring({ radius, tilt, color, speed, satellite }: { radius: number; tilt: [number, number, number]; color: string; speed: number; satellite: string }) {
  const sat = useRef<THREE.Mesh>(null);
  const line = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 128; i++) {
      const a = (i / 128) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(a) * radius, 0, Math.sin(a) * radius));
    }
    return new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(pts),
      new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.22 })
    );
  }, [radius, color]);
  useFrame((state) => {
    const a = state.clock.elapsedTime * speed;
    sat.current?.position.set(Math.cos(a) * radius, 0, Math.sin(a) * radius);
  });
  return (
    <group rotation={tilt}>
      <primitive object={line} />
      <mesh ref={sat}>
        <sphereGeometry args={[0.022, 12, 12]} />
        <meshBasicMaterial color={satellite} />
      </mesh>
    </group>
  );
}

function Arc({ to, offset }: { to: { lat: number; lon: number }; offset: number }) {
  const head = useRef<THREE.Points>(null);
  const { curve, line, trail } = useMemo(() => {
    const p0 = toVec(BASE.lat, BASE.lon, 1.004);
    const p1 = toVec(to.lat, to.lon, 1.004);
    const lift = 1.12 + p0.distanceTo(p1) * 0.28;
    const mid = p0.clone().add(p1).multiplyScalar(0.5).normalize().multiplyScalar(lift);
    const c = new THREE.QuadraticBezierCurve3(p0, mid, p1);
    const g = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(c.getPoints(72)),
      new THREE.LineBasicMaterial({ color: LAVENDER, transparent: true, opacity: 0.28 })
    );
    const T = 14;
    const tg = new THREE.BufferGeometry();
    tg.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(T * 3), 3));
    const colors: number[] = [];
    const col = new THREE.Color(PINK);
    for (let i = 0; i < T; i++) {
      const k = 1 - i / T;
      colors.push(col.r * k, col.g * k, col.b * k);
    }
    tg.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
    return { curve: c, line: g, trail: tg };
  }, [to]);

  useFrame((state) => {
    const pos = trail.getAttribute("position") as THREE.BufferAttribute;
    const t0 = (state.clock.elapsedTime * 0.14 + offset) % 1;
    for (let i = 0; i < pos.count; i++) {
      const t = Math.max(0, t0 - i * 0.006);
      const p = curve.getPoint(t);
      pos.setXYZ(i, p.x, p.y, p.z);
    }
    pos.needsUpdate = true;
    if (head.current) head.current.visible = true;
  });

  return (
    <group>
      <primitive object={line} />
      <points ref={head} geometry={trail} frustumCulled={false}>
        <pointsMaterial size={0.045} vertexColors transparent depthWrite={false} blending={THREE.AdditiveBlending} sizeAttenuation />
      </points>
      <mesh position={toVec(to.lat, to.lon, 1.006)}>
        <sphereGeometry args={[0.014, 10, 10]} />
        <meshBasicMaterial color={CYAN} />
      </mesh>
    </group>
  );
}

function Beacon() {
  const rings = [useRef<THREE.Mesh>(null), useRef<THREE.Mesh>(null)];
  const pos = useMemo(() => toVec(BASE.lat, BASE.lon, 1.008), []);
  const quat = useMemo(() => {
    const q = new THREE.Quaternion();
    q.setFromUnitVectors(new THREE.Vector3(0, 0, 1), pos.clone().normalize());
    return q;
  }, [pos]);
  useFrame((state) => {
    rings.forEach((r, i) => {
      const m = r.current;
      if (!m) return;
      const t = (state.clock.elapsedTime * 0.7 + i * 0.5) % 1;
      m.scale.setScalar(1 + t * 5);
      (m.material as THREE.MeshBasicMaterial).opacity = (1 - t) * 0.8;
    });
  });
  return (
    <group position={pos} quaternion={quat}>
      <mesh>
        <sphereGeometry args={[0.03, 16, 16]} />
        <meshBasicMaterial color={PINK} />
      </mesh>
      {rings.map((r, i) => (
        <mesh key={i} ref={r}>
          <ringGeometry args={[0.035, 0.042, 40]} />
          <meshBasicMaterial color={PINK} transparent depthWrite={false} side={THREE.DoubleSide} />
        </mesh>
      ))}
    </group>
  );
}

/* ---------- étoiles ---------- */

function Stars() {
  const ref = useRef<THREE.Points>(null);
  const geo = useMemo(() => {
    const N = 1300;
    const pos = new Float32Array(N * 3);
    const col = new Float32Array(N * 3);
    const palette = [new THREE.Color("#ffffff"), new THREE.Color(LAVENDER), new THREE.Color(CYAN), new THREE.Color(PINK)];
    for (let i = 0; i < N; i++) {
      const r = 9 + Math.random() * 26;
      const th = Math.random() * Math.PI * 2;
      const ph = Math.acos(2 * Math.random() - 1);
      pos.set([r * Math.sin(ph) * Math.cos(th), r * Math.cos(ph), r * Math.sin(ph) * Math.sin(th)], i * 3);
      const c = palette[Math.random() < 0.8 ? 0 : 1 + Math.floor(Math.random() * 3)];
      const k = 0.35 + Math.random() * 0.65;
      col.set([c.r * k, c.g * k, c.b * k], i * 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    return g;
  }, []);
  useFrame((_, dt) => {
    if (ref.current) ref.current.rotation.y += dt * 0.01;
  });
  return (
    <points ref={ref} geometry={geo}>
      <pointsMaterial size={0.07} vertexColors transparent opacity={0.9} depthWrite={false} sizeAttenuation />
    </points>
  );
}

/* ---------- globe ---------- */

function Globe({ pulse }: { pulse: number }) {
  const { gl, size, viewport } = useThree();
  const spin = useRef<THREE.Group>(null);
  const yaw = useRef((-137.5 * Math.PI) / 180 + 0.35);
  const vel = useRef(0);
  const boost = useRef(0);
  const dragging = useRef(false);

  useEffect(() => {
    boost.current = 7;
  }, [pulse]);

  useEffect(() => {
    const el = gl.domElement;
    let lastX = 0;
    const down = (e: PointerEvent) => {
      dragging.current = true;
      lastX = e.clientX;
      el.setPointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      if (!dragging.current) return;
      const dx = e.clientX - lastX;
      lastX = e.clientX;
      yaw.current += dx * 0.006;
      vel.current = dx * 0.006 * 60;
    };
    const up = (e: PointerEvent) => {
      dragging.current = false;
      if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId);
    };
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    return () => {
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
    };
  }, [gl]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    if (!dragging.current) {
      vel.current = THREE.MathUtils.damp(vel.current, 0, 2.5, dt);
      boost.current = THREE.MathUtils.damp(boost.current, 0, 1.6, dt);
      yaw.current += (0.16 + vel.current + boost.current) * dt;
    }
    if (spin.current) spin.current.rotation.y = yaw.current;
  });

  const desktop = size.width > 900;
  const scale = Math.min(1.05, viewport.width / 2.5, viewport.height / 2.3);
  const dotSize = Math.max(2.2, size.height / 250) * Math.min(window.devicePixelRatio, 1.75);

  return (
    <group position={[desktop ? viewport.width * 0.2 : 0, 0, 0]} scale={scale}>
      <group rotation={[-0.2, 0, 0.18]}>
        <group ref={spin}>
          <mesh>
            <sphereGeometry args={[0.99, 64, 64]} />
            <shaderMaterial vertexShader={bodyVertex} fragmentShader={bodyFragment} />
          </mesh>
          <LandDots size={dotSize} />
          <Beacon />
          {CITIES.map((c, i) => (
            <Arc key={i} to={c} offset={i / CITIES.length} />
          ))}
        </group>
        <mesh scale={1.22}>
          <sphereGeometry args={[1, 48, 48]} />
          <shaderMaterial
            vertexShader={bodyVertex}
            fragmentShader={glowFragment}
            side={THREE.BackSide}
            transparent
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
        <Ring radius={1.42} tilt={[0.5, 0, 0.35]} color={LAVENDER} speed={0.5} satellite={PINK} />
        <Ring radius={1.7} tilt={[-0.35, 0, -0.5]} color={CYAN} speed={-0.35} satellite={CYAN} />
      </group>
    </group>
  );
}

export default function ContactGlobe({ visible, pulse }: { visible: boolean; pulse: number }) {
  return (
    <Canvas
      dpr={[1, 1.75]}
      frameloop={visible ? "always" : "never"}
      camera={{ position: [0, 0, 4.4], fov: 35 }}
      gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
      style={{ touchAction: "pan-y", cursor: "grab" }}
    >
      <Stars />
      <Globe pulse={pulse} />
    </Canvas>
  );
}
