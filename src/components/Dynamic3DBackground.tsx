import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { motion } from 'framer-motion';
import { Sun, Wind, Sparkles, Eye, Clock, MapPin } from 'lucide-react';

interface Dynamic3DBackgroundProps {
  onMakeMyIdClick?: () => void;
}

export const Dynamic3DBackground: React.FC<Dynamic3DBackgroundProps> = ({ onMakeMyIdClick }) => {
  const mountRef = useRef<HTMLDivElement>(null);
  
  // Interactive control states
  const [parallaxEnabled, setParallaxEnabled] = useState(true);
  const [windSpeed, setWindSpeed] = useState<'gentle' | 'breeze' | 'storm'>('breeze');
  const [raySpeed, setRaySpeed] = useState<number>(1);
  const [particlesEnabled, setParticlesEnabled] = useState(true);
  const [currentTime, setCurrentTime] = useState<string>('');

  // Live time ticker
  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setCurrentTime(
        now.toLocaleTimeString('en-US', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: true,
        })
      );
    };
    updateClock();
    const interval = setInterval(updateClock, 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth;
    const height = container.clientHeight;

    // --- THREE.JS SCENE SETUP ---
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x063a1e, 0.035);

    const camera = new THREE.PerspectiveCamera(55, width / height, 0.1, 1000);
    camera.position.set(0, 0, 7);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    container.appendChild(renderer.domElement);

    // --- LIGHTING ---
    const ambientLight = new THREE.AmbientLight(0x0c4b28, 1.2);
    scene.add(ambientLight);

    const sunLight = new THREE.PointLight(0xffea00, 3.5, 30);
    sunLight.position.set(0, -2, 2);
    scene.add(sunLight);

    const rimLight = new THREE.DirectionalLight(0xff007f, 1.5);
    rimLight.position.set(-5, 5, 5);
    scene.add(rimLight);

    // --- 3D SUN & ATMOSPHERE ---
    const sunGroup = new THREE.Group();
    sunGroup.position.set(0, -2.4, 0);

    // Sun Half Sphere Geometry
    const sunGeo = new THREE.SphereGeometry(2.4, 64, 32, 0, Math.PI * 2, 0, Math.PI / 2);
    const sunMat = new THREE.MeshBasicMaterial({
      color: 0xffea00,
      side: THREE.DoubleSide,
    });
    const sunMesh = new THREE.Mesh(sunGeo, sunMat);
    sunMesh.rotation.x = -Math.PI / 2;
    sunGroup.add(sunMesh);

    // Sun Inner Glow Halo Disk
    const haloGeo = new THREE.RingGeometry(2.4, 4.2, 64);
    const haloMat = new THREE.MeshBasicMaterial({
      color: 0xffcc00,
      transparent: true,
      opacity: 0.45,
      side: THREE.DoubleSide,
    });
    const haloMesh = new THREE.Mesh(haloGeo, haloMat);
    haloMesh.position.z = -0.05;
    sunGroup.add(haloMesh);

    scene.add(sunGroup);

    // --- 3D RADIATING SUN RAYS ---
    const raysGroup = new THREE.Group();
    raysGroup.position.set(0, -2.4, -0.1);

    const rayCount = 18;
    const rayMeshes: THREE.Mesh[] = [];

    for (let i = 0; i < rayCount; i++) {
      const angle = (i / rayCount) * Math.PI - Math.PI / 2;
      const rayGeo = new THREE.ConeGeometry(0.3, 10, 16);
      const rayMat = new THREE.MeshBasicMaterial({
        color: 0xffeb3b,
        transparent: true,
        opacity: i % 2 === 0 ? 0.35 : 0.18,
        blending: THREE.AdditiveBlending,
      });
      const rayMesh = new THREE.Mesh(rayGeo, rayMat);
      rayMesh.position.set(0, 0, 0);
      rayMesh.rotation.z = angle;
      rayMesh.geometry.translate(0, 5, 0);
      raysGroup.add(rayMesh);
      rayMeshes.push(rayMesh);
    }
    scene.add(raysGroup);

    // --- 3D PROCEDURAL PALM TREES ---
    const createPalmTree = (scale = 1): THREE.Group => {
      const palmGroup = new THREE.Group();

      // Curved Trunk
      const trunkPoints: THREE.Vector3[] = [];
      const steps = 10;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const x = Math.sin(t * Math.PI * 0.5) * 0.6 * scale;
        const y = t * 4 * scale;
        const z = Math.cos(t * Math.PI * 0.3) * 0.2 * scale;
        trunkPoints.push(new THREE.Vector3(x, y, z));
      }

      const trunkCurve = new THREE.CatmullRomCurve3(trunkPoints);
      const trunkGeo = new THREE.TubeGeometry(trunkCurve, 20, 0.16 * scale, 12, false);
      const trunkMat = new THREE.MeshStandardMaterial({
        color: 0x072d17,
        roughness: 0.8,
        metalness: 0.1,
      });
      const trunkMesh = new THREE.Mesh(trunkGeo, trunkMat);
      palmGroup.add(trunkMesh);

      // Fronds / Leaves Group at Top
      const crownPos = trunkPoints[trunkPoints.length - 1];
      const frondsGroup = new THREE.Group();
      frondsGroup.position.copy(crownPos);

      const leafCount = 8;
      for (let i = 0; i < leafCount; i++) {
        const leafAngle = (i / leafCount) * Math.PI * 2;
        const leafGroup = new THREE.Group();
        leafGroup.rotation.y = leafAngle;

        // Curved leaf blade
        const leafShape = new THREE.Shape();
        leafShape.moveTo(0, 0);
        leafShape.quadraticCurveTo(0.3 * scale, 1.2 * scale, 0.05 * scale, 2.2 * scale);
        leafShape.quadraticCurveTo(-0.2 * scale, 1.2 * scale, 0, 0);

        const leafGeo = new THREE.ShapeGeometry(leafShape);
        const leafMat = new THREE.MeshStandardMaterial({
          color: 0x147340,
          side: THREE.DoubleSide,
          roughness: 0.4,
        });

        const leafMesh = new THREE.Mesh(leafGeo, leafMat);
        leafMesh.rotation.x = Math.PI * 0.35;
        leafMesh.userData = { initialRotX: leafMesh.rotation.x, phase: i * 0.7 };

        leafGroup.add(leafMesh);
        frondsGroup.add(leafGroup);
      }

      palmGroup.add(frondsGroup);
      palmGroup.userData = { frondsGroup };

      return palmGroup;
    };

    // Left Palm Tree
    const leftPalm = createPalmTree(1.1);
    leftPalm.position.set(-4.6, -3.8, 1.5);
    leftPalm.rotation.y = 0.4;
    scene.add(leftPalm);

    // Right Palm Tree
    const rightPalm = createPalmTree(1.2);
    rightPalm.position.set(4.6, -3.8, 1.5);
    rightPalm.rotation.y = -0.4;
    rightPalm.scale.x = -1; // Flip horizontally
    scene.add(rightPalm);

    // Background Smaller Palm Trees
    const bgPalmLeft = createPalmTree(0.6);
    bgPalmLeft.position.set(-2.8, -2.8, -1);
    scene.add(bgPalmLeft);

    const bgPalmRight = createPalmTree(0.65);
    bgPalmRight.position.set(2.8, -2.8, -1);
    scene.add(bgPalmRight);

    // --- 3D ROLLING HILLS & WAVES ---
    const hillGeo = new THREE.PlaneGeometry(16, 6, 48, 24);
    const hillMat = new THREE.MeshStandardMaterial({
      color: 0x094825,
      roughness: 0.9,
      side: THREE.DoubleSide,
      flatShading: true,
    });
    const hillMesh = new THREE.Mesh(hillGeo, hillMat);
    hillMesh.position.set(0, -3.2, 0.5);
    hillMesh.rotation.x = -Math.PI * 0.15;
    scene.add(hillMesh);

    // Save initial vertex positions for wave animation
    const hillPos = hillGeo.attributes.position;
    const initialZ = new Float32Array(hillPos.count);
    for (let i = 0; i < hillPos.count; i++) {
      initialZ[i] = hillPos.getZ(i);
    }

    // --- 3D TROPICAL FIREFLIES / PARTICLES ---
    const particleCount = 100;
    const particleGeo = new THREE.BufferGeometry();
    const particlePositions = new Float32Array(particleCount * 3);
    const particleSpeeds = new Float32Array(particleCount);

    for (let i = 0; i < particleCount; i++) {
      particlePositions[i * 3] = (Math.random() - 0.5) * 14;
      particlePositions[i * 3 + 1] = (Math.random() - 0.5) * 8;
      particlePositions[i * 3 + 2] = (Math.random() - 0.5) * 6;
      particleSpeeds[i] = 0.005 + Math.random() * 0.015;
    }

    particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));

    const particleMat = new THREE.PointsMaterial({
      color: 0xffea00,
      size: 0.08,
      transparent: true,
      opacity: 0.75,
      blending: THREE.AdditiveBlending,
    });

    const particleSystem = new THREE.Points(particleGeo, particleMat);
    scene.add(particleSystem);

    // --- MOUSE PARALLAX TRACKING ---
    let mouseX = 0;
    let mouseY = 0;
    let targetMouseX = 0;
    let targetMouseY = 0;

    const handleMouseMove = (e: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      targetMouseX = x * 2;
      targetMouseY = y * 2;
    };

    window.addEventListener('mousemove', handleMouseMove);

    // --- RESIZE HANDLER ---
    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener('resize', handleResize);

    // --- ANIMATION LOOP ---
    let animationFrameId: number;
    let clock = new THREE.Clock();

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      const elapsedTime = clock.getElapsedTime();

      // 1. Smooth Mouse Parallax Lerp
      mouseX += (targetMouseX - mouseX) * 0.05;
      mouseY += (targetMouseY - mouseY) * 0.05;

      if (parallaxEnabled) {
        camera.position.x = mouseX * 0.8;
        camera.position.y = -mouseY * 0.5;
        camera.lookAt(0, 0, 0);
      } else {
        camera.position.x += (0 - camera.position.x) * 0.05;
        camera.position.y += (0 - camera.position.y) * 0.05;
        camera.lookAt(0, 0, 0);
      }

      // 2. Sun Rays Rotation & Pulse
      raysGroup.rotation.z = elapsedTime * 0.05 * raySpeed;
      haloMesh.scale.setScalar(1 + Math.sin(elapsedTime * 1.5) * 0.04);

      // 3. Palm Tree Wind Sway Animation
      const speedMult = windSpeed === 'gentle' ? 0.8 : windSpeed === 'breeze' ? 1.8 : 3.5;

      [leftPalm, rightPalm, bgPalmLeft, bgPalmRight].forEach((palm, idx) => {
        const frondsGroup = palm.userData.frondsGroup as THREE.Group;
        if (frondsGroup) {
          frondsGroup.children.forEach((leafGroup) => {
            const leafMesh = leafGroup.children[0] as THREE.Mesh;
            if (leafMesh) {
              const phase = leafMesh.userData.phase || 0;
              leafMesh.rotation.x =
                leafMesh.userData.initialRotX +
                Math.sin(elapsedTime * speedMult + phase + idx) * 0.08;
            }
          });
        }
        palm.rotation.z = Math.sin(elapsedTime * speedMult * 0.5 + idx) * 0.03;
      });

      // 4. Terrain Wave Displacement
      const positions = hillGeo.attributes.position;
      for (let i = 0; i < positions.count; i++) {
        const u = positions.getX(i);
        const v = positions.getY(i);
        const wave =
          Math.sin(u * 0.8 + elapsedTime * 1.5) * 0.1 +
          Math.cos(v * 0.6 + elapsedTime * 1.2) * 0.08;
        positions.setZ(i, initialZ[i] + wave);
      }
      positions.needsUpdate = true;

      // 5. Firefly Particle Movement
      if (particlesEnabled && particleSystem) {
        particleSystem.visible = true;
        const pArray = particleGeo.attributes.position.array as Float32Array;
        for (let i = 0; i < particleCount; i++) {
          pArray[i * 3 + 1] += particleSpeeds[i];
          // Wrap particles around top
          if (pArray[i * 3 + 1] > 4) {
            pArray[i * 3 + 1] = -4;
            pArray[i * 3] = (Math.random() - 0.5) * 14;
          }
        }
        particleGeo.attributes.position.needsUpdate = true;
      } else if (particleSystem) {
        particleSystem.visible = false;
      }

      renderer.render(scene, camera);
    };

    animate();

    // --- CLEANUP ---
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
      if (container && renderer.domElement) {
        container.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, [parallaxEnabled, windSpeed, raySpeed, particlesEnabled]);

  return (
    <div className="relative w-full min-h-[100dvh] bg-[#063a1e] overflow-hidden select-none flex flex-col justify-between">
      {/* 3D WebGL Canvas Layer */}
      <div ref={mountRef} className="absolute inset-0 z-0 h-full w-full pointer-events-none" />

      {/* Radial Gradient Vignette Overlay for Depth */}
      <div className="absolute inset-0 z-5 pointer-events-none bg-[radial-gradient(ellipse_at_center,transparent_0%,rgba(4,42,21,0.5)_100%)]" />

      {/* Top Floating Studio Header Bar */}
      <div className="relative z-30 pt-6 px-6 sm:px-12 flex items-center justify-between font-mono text-xs font-bold text-[#FFEE00]">
        <div className="flex items-center gap-4 bg-[#042d17]/80 backdrop-blur-md px-4 py-2 rounded-full border border-[#FFEE00]/30 shadow-lg">
          <span className="flex items-center gap-1.5 text-white">
            <MapPin className="w-3.5 h-3.5 text-[#FF007F]" />
            GOA, INDIA
          </span>
          <span className="text-[#FFEE00]/40">·</span>
          <span className="text-[#FFEE00] tracking-wider">28–31 OCT 2026</span>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-2 bg-[#042d17]/80 backdrop-blur-md px-4 py-2 rounded-full border border-[#FFEE00]/30 shadow-lg font-mono text-[#FFEE00]">
            <Clock className="w-3.5 h-3.5 text-[#FFEE00] animate-pulse" />
            <span>{currentTime || '2:47 PM STUDIO'}</span>
          </div>

          <a
            href="https://hhgoa.com"
            target="_blank"
            rel="noreferrer"
            className="px-4 py-2 rounded-full bg-[#FFEE00] text-[#042d17] font-black tracking-wider border-2 border-[#FF007F] hover:bg-white hover:scale-105 transition-all shadow-[0_4px_15px_rgba(255,238,0,0.3)]"
          >
            HHGOA.COM
          </a>
        </div>
      </div>

      {/* Center Typography & Overlapping Sticker (Matches user image exactly) */}
      <div className="relative z-20 container mx-auto flex flex-col items-center justify-center flex-1 py-8 px-4 text-center">
        <div className="relative my-4 flex flex-col items-center">
          {/* Main Display Typography: HACKER HOUSE */}
          <h1 className="text-6xl sm:text-8xl md:text-9xl lg:text-[11rem] font-black text-[#FFEA00] font-['Bodoni_Moda','Playfair_Display',serif] tracking-tight leading-[0.85] drop-shadow-[0_10px_35px_rgba(0,0,0,0.7)] uppercase select-none">
            HACKER
          </h1>
          <h1 className="text-6xl sm:text-8xl md:text-9xl lg:text-[11rem] font-black text-[#FFEA00] font-['Bodoni_Moda','Playfair_Display',serif] tracking-tight leading-[0.85] drop-shadow-[0_10px_35px_rgba(0,0,0,0.7)] uppercase select-none mt-[-0.15em]">
            HOUSE
          </h1>

          {/* Overlapping Hot-Pink Hindi Sticker Badge: "गोवा" */}
          <motion.div
            initial={{ scale: 0.8, rotate: -12 }}
            animate={{ scale: 1, rotate: -8 }}
            transition={{ type: 'spring', stiffness: 200, damping: 15 }}
            className="absolute top-[42%] left-1/2 -translate-x-1/2 -translate-y-1/2 z-30 pointer-events-none"
          >
            <div className="relative bg-[#FF007F] text-[#FFEE00] px-5 sm:px-8 py-1 sm:py-2 rounded-2xl border-4 border-white shadow-[0_12px_40px_rgba(255,0,127,0.85)] transform -rotate-6 backdrop-blur-sm">
              <span className="text-4xl sm:text-6xl md:text-7xl font-black font-['Noto_Sans_Devanagari',sans-serif] tracking-wide block drop-shadow-[0_4px_8px_rgba(0,0,0,0.4)]">
                गोवा
              </span>
            </div>
          </motion.div>
        </div>

        {/* Subtitle & Tagline */}
        <p className="max-w-xl text-sm sm:text-base text-emerald-100 font-medium mb-8 leading-relaxed drop-shadow-md bg-[#042d17]/60 backdrop-blur-md px-6 py-3 rounded-2xl border border-[#FFEE00]/20">
          Experience the interactive 3D Hacker House Goa visual atmosphere.<br />
          Customize your official PFP &amp; Builder ID card below.
        </p>

        {/* Call to Action Button */}
        {onMakeMyIdClick && (
          <button
            onClick={onMakeMyIdClick}
            className="group relative inline-flex items-center gap-3 px-9 py-4 rounded-full bg-[#FFEE00] text-[#042d17] font-black text-base border-2 border-[#FF007F] shadow-[0_10px_35px_rgba(255,238,0,0.5)] hover:bg-white hover:scale-105 transition-all transform cursor-pointer overflow-hidden"
          >
            <Sparkles className="w-5 h-5 text-[#FF007F] animate-spin" />
            <span>MAKE MY ID ↓</span>
          </button>
        )}
      </div>

      {/* Bottom Interactive 3D Customizer Control Bar */}
      <div className="relative z-30 pb-6 px-4 flex justify-center">
        <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-4 bg-[#042d17]/90 backdrop-blur-xl px-5 py-2.5 rounded-full border-2 border-[#FFEE00]/40 shadow-2xl text-xs font-bold text-[#FFEE00]">
          <span className="text-white/70 font-mono tracking-wider hidden md:inline">3D CONTROLS:</span>

          {/* Parallax Toggle */}
          <button
            onClick={() => setParallaxEnabled(!parallaxEnabled)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border transition-all cursor-pointer ${
              parallaxEnabled
                ? 'bg-[#FFEE00] text-[#042d17] border-[#FFEE00]'
                : 'bg-black/30 text-white/60 border-white/20'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            <span>3D Parallax: {parallaxEnabled ? 'ON' : 'OFF'}</span>
          </button>

          {/* Breeze Speed */}
          <button
            onClick={() =>
              setWindSpeed((prev) => (prev === 'gentle' ? 'breeze' : prev === 'breeze' ? 'storm' : 'gentle'))
            }
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#064223] text-[#FFEE00] border border-[#FFEE00]/30 hover:border-[#FFEE00] transition-all cursor-pointer capitalize"
          >
            <Wind className="w-3.5 h-3.5 text-[#FF007F]" />
            <span>Wind: {windSpeed}</span>
          </button>

          {/* Sun Rays Speed */}
          <button
            onClick={() => setRaySpeed((prev) => (prev === 1 ? 2.5 : prev === 2.5 ? 0.3 : 1))}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#064223] text-[#FFEE00] border border-[#FFEE00]/30 hover:border-[#FFEE00] transition-all cursor-pointer"
          >
            <Sun className="w-3.5 h-3.5 text-[#FFEE00]" />
            <span>Rays: {raySpeed === 1 ? 'Normal' : raySpeed === 2.5 ? 'Fast' : 'Slow'}</span>
          </button>

          {/* Fireflies Toggle */}
          <button
            onClick={() => setParticlesEnabled(!particlesEnabled)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border transition-all cursor-pointer ${
              particlesEnabled
                ? 'bg-[#FF007F] text-white border-[#FF007F]'
                : 'bg-black/30 text-white/60 border-white/20'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Fireflies: {particlesEnabled ? 'ON' : 'OFF'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
