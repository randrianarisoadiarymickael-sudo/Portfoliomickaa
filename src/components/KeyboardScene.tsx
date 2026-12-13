import * as THREE from "three";
import { Suspense, useEffect, useMemo, useRef } from "react";
import type { MutableRefObject } from "react";
import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import type { ThreeEvent } from "@react-three/fiber";
import { GLTFLoader } from "three-stdlib";
import { skills } from "../data/profile";
import type { Skill } from "../data/profile";

/* Scène 3D du clavier (chargée à la demande). Modèle de touche et chat bongo :
   portfolio de Naresh Khatri (MIT). */

const COLS = 6;
const ROWS = Math.ceil(skills.length / COLS);
const PITCH = 1.04468;
const KEY_Y = 1.21117;
const KEY_TRAVEL = 0.7629 * 0.6;
const LOGO_Y = 0.13985;
const OUTER_X = 3.67448;
const OUTER_Z = 2.57744;
const OPEN_X = ((COLS - 1) * PITCH + 1) / 2 + 0.07;
const OPEN_Z = ((ROWS - 1) * PITCH + 1) / 2 + 0.07;

/* ---------- géométrie du boîtier ---------- */

function roundedRect(p: THREE.Path, hw: number, hd: number, r: number) {
  p.moveTo(-hw + r, -hd);
  p.lineTo(hw - r, -hd);
  p.absarc(hw - r, -hd + r, r, -Math.PI / 2, 0, false);
  p.lineTo(hw, hd - r);
  p.absarc(hw - r, hd - r, r, 0, Math.PI / 2, false);
  p.lineTo(-hw + r, hd);
  p.absarc(-hw + r, hd - r, r, Math.PI / 2, Math.PI, false);
  p.lineTo(-hw, -hd + r);
  p.absarc(-hw + r, -hd + r, r, Math.PI, Math.PI * 1.5, false);
}

function useCaseGeometry() {
  return useMemo(() => {
    const bevel = {
      bevelEnabled: true,
      bevelThickness: 0.04,
      bevelSize: 0.04,
      bevelSegments: 4,
      curveSegments: 20,
    };
    const bodyShape = new THREE.Shape();
    roundedRect(bodyShape, OUTER_X - 0.04, OUTER_Z - 0.04, 0.3);
    const body = new THREE.ExtrudeGeometry(bodyShape, { ...bevel, depth: 0.52 });
    body.rotateX(-Math.PI / 2);
    body.translate(0, 0.04, 0);

    const frameShape = new THREE.Shape();
    roundedRect(frameShape, OUTER_X - 0.04, OUTER_Z - 0.04, 0.3);
    const hole = new THREE.Path();
    roundedRect(hole, OPEN_X + 0.04, OPEN_Z + 0.04, 0.16);
    frameShape.holes.push(hole);
    const frame = new THREE.ExtrudeGeometry(frameShape, { ...bevel, depth: 0.09 });
    frame.rotateX(-Math.PI / 2);
    frame.translate(0, 0.64, 0);

    const plateShape = new THREE.Shape();
    roundedRect(plateShape, OPEN_X + 0.02, OPEN_Z + 0.02, 0.14);
    const plate = new THREE.ShapeGeometry(plateShape, 16);
    plate.rotateX(-Math.PI / 2);
    plate.translate(0, 0.602, 0);
    return { body, frame, plate };
  }, []);
}

/* ---------- touche ---------- */

const easeOutBounce = (x: number) => {
  const n1 = 7.5625;
  const d1 = 2.75;
  if (x < 1 / d1) return n1 * x * x;
  if (x < 2 / d1) return n1 * (x -= 1.5 / d1) * x + 0.75;
  if (x < 2.5 / d1) return n1 * (x -= 2.25 / d1) * x + 0.9375;
  return n1 * (x -= 2.625 / d1) * x + 0.984375;
};

type KeyProps = {
  index: number;
  skill: Skill;
  geometry: THREE.BufferGeometry;
  logo: THREE.Texture;
  pressed: boolean;
  clock: MutableRefObject<number>;
  onPress: (source: string, index: number | null) => void;
};

function Key({ index, skill, geometry, logo, pressed, clock, onPress }: KeyProps) {
  const slot = useRef<THREE.Group>(null);
  const material = useRef<THREE.MeshPhysicalMaterial>(null);
  const x = ((index % COLS) - (COLS - 1) / 2) * PITCH;
  const z = (Math.floor(index / COLS) - (ROWS - 1) / 2) * PITCH;
  const press = useRef(0);

  useFrame((_, delta) => {
    const g = slot.current;
    const m = material.current;
    if (!g || !m) return;
    const dt = Math.min(delta, 0.05);
    press.current = THREE.MathUtils.damp(press.current, pressed ? -KEY_TRAVEL : 0, 30, dt);
    const age = clock.current - 0.5 - index * 0.06;
    g.visible = age > 0;
    const drop = age > 0 ? (1 - easeOutBounce(Math.min(1, age / 0.7))) * 1.4 : 1.4;
    g.position.y = KEY_Y + press.current + drop;
    m.emissiveIntensity = THREE.MathUtils.damp(m.emissiveIntensity, pressed ? 0.7 : 0, 20, dt);
  });

  return (
    <group ref={slot} position={[x, KEY_Y, z]} visible={false}>
      <mesh
        geometry={geometry}
        castShadow
        receiveShadow
        onPointerOver={(e: ThreeEvent<PointerEvent>) => {
          e.stopPropagation();
          if (e.pointerType === "mouse") onPress("hover", index);
        }}
        onPointerOut={() => onPress("hover", null)}
        onPointerDown={(e: ThreeEvent<PointerEvent>) => {
          e.stopPropagation();
          onPress(`pointer:${e.pointerId}`, index);
        }}
      >
        <meshPhysicalMaterial
          ref={material}
          color={skill.color}
          emissive={skill.color}
          emissiveIntensity={0}
          roughness={0.34}
          clearcoat={0.12}
          clearcoatRoughness={0.38}
        />
      </mesh>
      <mesh position={[0, LOGO_Y + 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.52, 0.52]} />
        <meshStandardMaterial map={logo} transparent roughness={0.6} depthWrite={false} />
      </mesh>
    </group>
  );
}

/* ---------- chat bongo ---------- */

function BongoCat({ taps }: { taps: number }) {
  const { scene } = useLoader(GLTFLoader, "/keyboard/bongo-frames.glb");
  const frames = useMemo(
    () => [scene.getObjectByName("Bongo frame 1"), scene.getObjectByName("Bongo frame 2")],
    [scene]
  );
  const width = 4.4;
  const height = (width * 289) / 457;
  return (
    <group position={[0.2, 0.77, -OUTER_Z - 0.12]} scale={[width, height, 1]}>
      {frames.map(
        (frame, i) => frame && <primitive key={i} object={frame} visible={taps % 2 === i} />
      )}
    </group>
  );
}

/* ---------- carte et caméra ---------- */

function Fit() {
  const { camera, size } = useThree();
  useEffect(() => {
    const cam = camera as THREE.OrthographicCamera;
    cam.zoom = Math.min(size.width / 10.8, size.height / 8.8);
    cam.lookAt(0, 1.1, 0);
    cam.updateProjectionMatrix();
  }, [camera, size]);
  return null;
}

type BoardProps = {
  pressed: number[];
  taps: number;
  onPress: (source: string, index: number | null) => void;
};

function Board({ pressed, taps, onPress }: BoardProps) {
  const group = useRef<THREE.Group>(null);
  const clock = useRef(0);
  const cap = useLoader(GLTFLoader, "/keyboard/keycaps.glb");
  const keyGeometry = useMemo(() => {
    let found: THREE.BufferGeometry | null = null;
    cap.scene.traverse((o) => {
      if (!found && (o as THREE.Mesh).isMesh) found = (o as THREE.Mesh).geometry;
    });
    return found as unknown as THREE.BufferGeometry;
  }, [cap]);
  const logos = useLoader(
    THREE.TextureLoader,
    skills.map((s) => s.icon)
  );
  useMemo(() => {
    logos.forEach((t) => {
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 8;
    });
  }, [logos]);
  const { body, frame, plate } = useCaseGeometry();

  useFrame((state, delta) => {
    clock.current += Math.min(delta, 0.05);
    if (!group.current) return;
    const targetY = -0.1 + state.pointer.x * 0.28;
    group.current.rotation.y = THREE.MathUtils.damp(group.current.rotation.y, targetY, 3, delta);
  });

  return (
    <group ref={group}>
      <group position={[0, -0.55, 0]}>
        <mesh geometry={body} castShadow receiveShadow>
          <meshStandardMaterial color="#171819" roughness={0.64} />
        </mesh>
        <mesh geometry={frame} castShadow receiveShadow>
          <meshStandardMaterial color="#171819" roughness={0.64} />
        </mesh>
        <mesh geometry={plate} receiveShadow>
          <meshStandardMaterial color="#101213" roughness={0.82} />
        </mesh>
        {skills.map((skill, i) => (
          <Key
            key={skill.name}
            index={i}
            skill={skill}
            geometry={keyGeometry}
            logo={logos[i]}
            pressed={pressed.includes(i)}
            clock={clock}
            onPress={onPress}
          />
        ))}
        <BongoCat taps={taps} />
      </group>
    </group>
  );
}


type SceneProps = {
  visible: boolean;
  pressed: number[];
  taps: number;
  onPress: (source: string, index: number | null) => void;
};

export default function KeyboardScene({ visible, pressed, taps, onPress }: SceneProps) {
  return (
    <Canvas
      orthographic
      shadows
      dpr={[1, 1.75]}
      frameloop={visible ? "always" : "never"}
      camera={{ position: [-9, 9.6, 9], zoom: 70, near: -50, far: 100 }}
      gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
      style={{ touchAction: "pan-y" }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.NoToneMapping;
      }}
    >
      <Fit />
      <ambientLight intensity={0.55} />
      <hemisphereLight args={["#ffffff", "#4a5578", 0.7]} />
      <directionalLight
        position={[-6, 8, -3]}
        intensity={2.2}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0005}
        shadow-camera-left={-6}
        shadow-camera-right={6}
        shadow-camera-top={6}
        shadow-camera-bottom={-6}
      />
      <directionalLight position={[4, 6, 6]} intensity={0.35} />
      <Suspense fallback={null}>
        <Board pressed={pressed} taps={taps} onPress={onPress} />
      </Suspense>
    </Canvas>
  );
}
