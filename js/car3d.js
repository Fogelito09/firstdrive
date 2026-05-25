/* ===========================
   FIRSTDRIVE — car3d.js
   Loads 3dcar.png.glb — transparent bg, cinematic intro, hover side-profile,
   particle system, reduced-motion support, tab-visibility pausing
   =========================== */

(function () {
  'use strict';

  const canvas = document.getElementById('car-canvas');
  if (!canvas || typeof THREE === 'undefined') return;

  // ── Accessibility ─────────────────────────────────────────────────────────
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', 'Interactive 3D car model. Hover to view side profile.');

  // ── Reduced-motion ────────────────────────────────────────────────────────
  const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  let noMotion = mq.matches;
  mq.addEventListener('change', e => { noMotion = e.matches; });

  // ── Renderer ──────────────────────────────────────────────────────────────
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setClearColor(0x000000, 0);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  renderer.outputEncoding = THREE.sRGBEncoding;

  // ── Scene ─────────────────────────────────────────────────────────────────
  const scene = new THREE.Scene();

  // ── Camera ────────────────────────────────────────────────────────────────
  let targetFov = 38;
  let currentFov = 38;
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
  camera.position.set(0, 1, 6);
  camera.lookAt(0, 0, 0);

  // ── Resize ────────────────────────────────────────────────────────────────
  function resize() {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  window.addEventListener('resize', resize);
  resize();

  // ── Lighting ──────────────────────────────────────────────────────────────
  scene.add(new THREE.AmbientLight(0xffffff, 1.5));

  const keyLight = new THREE.DirectionalLight(0xffffff, 2.0);
  keyLight.position.set(5, 8, 5);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.bias = -0.001;
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight(0xc8d8ff, 1.0);
  fillLight.position.set(-5, 3, -3);
  scene.add(fillLight);

  const rimLight = new THREE.DirectionalLight(0xffffff, 0.6);
  rimLight.position.set(0, -3, 4);
  scene.add(rimLight);

  // ── Particle System ───────────────────────────────────────────────────────
  const PARTICLE_COUNT = 400;
  const pGeo = new THREE.BufferGeometry();
  const pPos = new Float32Array(PARTICLE_COUNT * 3);
  for (let i = 0; i < PARTICLE_COUNT * 3; i += 3) {
    const theta = Math.random() * Math.PI * 2;
    const phi   = Math.acos(2 * Math.random() - 1);
    const r     = 3 + Math.random() * 2;
    pPos[i]     = r * Math.sin(phi) * Math.cos(theta);
    pPos[i + 1] = r * Math.sin(phi) * Math.sin(theta);
    pPos[i + 2] = r * Math.cos(phi);
  }
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  const pMat = new THREE.PointsMaterial({
    size: 0.025,
    color: 0xc8d8ff,
    transparent: true,
    opacity: 0.55,
    sizeAttenuation: true,
  });
  const particles = new THREE.Points(pGeo, pMat);
  scene.add(particles);

  // ── Car Group + GLB model ─────────────────────────────────────────────────
  const carGroup = new THREE.Group();
  carGroup.position.y = -3;
  scene.add(carGroup);

  let introComplete  = false;
  let introStartTime = null;
  let introCamDist   = 6;

  const clock  = new THREE.Clock();
  const loader = new THREE.GLTFLoader();
  loader.load(
    'images/3dcar.png.glb',
    (gltf) => {
      const model = gltf.scene;

      const box    = new THREE.Box3().setFromObject(model);
      const center = box.getCenter(new THREE.Vector3());
      const size   = box.getSize(new THREE.Vector3());

      const maxDim = Math.max(size.x, size.y, size.z);
      const s = 3.5 / maxDim;
      model.scale.setScalar(s);
      model.position.set(-center.x * s, -center.y * s, -center.z * s);

      model.traverse((child) => {
        if (child.isMesh) {
          child.castShadow    = true;
          child.receiveShadow = true;
        }
      });

      carGroup.add(model);

      const scaledH = size.y * s;
      const scaledL = Math.max(size.x, size.z) * s;
      const aspect  = (canvas.clientWidth / canvas.clientHeight) || 2;
      const fovRad  = camera.fov * Math.PI / 180;
      const distH   = (scaledH / 2) / Math.tan(fovRad / 2);
      const distW   = (scaledL / 2) / (aspect * Math.tan(fovRad / 2));
      introCamDist  = Math.max(distH, distW) * 1.35;
      camera.position.set(0, scaledH * 0.3, introCamDist);
      camera.lookAt(0, 0, 0);

      introStartTime = performance.now();
    },
    undefined,
    (err) => console.error('GLB load error:', err)
  );

  // ── Hover: pause + snap to side profile ───────────────────────────────────
  const SIDE_YAW = Math.PI / 2;
  let isHovered = false;

  const showcase = document.getElementById('car-showcase');
  if (showcase) {
    showcase.addEventListener('mouseenter', () => { targetFov = 32; isHovered = true;  });
    showcase.addEventListener('mouseleave', () => { targetFov = 38; isHovered = false; });
  }

  // ── Animation loop ────────────────────────────────────────────────────────
  let t = 0;

  function animate() {
    const dt = clock.getDelta();
    t += dt;

    // Cinematic intro: rise from below over ~1.5s (starts when GLB finishes loading)
    if (!introComplete) {
      if (introStartTime !== null) {
        const progress = Math.min((performance.now() - introStartTime) / 1500, 1);
        const eased    = 1 - Math.pow(1 - progress, 3);
        carGroup.position.y = THREE.MathUtils.lerp(-3, 0, eased);
        if (progress >= 1) introComplete = true;
      }
    }

    if (!noMotion) {
      if (isHovered) {
        let diff = SIDE_YAW - carGroup.rotation.y;
        diff = ((diff + Math.PI) % (Math.PI * 2)) - Math.PI;
        carGroup.rotation.y += diff * 0.08;
      } else {
        carGroup.rotation.y += 0.004;
      }

      if (introComplete) {
        carGroup.position.y = Math.sin(t) * 0.06;
      }

      particles.rotation.y += dt * 0.03;
      particles.rotation.x += dt * 0.01;
    }

    const fovDiff = targetFov - currentFov;
    if (Math.abs(fovDiff) > 0.01) {
      currentFov += fovDiff * 0.07;
      camera.fov = currentFov;
      camera.updateProjectionMatrix();
    }

    renderer.render(scene, camera);
  }

  // ── Use setAnimationLoop for tab-visibility pausing ───────────────────────
  renderer.setAnimationLoop(animate);

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      renderer.setAnimationLoop(null);
    } else {
      clock.getDelta(); // drain stale delta before resuming
      renderer.setAnimationLoop(animate);
    }
  });
})();
