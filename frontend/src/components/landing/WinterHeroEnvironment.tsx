'use client';

import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';

function InstancedSnow({ count }: { count: number }) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const particles = useMemo(
    () =>
      Array.from({ length: count }, () => ({
        x: (Math.random() - 0.5) * 18,
        y: Math.random() * 12 - 2,
        z: (Math.random() - 0.5) * 12,
        speed: 0.35 + Math.random() * 0.45,
        rot: Math.random() * Math.PI,
        scale: 0.04 + Math.random() * 0.05,
      })),
    [count]
  );

  useFrame((state, delta) => {
    const mesh = meshRef.current;
    if (!mesh) return;
    particles.forEach((p, i) => {
      p.y -= p.speed * delta;
      if (p.y < -4) p.y = 8;
      p.rot += delta * 0.6;
      dummy.position.set(p.x + Math.sin(state.clock.elapsedTime * 0.4 + i) * 0.15, p.y, p.z);
      dummy.rotation.set(p.rot, p.rot * 0.7, 0);
      dummy.scale.setScalar(p.scale);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      <octahedronGeometry args={[1, 0]} />
      <meshStandardMaterial color="#DDF3F7" emissive="#69C9DF" emissiveIntensity={0.35} roughness={0.2} />
    </instancedMesh>
  );
}

function AlpineScene() {
  const { scene } = useGLTF('/assets/models/winter-hero-environment.glb');
  return <primitive object={scene} position={[0, -2.2, -3]} scale={0.9} />;
}

export function WinterHeroEnvironment() {
  const [reducedMotion, setReducedMotion] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [webglOk, setWebglOk] = useState(true);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    setIsMobile(window.innerWidth < 768);
    try {
      const canvas = document.createElement('canvas');
      if (!canvas.getContext('webgl2') && !canvas.getContext('webgl')) {
        setWebglOk(false);
      }
    } catch {
      setWebglOk(false);
    }
  }, []);

  if (!webglOk || reducedMotion) {
    return (
      <div
        className="absolute inset-0 bg-cover bg-center opacity-40"
        style={{ backgroundImage: "url('/assets/backgrounds/winter-alpine-hero-16x9.png')" }}
        aria-hidden="true"
      />
    );
  }

  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden="true">
      <div
        className="absolute inset-0 bg-cover bg-center opacity-25"
        style={{ backgroundImage: "url('/assets/backgrounds/winter-alpine-hero-16x9.png')" }}
      />
      <Canvas
        dpr={isMobile ? [1, 1.25] : [1, 1.75]}
        camera={{ position: [0, 0.8, 7], fov: 45 }}
        gl={{ antialias: !isMobile, alpha: true }}
      >
        <ambientLight intensity={0.9} />
        <directionalLight position={[4, 6, 5]} intensity={1.2} color="#F8FCFF" />
        <Suspense fallback={null}>
          <AlpineScene />
          <InstancedSnow count={isMobile ? 45 : 110} />
        </Suspense>
      </Canvas>
    </div>
  );
}
