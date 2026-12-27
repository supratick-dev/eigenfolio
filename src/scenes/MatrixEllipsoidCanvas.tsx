import { OrbitControls } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useThemeStore } from "@/stores/theme";

export interface MatrixEllipsoidCanvasProps {
  /** 3x3 row-major matrix applied to the unit sphere vertices. */
  matrix: readonly [
    readonly [number, number, number],
    readonly [number, number, number],
    readonly [number, number, number],
  ];
}

function readCssToken(name: string): string {
  if (typeof document === "undefined") return "";
  return getComputedStyle(document.documentElement)
    .getPropertyValue(name)
    .trim();
}

function EllipsoidMesh({ matrix }: MatrixEllipsoidCanvasProps) {
  const resolved = useThemeStore((s) => s.resolved);

  const colors = useMemo(() => {
    void resolved;
    return {
      result: readCssToken("--ef-result") || "currentColor",
      control: readCssToken("--ef-control") || "currentColor",
      ink: readCssToken("--ef-ink") || "currentColor",
    };
  }, [resolved]);

  const { geometry, basePositions } = useMemo(() => {
    const geom = new THREE.SphereGeometry(1, 32, 24);
    const pos = geom.attributes.position as THREE.BufferAttribute;
    const base = new Float32Array(pos.array.length);
    base.set(pos.array);
    return { geometry: geom, basePositions: base };
  }, []);

  const meshRef = useRef<THREE.Mesh>(null);

  useEffect(() => {
    const pos = geometry.attributes.position as THREE.BufferAttribute;
    const arr = pos.array as Float32Array;
    const [r0, r1, r2] = matrix;

    for (let i = 0; i < basePositions.length; i += 3) {
      const x = basePositions[i];
      const y = basePositions[i + 1];
      const z = basePositions[i + 2];

      arr[i] = r0[0] * x + r0[1] * y + r0[2] * z;
      arr[i + 1] = r1[0] * x + r1[1] * y + r1[2] * z;
      arr[i + 2] = r2[0] * x + r2[1] * y + r2[2] * z;
    }

    pos.needsUpdate = true;
    geometry.computeVertexNormals();
    geometry.computeBoundingSphere();
  }, [geometry, basePositions, matrix]);

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  return (
    <>
      <mesh aria-label="Unit sphere reference">
        <sphereGeometry args={[1, 20, 14]} />
        <meshBasicMaterial
          color={colors.control}
          wireframe
          transparent
          opacity={0.28}
        />
      </mesh>

      <mesh ref={meshRef} geometry={geometry}>
        <meshStandardMaterial
          color={colors.result}
          roughness={0.45}
          metalness={0.05}
          transparent
          opacity={0.85}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Ink wireframe outline ensures 3:1+ visual contrast against day-mode ground */}
      <mesh geometry={geometry}>
        <meshBasicMaterial
          color={colors.ink}
          wireframe
          transparent
          opacity={0.28}
        />
      </mesh>
    </>
  );
}

export default function MatrixEllipsoidCanvas({
  matrix,
}: MatrixEllipsoidCanvasProps) {
  return (
    <Canvas
      camera={{ position: [3.2, 2.4, 3.6], fov: 40 }}
      dpr={[1, 2]}
      className="h-full w-full"
    >
      <ambientLight intensity={0.75} />
      <directionalLight position={[4, 6, 5]} intensity={1.1} />
      <directionalLight position={[-4, -3, -2]} intensity={0.35} />
      <EllipsoidMesh matrix={matrix} />
      <OrbitControls enablePan={false} minDistance={2.2} maxDistance={8} />
    </Canvas>
  );
}
