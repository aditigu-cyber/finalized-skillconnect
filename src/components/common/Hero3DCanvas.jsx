import React, { useEffect, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';
import * as THREE from 'three';

// Under prefers-reduced-motion the scene draws one still frame: no animation loop and no
// cursor orbit.
export default function Hero3DCanvas({ className = 'h-56 w-full' }) {
  const containerRef = useRef(null);
  const prefersReduced = Boolean(useReducedMotion());

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      return;
    }

    const width = container.clientWidth || 360;
    const height = container.clientHeight || 220;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 0, 6.2);

    // Studio lighting
    const ambient = new THREE.AmbientLight(0xffffff, 1.1);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.6);
    keyLight.position.set(4, 5, 6);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(0xbfa6f6, 2.2, 18);
    rimLight.position.set(-4, -2, 4);
    scene.add(rimLight);

    const group = new THREE.Group();
    scene.add(group);

    // Central 3D Torus Knot (Primary Violet)
    const knotGeo = new THREE.TorusKnotGeometry(1.05, 0.32, 120, 20);
    const knotMat = new THREE.MeshStandardMaterial({
      color: 0x7651d5,
      roughness: 0.28,
      metalness: 0.25,
    });
    const knot = new THREE.Mesh(knotGeo, knotMat);
    group.add(knot);

    // Outer Wireframe Icosahedron (Lavender)
    const cageGeo = new THREE.IcosahedronGeometry(2.05, 1);
    const cageMat = new THREE.MeshBasicMaterial({
      color: 0xbfa6f6,
      wireframe: true,
      transparent: true,
      opacity: 0.35,
    });
    const cage = new THREE.Mesh(cageGeo, cageMat);
    group.add(cage);

    // Floating Satellite Shapes (Mint, Pastel Pink, Soft Blue)
    const satellites = [
      {
        geo: new THREE.OctahedronGeometry(0.38, 0),
        color: 0xd5f3e5,
        pos: [-2.4, 1.15, 0.4],
        speed: 0.9,
      },
      {
        geo: new THREE.SphereGeometry(0.32, 24, 24),
        color: 0xffd8eb,
        pos: [2.4, -0.95, 0.6],
        speed: 1.1,
      },
      {
        geo: new THREE.DodecahedronGeometry(0.34, 0),
        color: 0xdceaff,
        pos: [2.15, 1.25, -0.4],
        speed: 0.8,
      },
      {
        geo: new THREE.TorusGeometry(0.3, 0.11, 16, 32),
        color: 0xbfa6f6,
        pos: [-2.1, -1.1, -0.2],
        speed: 1.2,
      },
    ].map((cfg) => {
      const mat = new THREE.MeshStandardMaterial({
        color: cfg.color,
        roughness: 0.25,
        metalness: 0.15,
      });
      const mesh = new THREE.Mesh(cfg.geo, mat);
      mesh.position.set(...cfg.pos);
      group.add(mesh);
      return { mesh, basePos: cfg.pos, speed: cfg.speed, mat, geo: cfg.geo };
    });

    let mouseX = 0;
    let mouseY = 0;
    const onPointerMove = (e) => {
      const rect = container.getBoundingClientRect();
      mouseX = ((e.clientX - rect.left) / rect.width - 0.5) * 0.7;
      mouseY = ((e.clientY - rect.top) / rect.height - 0.5) * 0.5;
    };
    if (!prefersReduced) container.addEventListener('pointermove', onPointerMove);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 360;
      const h = container.clientHeight || 220;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      // setSize clears the canvas; with no animation loop, draw the still frame again.
      if (prefersReduced) renderer.render(scene, camera);
    };
    window.addEventListener('resize', onResize);

    let rafId = null;
    const clock = new THREE.Clock();

    const animate = () => {
      const t = clock.getElapsedTime();
      if (!prefersReduced) {
        knot.rotation.x = t * 0.35;
        knot.rotation.y = t * 0.5;
        cage.rotation.y = -t * 0.18;
        cage.rotation.z = t * 0.12;

        satellites.forEach((s, idx) => {
          s.mesh.position.y = s.basePos[1] + Math.sin(t * s.speed + idx) * 0.22;
          s.mesh.rotation.x = t * 0.6;
          s.mesh.rotation.y = t * 0.7;
        });

        group.rotation.y += (mouseX - group.rotation.y) * 0.06;
        group.rotation.x += (mouseY - group.rotation.x) * 0.06;
      }
      renderer.render(scene, camera);
      if (!prefersReduced) {
        rafId = requestAnimationFrame(animate);
      }
    };

    animate();

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      container.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      knotGeo.dispose();
      knotMat.dispose();
      cageGeo.dispose();
      cageMat.dispose();
      satellites.forEach((s) => {
        s.geo.dispose();
        s.mat.dispose();
      });
      renderer.dispose();
      renderer.forceContextLoss();
    };
  }, [prefersReduced]);

  return (
    <div
      ref={containerRef}
      className={`${className} select-none ${prefersReduced ? '' : 'cursor-grab active:cursor-grabbing'}`}
      aria-label="Interactive 3D geometric SkillConnect visual"
    />
  );
}
