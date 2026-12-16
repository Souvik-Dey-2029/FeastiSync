'use client';

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

export function WinterHeroEnvironment() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [fallbackOnly, setFallbackOnly] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mq.matches) {
      setFallbackOnly(true);
      return;
    }

    const container = containerRef.current;
    if (!container) return;

    const isMobile = window.innerWidth < 768;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: !isMobile, alpha: true });
    } catch {
      setFallbackOnly(true);
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.25 : 1.75));
    renderer.setSize(container.clientWidth, container.clientHeight);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      45,
      container.clientWidth / Math.max(1, container.clientHeight),
      0.1,
      100
    );
    camera.position.set(0, 0.8, 7);

    scene.add(new THREE.AmbientLight(0xffffff, 0.95));
    const dirLight = new THREE.DirectionalLight(0xf8fcff, 1.2);
    dirLight.position.set(4, 6, 5);
    scene.add(dirLight);

    const loader = new GLTFLoader();
    loader.load(
      '/assets/models/winter-hero-environment.glb',
      (gltf) => {
        gltf.scene.position.set(0, -2.2, -3);
        gltf.scene.scale.setScalar(0.9);
        scene.add(gltf.scene);
      },
      undefined,
      () => {
        // Ignore GLB load error; background image + snow still render
      }
    );

    const count = isMobile ? 45 : 110;
    const geo = new THREE.OctahedronGeometry(1, 0);
    const mat = new THREE.MeshStandardMaterial({
      color: 0xddf3f7,
      emissive: 0x69c9df,
      emissiveIntensity: 0.35,
      roughness: 0.2,
    });
    const instanced = new THREE.InstancedMesh(geo, mat, count);
    scene.add(instanced);

    const particles = Array.from({ length: count }, () => ({
      x: (Math.random() - 0.5) * 18,
      y: Math.random() * 12 - 2,
      z: (Math.random() - 0.5) * 12,
      speed: 0.35 + Math.random() * 0.45,
      rot: Math.random() * Math.PI,
      scale: 0.04 + Math.random() * 0.05,
    }));

    const dummy = new THREE.Object3D();
    const clock = new THREE.Clock();
    let rafId = 0;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      if (document.hidden) return;
      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      particles.forEach((p, i) => {
        p.y -= p.speed * delta;
        if (p.y < -4) p.y = 8;
        p.rot += delta * 0.6;
        dummy.position.set(p.x + Math.sin(elapsed * 0.4 + i) * 0.15, p.y, p.z);
        dummy.rotation.set(p.rot, p.rot * 0.7, 0);
        dummy.scale.setScalar(p.scale);
        dummy.updateMatrix();
        instanced.setMatrixAt(i, dummy.matrix);
      });
      instanced.instanceMatrix.needsUpdate = true;
      renderer.render(scene, camera);
    };
    animate();

    const onResize = () => {
      if (!container) return;
      camera.aspect = container.clientWidth / Math.max(1, container.clientHeight);
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };
    window.addEventListener('resize', onResize);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      geo.dispose();
      mat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden="true">
      <div
        className={`absolute inset-0 bg-cover bg-center ${fallbackOnly ? 'opacity-40' : 'opacity-25'}`}
        style={{ backgroundImage: "url('/assets/backgrounds/winter-alpine-hero-16x9.png')" }}
      />
      {!fallbackOnly && <div ref={containerRef} className="absolute inset-0" />}
    </div>
  );
}
