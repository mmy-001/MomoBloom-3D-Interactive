import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

function createStarShape() {
  const shape = new THREE.Shape();
  const outer = 0.055;
  const inner = 0.024;
  for (let i = 0; i < 10; i += 1) {
    const radius = i % 2 === 0 ? outer : inner;
    const angle = -Math.PI / 2 + (i / 10) * Math.PI * 2;
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  return shape;
}

export function AchievementDecor({
  topY,
  visible = true,
}: {
  topY: number;
  visible?: boolean;
}) {
  const haloRef = useRef<THREE.Group | null>(null);
  const crownRef = useRef<THREE.Group | null>(null);
  const starShape = useMemo(createStarShape, []);

  useFrame((state, delta) => {
    if (haloRef.current) {
      haloRef.current.rotation.z += delta * 0.55;
      const pulse = 1 + Math.sin(state.clock.elapsedTime * 1.7) * 0.035;
      haloRef.current.scale.setScalar(pulse);
    }
    if (crownRef.current) {
      crownRef.current.position.y =
        topY + 0.15 + Math.sin(state.clock.elapsedTime * 1.4) * 0.025;
      crownRef.current.rotation.y =
        Math.sin(state.clock.elapsedTime * 0.8) * 0.12;
    }
  });

  if (!visible) return null;

  return (
    <group>
      <group
        ref={crownRef}
        position={[0, topY + 0.15, 0]}
        scale={0.42}
      >
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.22, 0.035, 8, 32]} />
          <meshStandardMaterial
            color="#ffd982"
            emissive="#ffaf45"
            emissiveIntensity={0.7}
            roughness={0.18}
            metalness={0.45}
          />
        </mesh>
        {[-0.16, -0.08, 0, 0.08, 0.16].map((x, index) => (
          <mesh
            key={x}
            position={[x, 0.12 + (index === 2 ? 0.045 : 0), 0]}
          >
            <coneGeometry args={[0.045, index === 2 ? 0.28 : 0.21, 8]} />
            <meshStandardMaterial
              color="#ffe49a"
              emissive="#ffb342"
              emissiveIntensity={0.65}
              roughness={0.2}
              metalness={0.4}
            />
          </mesh>
        ))}
      </group>

      <group
        ref={haloRef}
        position={[0, topY + 0.04, -0.05]}
        rotation={[0.28, 0, 0]}
      >
        <mesh>
          <torusGeometry args={[0.47, 0.008, 6, 64]} />
          <meshBasicMaterial
            color="#fff1bd"
            transparent
            opacity={0.55}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
        {Array.from({ length: 8 }, (_, index) => {
          const angle = (index / 8) * Math.PI * 2;
          return (
            <mesh
              key={angle}
              position={[
                Math.cos(angle) * 0.47,
                Math.sin(angle) * 0.47,
                0,
              ]}
              rotation={[0, 0, angle + Math.PI / 2]}
            >
              <shapeGeometry args={[starShape]} />
              <meshBasicMaterial
                color="#fff7d6"
                transparent
                opacity={0.82}
                blending={THREE.AdditiveBlending}
                depthWrite={false}
                side={THREE.DoubleSide}
              />
            </mesh>
          );
        })}
      </group>
    </group>
  );
}

