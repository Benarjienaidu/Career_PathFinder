"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";

const ORBIT_COLORS = [
  0x3b82f6, // Software Dev
  0x8b5cf6, // AI & ML
  0x06b6d4, // Data Science
  0x14b8a6, // Cybersecurity
  0xf59e0b, // Mechanical
  0x10b981, // Electronics
  0xf97316, // Business
  0x22c55e, // Finance
  0xec4899, // UI/UX
  0x6366f1, // Research
  0xd97706, // Govt Services
  0xf43f5e, // Entrepreneurship
];

export function CareerCompass3D() {
  const hostRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      return;
    }

    const width = host.clientWidth || 380;
    const height = host.clientHeight || 360;
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 0.3, 6.2);

    // Lighting
    const ambient = new THREE.AmbientLight(0xffffff, 0.9);
    scene.add(ambient);
    const keyLight = new THREE.DirectionalLight(0xa5b4fc, 2.2);
    keyLight.position.set(4, 5, 6);
    scene.add(keyLight);
    const rimLight = new THREE.PointLight(0x38bdf8, 2.8, 18);
    rimLight.position.set(-4, -2, 3);
    scene.add(rimLight);
    const warmLight = new THREE.PointLight(0xfbbf24, 2.0, 16);
    warmLight.position.set(3, -3, 2);
    scene.add(warmLight);

    const root = new THREE.Group();
    scene.add(root);

    // Central faceted crystal (the student)
    const coreGeo = new THREE.IcosahedronGeometry(1.05, 1);
    const coreMat = new THREE.MeshPhysicalMaterial({
      color: 0x6366f1,
      emissive: 0x312e81,
      emissiveIntensity: 0.45,
      roughness: 0.18,
      metalness: 0.25,
      clearcoat: 1.0,
      clearcoatRoughness: 0.1,
    });
    const core = new THREE.Mesh(coreGeo, coreMat);
    root.add(core);

    // Wireframe halo around crystal
    const wireGeo = new THREE.IcosahedronGeometry(1.32, 1);
    const wireMat = new THREE.MeshBasicMaterial({
      color: 0xc7d2fe,
      wireframe: true,
      transparent: true,
      opacity: 0.25,
    });
    const wire = new THREE.Mesh(wireGeo, wireMat);
    root.add(wire);

    // Two sleek orbital rings
    const ring1 = new THREE.Mesh(
      new THREE.TorusGeometry(2.15, 0.025, 16, 100),
      new THREE.MeshBasicMaterial({ color: 0xa5b4fc, transparent: true, opacity: 0.55 })
    );
    ring1.rotation.x = Math.PI * 0.36;
    ring1.rotation.y = Math.PI * 0.12;
    root.add(ring1);

    const ring2 = new THREE.Mesh(
      new THREE.TorusGeometry(2.55, 0.02, 16, 100),
      new THREE.MeshBasicMaterial({ color: 0x6ee7b7, transparent: true, opacity: 0.42 })
    );
    ring2.rotation.x = -Math.PI * 0.32;
    ring2.rotation.y = -Math.PI * 0.22;
    root.add(ring2);

    // 12 orbiting career planets
    const orbitGroup = new THREE.Group();
    root.add(orbitGroup);
    const nodes: { mesh: THREE.Mesh; angle: number; radius: number; speed: number; tilt: number }[] = [];
    const nodeGeo = new THREE.SphereGeometry(0.16, 20, 20);

    ORBIT_COLORS.forEach((col, i) => {
      const mat = new THREE.MeshStandardMaterial({
        color: col,
        emissive: col,
        emissiveIntensity: 0.55,
        roughness: 0.22,
        metalness: 0.3,
      });
      const mesh = new THREE.Mesh(nodeGeo, mat);
      const isOuter = i % 2 === 1;
      const radius = isOuter ? 2.55 : 2.15;
      const angle = (i / ORBIT_COLORS.length) * Math.PI * 2;
      const tilt = isOuter ? -0.55 : 0.6;
      const speed = isOuter ? 0.22 : -0.3;
      orbitGroup.add(mesh);
      nodes.push({ mesh, angle, radius, speed, tilt });
    });

    // Subtle floating starfield
    const starCount = 120;
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      starPos[i * 3] = (Math.random() - 0.5) * 9;
      starPos[i * 3 + 1] = (Math.random() - 0.5) * 6.5;
      starPos[i * 3 + 2] = (Math.random() - 0.5) * 5 - 1.5;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
    const stars = new THREE.Points(
      starGeo,
      new THREE.PointsMaterial({ color: 0xe0e7ff, size: 0.055, transparent: true, opacity: 0.75 })
    );
    scene.add(stars);

    let targetX = 0;
    let targetY = 0;
    const onMove = (e: PointerEvent) => {
      const rect = host.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
      const ny = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1;
      targetX = Math.max(-1, Math.min(1, nx));
      targetY = Math.max(-1, Math.min(1, ny));
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    const onResize = () => {
      if (!host) return;
      const w = host.clientWidth || 380;
      const h = host.clientHeight || 360;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize);

    let raf = 0;
    const clock = new THREE.Clock();
    const animate = () => {
      raf = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      core.rotation.y = t * 0.35;
      core.rotation.x = t * 0.18;
      wire.rotation.y = -t * 0.22;
      wire.rotation.z = t * 0.15;
      ring1.rotation.z = t * 0.12;
      ring2.rotation.z = -t * 0.09;
      stars.rotation.y = t * 0.03;

      root.rotation.y += (targetX * 0.45 - root.rotation.y) * 0.06;
      root.rotation.x += (targetY * 0.3 - root.rotation.x) * 0.06;
      root.position.y = Math.sin(t * 1.4) * 0.12;

      for (const n of nodes) {
        const a = n.angle + t * n.speed;
        const x = Math.cos(a) * n.radius;
        const z = Math.sin(a) * n.radius;
        const y = Math.sin(a) * n.radius * n.tilt;
        n.mesh.position.set(x, y, z * Math.cos(n.tilt * 0.5));
      }

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("resize", onResize);
      coreGeo.dispose();
      coreMat.dispose();
      wireGeo.dispose();
      wireMat.dispose();
      nodeGeo.dispose();
      starGeo.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={hostRef}
      className="relative mx-auto h-[320px] w-full max-w-[440px] cursor-grab active:cursor-grabbing sm:h-[370px]"
      aria-label="Interactive 3D career universe"
    />
  );
}
