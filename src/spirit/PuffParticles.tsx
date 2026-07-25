import {
  forwardRef,
  useImperativeHandle,
  useMemo,
  useRef,
} from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

const PARTICLE_COUNT = 18;

interface PuffParticle {
  active: boolean;
  age: number;
  lifetime: number;
  position: THREE.Vector3;
  velocity: THREE.Vector3;
  scale: number;
}

export interface PuffParticlesHandle {
  burst(origin: THREE.Vector3): void;
}

export const PuffParticles = forwardRef<PuffParticlesHandle>(
  function PuffParticles(_, forwardedRef) {
    const meshRef = useRef<THREE.InstancedMesh | null>(null);
    const matrix = useMemo(() => new THREE.Matrix4(), []);
    const quaternion = useMemo(() => new THREE.Quaternion(), []);
    const renderScale = useMemo(() => new THREE.Vector3(), []);
    const activeCountRef = useRef(0);
    const particlesRef = useRef<PuffParticle[]>(
      Array.from({ length: PARTICLE_COUNT }, () => ({
        active: false,
        age: 0,
        lifetime: 0.65,
        position: new THREE.Vector3(),
        velocity: new THREE.Vector3(),
        scale: 0,
      })),
    );

    useImperativeHandle(
      forwardedRef,
      () => ({
        burst(origin: THREE.Vector3) {
          activeCountRef.current = particlesRef.current.length;
          if (meshRef.current) meshRef.current.visible = true;
          for (let i = 0; i < particlesRef.current.length; i += 1) {
            const particle = particlesRef.current[i];
            const angle = (i / PARTICLE_COUNT) * Math.PI * 2;
            const radial = 0.16 + Math.random() * 0.2;
            particle.active = true;
            particle.age = 0;
            particle.lifetime = 0.5 + Math.random() * 0.55;
            particle.position.copy(origin).add(
              new THREE.Vector3(
                Math.cos(angle) * Math.random() * 0.12,
                Math.random() * 0.08,
                Math.sin(angle) * Math.random() * 0.12,
              ),
            );
            particle.velocity.set(
              Math.cos(angle) * radial,
              0.72 + Math.random() * 0.52,
              Math.sin(angle) * radial,
            );
            particle.scale = 0.035 + Math.random() * 0.075;
          }
        },
      }),
      [],
    );

    useFrame((_, delta) => {
      const mesh = meshRef.current;
      if (!mesh || activeCountRef.current === 0) return;

      const safeDelta = Math.min(delta, 1 / 30);
      let activeCount = 0;
      for (let i = 0; i < particlesRef.current.length; i += 1) {
        const particle = particlesRef.current[i];
        if (particle.active) {
          particle.age += safeDelta;
          if (particle.age >= particle.lifetime) {
            particle.active = false;
          } else {
            activeCount += 1;
            particle.velocity.y += 0.16 * safeDelta;
            particle.position.addScaledVector(particle.velocity, safeDelta);
          }
        }

        const life = particle.active
          ? 1 - particle.age / particle.lifetime
          : 0;
        const scale = particle.scale * Math.max(0, life);
        renderScale.setScalar(scale);
        matrix.compose(particle.position, quaternion, renderScale);
        mesh.setMatrixAt(i, matrix);
      }
      activeCountRef.current = activeCount;
      if (activeCount === 0) mesh.visible = false;
      mesh.instanceMatrix.needsUpdate = true;
    });

    return (
      <instancedMesh
        ref={meshRef}
        args={[undefined, undefined, PARTICLE_COUNT]}
        frustumCulled={false}
        visible={false}
      >
        <sphereGeometry args={[1, 10, 10]} />
        <meshBasicMaterial
          color="#ffffff"
          transparent
          opacity={0.58}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </instancedMesh>
    );
  },
);

