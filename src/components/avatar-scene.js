import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

/**
 * Fallback sculpted portrait relief until public/models/head.glb is provided.
 */
function createSculptedRelief(texture, { width, height, depth = 0.28, curve = 0.34, seed = 0 }) {
  const geo = new THREE.PlaneGeometry(width, height, 40, 48);
  const pos = geo.attributes.position;

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const nx = x / (width * 0.5);
    const ny = y / (height * 0.5);

    const angle = nx * curve;
    const radius = width * 1.15;
    const wrappedX = Math.sin(angle) * radius;
    const wrappedZ = (Math.cos(angle) - 1) * radius;

    const headDist = Math.hypot(nx * 1.15, (ny - 0.16) * 1.05);
    const headBulge = Math.max(0, 1 - headDist * headDist) * depth;

    const noseDist = Math.hypot(nx * 4.2, (ny - 0.12) * 3.4);
    const noseBulge = Math.max(0, 1 - noseDist * noseDist) * (depth * 0.38);

    const chestDist = Math.hypot(nx * 0.9, (ny + 0.68) * 1.45);
    const chestBulge = Math.max(0, 1 - chestDist * chestDist) * (depth * 0.55);

    const scanNoise =
      (Math.sin(nx * 13.7 + ny * 9.3 + seed) * 0.5 +
        Math.cos(nx * 23.1 - ny * 17.4 + seed * 1.7) * 0.5) *
      0.014;

    pos.setXYZ(i, wrappedX, y, wrappedZ + headBulge + noseBulge + chestBulge + scanNoise);
  }

  geo.computeVertexNormals();

  const mat = new THREE.MeshBasicMaterial({
    map: texture,
    transparent: false,
    alphaTest: 0.45,
    side: THREE.FrontSide,
    depthWrite: true,
  });

  return new THREE.Mesh(geo, mat);
}

/**
 * Normalizes any loaded GLTF/GLB/OBJ model so its scaled center sits cleanly at (0,0,0)
 * and its max dimension equals targetSize.
 */
function normalizeModel(root, targetSize) {
  root.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(root);
  const size = new THREE.Vector3();
  box.getSize(size);

  const maxDim = Math.max(size.x, size.y, size.z) || 1;
  const scale = targetSize / maxDim;
  root.scale.multiplyScalar(scale);
  root.updateMatrixWorld(true);

  const scaledBox = new THREE.Box3().setFromObject(root);
  const scaledCenter = new THREE.Vector3();
  scaledBox.getCenter(scaledCenter);
  root.position.sub(scaledCenter);

  const wrapper = new THREE.Group();
  wrapper.add(root);
  return wrapper;
}

/**
 * Tints MacBook aluminum parts to lo-fi flat-shaded Midnight (matching Scaniverse raw vibe)
 * and mounts Makar's crunchy real sticker lid photo across 100% of the Lid back face.
 */
function styleMacBookMidnight(root, lidTexture) {
  root.traverse((obj) => {
    if (!obj.isMesh || !obj.material) return;
    const mat = obj.material;
    const name = `${obj.name} ${mat.name || ''}`.toLowerCase();
    // Lo-fi faceted Scaniverse/PS1 feel so the Mac matches the raw 3D scans
    if ('flatShading' in mat) {
      mat.flatShading = true;
      mat.needsUpdate = true;
    }
    if (mat.map) {
      mat.map.minFilter = THREE.NearestFilter;
      mat.map.magFilter = THREE.NearestFilter;
      mat.map.generateMipmaps = false;
      mat.map.needsUpdate = true;
    }
    if (mat.color && !name.includes('screen') && !name.includes('display') && !name.includes('logo')) {
      const hsl = {};
      mat.color.getHSL(hsl);
      if (hsl.l > 0.45 && hsl.s < 0.25) {
        mat.color.setHex(0x1b2434);
        if ('metalness' in mat) mat.metalness = 0.45;
        if ('roughness' in mat) mat.roughness = 0.55;
      }
    }
  });

  // Mount lo-fi sticker texture across the entire outer back face of the Lid node
  // Exact tilt from Screen plane geometry: atan2(7244, 19930) ≈ 0.3486 rad
  const lid = root.getObjectByName('Lid');
  if (lid && lidTexture) {
    const localBox = new THREE.Box3();
    lid.traverse((child) => {
      if (child.isMesh && child.geometry) {
        child.geometry.computeBoundingBox();
        if (child.geometry.boundingBox) {
          localBox.union(child.geometry.boundingBox);
        }
      }
    });

    if (!localBox.isEmpty()) {
      const size = new THREE.Vector3();
      const center = new THREE.Vector3();
      localBox.getSize(size);
      localBox.getCenter(center);

      const tilt = 0.3486;
      const lidW = size.x * 0.985;
      const lidH = (size.y / Math.cos(tilt)) * 0.96;
      const backOffset = size.x * 0.024;

      lidTexture.minFilter = THREE.NearestFilter;
      lidTexture.magFilter = THREE.NearestFilter;
      lidTexture.generateMipmaps = false;

      const stickerMat = new THREE.MeshBasicMaterial({
        map: lidTexture,
      });

      const stickerGroup = new THREE.Group();
      stickerGroup.position.copy(center);
      stickerGroup.rotation.x = -tilt;

      const stickerMesh = new THREE.Mesh(new THREE.PlaneGeometry(lidW, lidH), stickerMat);
      stickerMesh.rotation.y = Math.PI;
      stickerMesh.position.z = -backOffset;
      stickerGroup.add(stickerMesh);

      lid.add(stickerGroup);
    }
  }
}

const ORBIT_SLOTS = [
  { file: 'models/macbook.glb', size: 1.08, phase: 0.5, speed: 0.5, r: 1.06, yBase: 0.18, yAmp: 0.16, tiltX: 0.24, tiltZ: -0.14, spinY: 0.45 },
];

export function mountAvatarScene(container) {
  if (!container) return () => {};

  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 30);
  camera.position.set(0, 0.04, 4.4);

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch {
    return () => {};
  }
  renderer.setClearColor(0x000000, 0);

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.domElement.className = 'block h-full w-full select-none';
  container.replaceChildren(renderer.domElement);

  // Studio PBR environment for realistic metal & glass reflections on real GLB models
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;

  const keyLight = new THREE.DirectionalLight(0xffffff, 1.3);
  keyLight.position.set(2.6, 3.4, 3.2);
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight(0xeef4ff, 0.65);
  fillLight.position.set(-2.4, 1.4, -1.8);
  scene.add(fillLight);

  const stage = new THREE.Group();
  scene.add(stage);

  const headGroup = new THREE.Group();
  headGroup.position.y = -0.06;
  stage.add(headGroup);

  // Fallback photo prism until public/models/head.glb is dropped in
  const texLoader = new THREE.TextureLoader();
  const loadTex = (path) => {
    const tex = texLoader.load(path);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  };

  const fallbackPrism = new THREE.Group();
  const prismR = 0.48;

  const frontMesh = createSculptedRelief(loadTex('avatar/front.png'), {
    width: 1.44,
    height: 1.72,
    depth: 0.28,
    curve: 0.34,
    seed: 1.1,
  });
  frontMesh.position.set(0, 0, prismR);
  fallbackPrism.add(frontMesh);

  const rightAngle = (Math.PI * 2) / 3;
  const rightMesh = createSculptedRelief(loadTex('avatar/right.png'), {
    width: 1.24,
    height: 1.72,
    depth: 0.24,
    curve: 0.3,
    seed: 2.7,
  });
  rightMesh.rotation.y = rightAngle;
  rightMesh.position.set(Math.sin(rightAngle) * prismR, 0, Math.cos(rightAngle) * prismR);
  fallbackPrism.add(rightMesh);

  const leftAngle = -(Math.PI * 2) / 3;
  const leftMesh = createSculptedRelief(loadTex('avatar/left.png'), {
    width: 1.44,
    height: 1.7,
    depth: 0.24,
    curve: 0.3,
    seed: 4.3,
  });
  leftMesh.rotation.y = leftAngle;
  leftMesh.position.set(Math.sin(leftAngle) * prismR, 0, Math.cos(leftAngle) * prismR);
  fallbackPrism.add(leftMesh);

  headGroup.add(fallbackPrism);

  // Auto-load real 3D head scan (OBJ + texture) and realistic orbiting GLBs
  const gltfLoader = new GLTFLoader();
  gltfLoader.setMeshoptDecoder(MeshoptDecoder);
  const objLoader = new OBJLoader();
  const orbiters = [];

  // Load Makar's real Scaniverse 3D scan (head-1.obj + head-1.jpg) and fuse two heads ("Select your character" style)
  objLoader.load(
    'models/head-1.obj',
    (obj) => {
      const scanTex = loadTex('models/head-1.jpg');
      const scanMat = new THREE.MeshBasicMaterial({
        map: scanTex,
        side: THREE.DoubleSide,
      });

      obj.traverse((child) => {
        if (child.isMesh) {
          child.material = scanMat;
        }
      });

      headGroup.remove(fallbackPrism);

      const headA = normalizeModel(obj, 2.0);
      headA.position.set(-0.34, 0.0, -0.02);
      headA.rotation.y = -0.32;
      headGroup.add(headA);

      const headB = normalizeModel(obj.clone(true), 2.0);
      headB.position.set(0.34, -0.02, -0.06);
      headB.rotation.y = 0.36;
      headGroup.add(headB);

      // Color-graded lo-fi front snap wedged right between the two 3D Scaniverse heads
      const snapTex = loadTex('avatar/front-graded.png');
      snapTex.minFilter = THREE.NearestFilter;
      snapTex.magFilter = THREE.NearestFilter;
      snapTex.generateMipmaps = false;
      const snapMat = new THREE.MeshBasicMaterial({
        map: snapTex,
        transparent: true,
        alphaTest: 0.35,
        side: THREE.DoubleSide,
      });
      const snapPhoto = new THREE.Mesh(new THREE.PlaneGeometry(1.42, 1.7), snapMat);
      snapPhoto.position.set(0, 0.02, 0.14);
      headGroup.add(snapPhoto);
    },
    undefined,
    () => {},
  );

  const macLidTex = loadTex('avatar/mac-lid-lofi.jpg');

  // Load realistic orbiting gadget GLBs (MacBook Air Midnight + real stickers)
  ORBIT_SLOTS.forEach((slot) => {
    gltfLoader.load(
      slot.file,
      (gltf) => {
        styleMacBookMidnight(gltf.scene, macLidTex);
        const model = normalizeModel(gltf.scene, slot.size);
        stage.add(model);
        orbiters.push({ ...slot, mesh: model });
      },
      undefined,
      () => {},
    );
  });

  // Load Makar's real Scaniverse Sony a6300 scan (models/camera.obj + models/camera.jpg)
  objLoader.load(
    'models/camera.obj',
    (obj) => {
      const camTex = loadTex('models/camera.jpg');
      const camMat = new THREE.MeshBasicMaterial({
        map: camTex,
        side: THREE.DoubleSide,
      });
      obj.traverse((child) => {
        if (child.isMesh) child.material = camMat;
      });
      const camModel = normalizeModel(obj, 0.76);
      stage.add(camModel);
      orbiters.push({
        mesh: camModel,
        phase: 3.65,
        speed: 0.56,
        r: 1.04,
        yBase: -0.18,
        yAmp: 0.18,
        tiltX: 0.2,
        tiltZ: 0.18,
        spinY: 1.15,
      });
    },
    undefined,
    () => {},
  );

  // Drag-to-rotate + scroll/pinch zoom state with spring inertia
  let dragging = false;
  let lastX = 0;
  let lastY = 0;
  let rotY = 0;
  let rotX = 0.03;
  let targetRotY = 0;
  let targetRotX = 0.03;
  let velY = 0;
  let zoomZ = 4.4;
  let targetZoomZ = 4.4;

  const activePointers = new Map();
  let lastPinchDist = 0;

  const onPointerDown = (e) => {
    activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    container.setPointerCapture?.(e.pointerId);

    if (activePointers.size === 1) {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      velY = 0;
      container.dataset.dragging = 'true';
    } else if (activePointers.size === 2) {
      dragging = false;
      const [p1, p2] = [...activePointers.values()];
      lastPinchDist = Math.hypot(p2.x - p1.x, p2.y - p1.y);
    }
  };

  const onPointerMove = (e) => {
    if (activePointers.has(e.pointerId)) {
      activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    }

    if (activePointers.size === 2) {
      const [p1, p2] = [...activePointers.values()];
      const dist = Math.hypot(p2.x - p1.x, p2.y - p1.y);
      if (lastPinchDist > 0) {
        const delta = (lastPinchDist - dist) * 0.014;
        targetZoomZ = THREE.MathUtils.clamp(targetZoomZ + delta, 1.45, 5.6);
      }
      lastPinchDist = dist;
      return;
    }

    if (!dragging) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;

    const stepY = dx * 0.0115;
    targetRotY += stepY;
    velY = stepY;
    targetRotX = THREE.MathUtils.clamp(targetRotX + dy * 0.006, -0.45, 0.45);
  };

  const onPointerUp = (e) => {
    activePointers.delete(e.pointerId);
    container.releasePointerCapture?.(e.pointerId);
    if (activePointers.size < 2) lastPinchDist = 0;
    if (activePointers.size === 0) {
      dragging = false;
      delete container.dataset.dragging;
    }
  };

  const onWheel = (e) => {
    e.preventDefault();
    const delta = e.deltaY * 0.0045;
    targetZoomZ = THREE.MathUtils.clamp(targetZoomZ + delta, 1.45, 5.6);
  };

  container.addEventListener('pointerdown', onPointerDown);
  container.addEventListener('wheel', onWheel, { passive: false });
  window.addEventListener('pointermove', onPointerMove);
  window.addEventListener('pointerup', onPointerUp);
  window.addEventListener('pointercancel', onPointerUp);

  const resize = () => {
    const rect = container.getBoundingClientRect();
    const w = Math.max(1, Math.round(rect.width));
    const h = Math.max(1, Math.round(rect.height));
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  };
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(container);

  let visible = true;
  const io = new IntersectionObserver(
    (entries) => {
      visible = entries[0]?.isIntersecting ?? true;
    },
    { threshold: 0.05 },
  );
  io.observe(container);

  let rafId = 0;
  let lastNow = performance.now();
  const startNow = lastNow;

  const animate = (now) => {
    rafId = requestAnimationFrame(animate);
    if (!visible) {
      lastNow = now;
      return;
    }

    const dt = Math.min((now - lastNow) / 1000, 0.05);
    lastNow = now;
    const t = (now - startNow) / 1000;

    if (!dragging) {
      targetRotY += velY;
      velY *= Math.pow(0.92, dt * 60);
      targetRotX += (0.03 - targetRotX) * Math.min(1, dt * 3);
    }

    rotY += (targetRotY - rotY) * Math.min(1, dt * 10);
    rotX += (targetRotX - rotX) * Math.min(1, dt * 10);
    zoomZ += (targetZoomZ - zoomZ) * Math.min(1, dt * 10);
    camera.position.z = zoomZ;

    const idleSway = Math.sin(t * 0.9) * 0.07;
    stage.rotation.y = rotY + idleSway;
    stage.rotation.x = rotX;
    headGroup.position.y = -0.06 + Math.sin(t * 1.4) * 0.025;

    for (let i = 0; i < orbiters.length; i++) {
      const o = orbiters[i];
      const angle = t * o.speed + o.phase;
      o.mesh.position.set(
        Math.cos(angle) * o.r,
        o.yBase + Math.sin(t * 1.35 + o.phase) * o.yAmp,
        Math.sin(angle) * o.r * 0.88,
      );
      o.mesh.rotation.y = t * (o.spinY || 0.6) + o.phase;
      o.mesh.rotation.x = o.tiltX + Math.sin(t * 0.85 + o.phase) * 0.14;
      o.mesh.rotation.z = o.tiltZ + Math.cos(t * 1.0 + o.phase) * 0.12;
    }

    renderer.render(scene, camera);
  };

  rafId = requestAnimationFrame(animate);

  return () => {
    cancelAnimationFrame(rafId);
    ro.disconnect();
    io.disconnect();
    container.removeEventListener('pointerdown', onPointerDown);
    container.removeEventListener('wheel', onWheel);
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('pointerup', onPointerUp);
    window.removeEventListener('pointercancel', onPointerUp);
    envTex.dispose();
    pmrem.dispose();
    renderer.dispose();
  };
}
