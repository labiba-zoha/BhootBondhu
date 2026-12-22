import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { creatures } from "./quests.js";

const THEMES = [
  {
    name: "Blood moon",
    wall: "#5e2038",
    wood: "#1d1026",
    floor: "#24142d",
    trim: "#a82d40",
    light: "#ffb39a",
    sky: "#22112e",
  },
  {
    name: "Haunted",
    wall: "#342342",
    wood: "#140f25",
    floor: "#1c1532",
    trim: "#94365c",
    light: "#ff805e",
    sky: "#140e2a",
  },
  {
    name: "Night tide",
    wall: "#194157",
    wood: "#0d142b",
    floor: "#121f38",
    trim: "#2d7b90",
    light: "#aef8fc",
    sky: "#0c1b36",
  },
  {
    name: "Amber",
    wall: "#8c4444",
    wood: "#422031",
    floor: "#4f2737",
    trim: "#f08f56",
    light: "#ffe092",
    sky: "#2d172e",
  },
];

const WANDERING_COLORS = [
  "#8fcaff",
  "#f5acbd",
  "#a995f1",
  "#7fd7c6",
  "#ffbe81",
  "#8ce6ef",
  "#ff8989",
  "#98c4a1",
  "#ceacf0",
];

export function spiritColor(id, isPiku = false, isStarter = false) {
  if (isPiku) return "#ffe79d";
  if (isStarter) return "#ffcf7a";
  if (id >= 0 && id < 6) return creatures[id]?.color || "#fff2ca";
  return WANDERING_COLORS[Math.floor((id - 6) / 3)] || "#fff2ca";
}

function disposeObject(obj) {
  obj.traverse((child) => {
    if (child.geometry) child.geometry.dispose();
    if (child.material) {
      if (Array.isArray(child.material)) child.material.forEach((m) => m.dispose());
      else child.material.dispose();
    }
  });
}

function clearGroup(group) {
  while (group.children.length) {
    const child = group.children[0];
    group.remove(child);
    disposeObject(child);
  }
}

function makeGlowTexture(hex = "#ffffff") {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const ctx = c.getContext("2d");
  const g = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.35, hex + "aa");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeWoodTexture(baseHex, lineHex) {
  const c = document.createElement("canvas");
  c.width = c.height = 512;
  const ctx = c.getContext("2d");
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);
  ctx.strokeStyle = lineHex;
  ctx.globalAlpha = 0.28;
  ctx.lineWidth = 4;
  for (let y = 0; y < 512; y += 64) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
    const offset = (y / 64) % 2 === 0 ? 128 : 256;
    for (let x = offset; x < 512; x += 256) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + 64);
      ctx.stroke();
    }
  }
  ctx.globalAlpha = 0.08;
  for (let i = 0; i < 140; i++) {
    ctx.fillStyle = i % 2 ? "#ffffff" : "#000000";
    ctx.fillRect((i * 73) % 512, (i * 39) % 512, 60 + (i % 50), 2);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeWallTexture(wallHex, woodHex) {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext("2d");
  const g = ctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, wallHex);
  g.addColorStop(1, woodHex);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 256);
  ctx.fillStyle = "rgba(255,255,255,0.045)";
  for (let x = 0; x < 512; x += 32) ctx.fillRect(x, 0, 14, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.repeat.set(4, 1);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeRugTexture(style, theme) {
  const c = document.createElement("canvas");
  c.width = c.height = 512;
  const ctx = c.getContext("2d");
  ctx.clearRect(0, 0, 512, 512);
  ctx.translate(256, 256);
  ctx.beginPath();
  ctx.arc(0, 0, 245, 0, Math.PI * 2);
  ctx.fillStyle = theme.trim;
  ctx.fill();
  ctx.lineWidth = 12;
  ctx.strokeStyle = theme.light;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, 0, 212, 0, Math.PI * 2);
  ctx.fillStyle = theme.wall;
  ctx.fill();
  ctx.setLineDash([12, 12]);
  ctx.lineWidth = 7;
  ctx.strokeStyle = theme.light;
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = theme.light;
  ctx.strokeStyle = theme.light;
  for (let k = 0; k < 12; k++) {
    ctx.save();
    ctx.rotate((k * Math.PI) / 6);
    if (style === 0) {
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(-55, -80, 0, -185);
      ctx.quadraticCurveTo(55, -80, 0, 0);
      ctx.fill();
    } else if (style === 1) {
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -205);
      ctx.moveTo(0, -145);
      ctx.quadraticCurveTo(45, -125, 78, -130);
      ctx.moveTo(0, -82);
      ctx.quadraticCurveTo(24, -68, 44, -72);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(0, -185);
      ctx.lineTo(12, -145);
      ctx.lineTo(38, -135);
      ctx.lineTo(12, -125);
      ctx.lineTo(0, -88);
      ctx.lineTo(-12, -125);
      ctx.lineTo(-38, -135);
      ctx.lineTo(-12, -145);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buildSpiritMesh({
  colorHex,
  outfit = 0,
  spiritId = 0,
  scale = 1,
  isPiku = false,
  isStarter = false,
}) {
  const root = new THREE.Group();
  root.scale.setScalar(scale);

  // Sculpted chubby ghost body via LatheGeometry
  const pts = [
    new THREE.Vector2(0.01, -0.78),
    new THREE.Vector2(0.45, -0.74),
    new THREE.Vector2(0.76, -0.45),
    new THREE.Vector2(0.84, -0.05),
    new THREE.Vector2(0.74, 0.38),
    new THREE.Vector2(0.56, 0.72),
    new THREE.Vector2(0.28, 0.92),
    new THREE.Vector2(0.0, 0.98),
  ];
  const bodyGeo = new THREE.LatheGeometry(pts, 36);
  const bodyColor = new THREE.Color(colorHex);
  const bodyMat = new THREE.MeshStandardMaterial({
    color: bodyColor,
    emissive: bodyColor.clone().multiplyScalar(0.38),
    roughness: 0.35,
    metalness: 0.05,
  });
  const body = new THREE.Mesh(bodyGeo, bodyMat);
  body.castShadow = true;
  body.name = "petHit";
  root.add(body);

  // Soft tail flare wisps around bottom rim
  for (let k = 0; k < 5; k++) {
    const a = (k / 5) * Math.PI * 2;
    const puff = new THREE.Mesh(
      new THREE.SphereGeometry(0.26, 16, 12),
      bodyMat,
    );
    puff.position.set(Math.cos(a) * 0.56, -0.62, Math.sin(a) * 0.56);
    puff.scale.set(1.2, 0.75, 1.2);
    puff.name = "petHit";
    root.add(puff);
  }

  // Arms
  const armGeo = new THREE.SphereGeometry(0.19, 16, 14);
  armGeo.scale(0.95, 1.35, 0.85);
  const leftArm = new THREE.Mesh(armGeo, bodyMat);
  leftArm.position.set(-0.78, -0.1, 0.14);
  leftArm.rotation.z = 0.45;
  leftArm.name = "petHit";
  const rightArm = new THREE.Mesh(armGeo, bodyMat);
  rightArm.position.set(0.78, -0.1, 0.14);
  rightArm.rotation.z = -0.45;
  rightArm.name = "petHit";
  root.add(leftArm, rightArm);

  // Face group
  const face = new THREE.Group();
  face.position.set(0, 0.16, 0.71);
  root.add(face);

  const inkMat = new THREE.MeshStandardMaterial({
    color: "#1e1233",
    roughness: 0.2,
  });
  const whiteMat = new THREE.MeshBasicMaterial({ color: "#ffffff" });
  const cheekMat = new THREE.MeshStandardMaterial({
    color: "#ff8ea8",
    emissive: "#ff5c82",
    emissiveIntensity: 0.22,
    roughness: 0.5,
  });

  function makeEye(x) {
    const eg = new THREE.Group();
    eg.position.set(x, 0.08, 0.02);
    const pupil = new THREE.Mesh(
      new THREE.SphereGeometry(0.105, 16, 16),
      inkMat,
    );
    pupil.scale.set(0.95, 1.28, 0.65);
    const glint = new THREE.Mesh(
      new THREE.SphereGeometry(0.032, 10, 10),
      whiteMat,
    );
    glint.position.set(-0.025, 0.045, 0.062);

    // Happy / sleeping curved arc eyelid
    const arc = new THREE.Mesh(
      new THREE.TorusGeometry(0.085, 0.02, 8, 18, Math.PI),
      inkMat,
    );
    arc.rotation.z = 0;
    arc.visible = false;

    eg.add(pupil, glint, arc);
    return { eg, pupil, glint, arc };
  }

  const eyeL = makeEye(-0.26);
  const eyeR = makeEye(0.26);
  face.add(eyeL.eg, eyeR.eg);

  const cheekGeo = new THREE.SphereGeometry(0.11, 14, 10);
  cheekGeo.scale(1.3, 0.7, 0.45);
  const cheekL = new THREE.Mesh(cheekGeo, cheekMat);
  cheekL.position.set(-0.42, -0.1, -0.05);
  const cheekR = new THREE.Mesh(cheekGeo, cheekMat);
  cheekR.position.set(0.42, -0.1, -0.05);
  face.add(cheekL, cheekR);

  // Smile & Open mouth
  const smile = new THREE.Mesh(
    new THREE.TorusGeometry(0.09, 0.019, 8, 16, Math.PI),
    inkMat,
  );
  smile.position.set(0, -0.08, 0.04);
  smile.rotation.z = Math.PI;
  const openMouth = new THREE.Mesh(
    new THREE.SphereGeometry(0.085, 14, 12),
    new THREE.MeshStandardMaterial({ color: "#b63459", roughness: 0.4 }),
  );
  openMouth.position.set(0, -0.12, 0.02);
  openMouth.scale.set(1.0, 1.15, 0.5);
  openMouth.visible = false;
  face.add(smile, openMouth);

  // Outfit / Accessory Group
  const accessory = new THREE.Group();
  root.add(accessory);

  if (outfit === 1) {
    // Bow
    const bowMat = new THREE.MeshStandardMaterial({
      color: "#d93672",
      roughness: 0.35,
    });
    const bowGold = new THREE.MeshStandardMaterial({
      color: "#ffe28a",
      emissive: "#ffb347",
      emissiveIntensity: 0.25,
    });
    for (const dir of [-1, 1]) {
      const loop = new THREE.Mesh(
        new THREE.ConeGeometry(0.22, 0.38, 14),
        bowMat,
      );
      loop.position.set(dir * 0.24, 0.96, 0.08);
      loop.rotation.z = dir * Math.PI * 0.52;
      loop.scale.set(0.85, 1, 0.55);
      accessory.add(loop);
    }
    const knot = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 12), bowGold);
    knot.position.set(0, 0.95, 0.12);
    accessory.add(knot);
  } else if (outfit === 2) {
    // Witch hat
    const hatDark = new THREE.MeshStandardMaterial({
      color: "#23173d",
      roughness: 0.6,
    });
    const bandMat = new THREE.MeshStandardMaterial({
      color: "#a85ce0",
      roughness: 0.4,
    });
    const brim = new THREE.Mesh(
      new THREE.CylinderGeometry(0.75, 0.78, 0.06, 28),
      hatDark,
    );
    brim.position.set(0, 0.85, 0);
    brim.rotation.x = -0.12;
    const cone = new THREE.Mesh(
      new THREE.ConeGeometry(0.45, 0.95, 24),
      hatDark,
    );
    cone.position.set(0.05, 1.32, -0.05);
    cone.rotation.z = -0.15;
    cone.rotation.x = -0.12;
    const band = new THREE.Mesh(
      new THREE.CylinderGeometry(0.42, 0.46, 0.12, 24),
      bandMat,
    );
    band.position.set(0, 0.93, -0.01);
    band.rotation.x = -0.12;
    const buckle = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.13, 0.06),
      new THREE.MeshStandardMaterial({
        color: "#ffcd59",
        emissive: "#ff9d2b",
        emissiveIntensity: 0.3,
      }),
    );
    buckle.position.set(0, 0.94, 0.42);
    accessory.add(brim, cone, band, buckle);
  } else if (outfit === 3) {
    // Vampire cape + fangs
    const capeMat = new THREE.MeshStandardMaterial({
      color: "#3b1029",
      roughness: 0.55,
      side: THREE.DoubleSide,
    });
    const liningMat = new THREE.MeshStandardMaterial({
      color: "#cc334d",
      roughness: 0.45,
      side: THREE.DoubleSide,
    });
    const cape = new THREE.Mesh(
      new THREE.CylinderGeometry(0.55, 1.02, 1.12, 22, 1, true, 0.65, Math.PI * 1.62),
      capeMat,
    );
    cape.position.set(0, -0.18, -0.04);
    cape.rotation.y = Math.PI * 0.69;
    const collar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.68, 0.56, 0.38, 22, 1, true, 0.7, Math.PI * 1.55),
      liningMat,
    );
    collar.position.set(0, 0.38, -0.06);
    collar.rotation.y = Math.PI * 0.72;
    const clasp = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.09, 0),
      new THREE.MeshStandardMaterial({ color: "#ffd166", emissive: "#ffaa33", emissiveIntensity: 0.35 }),
    );
    clasp.position.set(0, -0.18, 0.8);
    accessory.add(cape, collar, clasp);

    for (const d of [-1, 1]) {
      const fang = new THREE.Mesh(
        new THREE.ConeGeometry(0.032, 0.09, 8),
        whiteMat,
      );
      fang.position.set(d * 0.06, -0.13, 0.76);
      fang.rotation.x = Math.PI;
      accessory.add(fang);
    }
  } else if (outfit === 4) {
    // Bunny ears
    const earOuter = new THREE.MeshStandardMaterial({
      color: "#fff7ef",
      roughness: 0.5,
    });
    const earInner = new THREE.MeshStandardMaterial({
      color: "#ffabc4",
      roughness: 0.5,
    });
    for (const d of [-1, 1]) {
      const ear = new THREE.Group();
      ear.position.set(d * 0.25, 0.88, 0);
      ear.rotation.z = -d * 0.16;
      const outer = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.13, 0.44, 8, 14),
        earOuter,
      );
      outer.position.y = 0.24;
      const inner = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.075, 0.32, 6, 10),
        earInner,
      );
      inner.position.set(0, 0.23, 0.065);
      ear.add(outer, inner);
      accessory.add(ear);
    }
  } else {
    // Natural signature accessory
    const localIdx = spiritId >= 6 ? [1, 4, 5][spiritId % 3] : spiritId;
    if (isPiku || isStarter) {
      const halo = new THREE.Mesh(
        new THREE.TorusGeometry(0.32, 0.035, 10, 28),
        new THREE.MeshStandardMaterial({
          color: "#ffe48e",
          emissive: "#ffb74d",
          emissiveIntensity: 0.6,
        }),
      );
      halo.rotation.x = Math.PI / 2;
      halo.position.y = 1.15;
      accessory.add(halo);
    } else if (localIdx === 0 || localIdx === 1) {
      const stemMat = new THREE.MeshStandardMaterial({ color: "#5cb883" });
      const leafMat = new THREE.MeshStandardMaterial({ color: "#9ee790" });
      const leaf1 = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), stemMat);
      leaf1.scale.set(1.4, 0.45, 0.8);
      leaf1.position.set(-0.12, 0.98, 0.05);
      leaf1.rotation.z = 0.35;
      const leaf2 = new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 10), leafMat);
      leaf2.scale.set(0.85, 1.35, 0.45);
      leaf2.position.set(0.1, 1.07, 0.05);
      leaf2.rotation.z = -0.3;
      accessory.add(leaf1, leaf2);
    } else if (localIdx === 2 || localIdx === 4) {
      const petalMat = new THREE.MeshStandardMaterial({ color: "#ff789b" });
      const flower = new THREE.Group();
      flower.position.set(0.38, 0.8, 0.2);
      flower.rotation.z = -0.45;
      for (let j = 0; j < 5; j++) {
        const a = (j / 5) * Math.PI * 2;
        const pet = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 10), petalMat);
        pet.position.set(Math.cos(a) * 0.13, Math.sin(a) * 0.13, 0);
        pet.scale.set(1, 1, 0.5);
        flower.add(pet);
      }
      const center = new THREE.Mesh(
        new THREE.SphereGeometry(0.075, 10, 10),
        new THREE.MeshStandardMaterial({ color: "#ffe194" }),
      );
      flower.add(center);
      accessory.add(flower);
    } else {
      const crownMat = new THREE.MeshStandardMaterial({
        color: "#ffce72",
        emissive: "#ffa43b",
        emissiveIntensity: 0.25,
        metalness: 0.35,
        roughness: 0.25,
      });
      const ring = new THREE.Mesh(
        new THREE.CylinderGeometry(0.34, 0.3, 0.16, 18),
        crownMat,
      );
      ring.position.y = 0.94;
      accessory.add(ring);
      for (let j = 0; j < 5; j++) {
        const a = (j / 5) * Math.PI * 2;
        const spike = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.22, 8), crownMat);
        spike.position.set(Math.cos(a) * 0.27, 1.09, Math.sin(a) * 0.27);
        accessory.add(spike);
      }
    }
  }

  return {
    root,
    bodyMat,
    leftArm,
    rightArm,
    face,
    eyeL,
    eyeR,
    cheekMat,
    smile,
    openMouth,
    accessory,
  };
}

export function createPetSanctuaryScene(container, initialConfig, callbacks) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  } catch (err) {
    return {
      error: "WebGL 3D context is unavailable in this browser.",
      dispose() {},
    };
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(container.clientWidth || 800, container.clientHeight || 600);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(
    45,
    (container.clientWidth || 800) / (container.clientHeight || 600),
    0.1,
    60,
  );
  camera.position.set(0, 2.35, 5.4);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.07;
  controls.target.set(0, 0.95, 0);
  controls.minDistance = 2.2;
  controls.maxDistance = 7.6;
  controls.minPolarAngle = 0.28;
  controls.maxPolarAngle = Math.PI * 0.485;

  // Lighting
  const ambientLight = new THREE.HemisphereLight("#ffe4d6", "#1d1438", 1.15);
  scene.add(ambientLight);

  const keyLight = new THREE.DirectionalLight("#fff1dc", 1.45);
  keyLight.position.set(3.2, 6.2, 4.4);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.camera.near = 0.5;
  keyLight.shadow.camera.far = 18;
  keyLight.shadow.camera.left = -6;
  keyLight.shadow.camera.right = 6;
  keyLight.shadow.camera.top = 6;
  keyLight.shadow.camera.bottom = -6;
  scene.add(keyLight);

  const moonLight = new THREE.PointLight("#aef8fc", 1.8, 15);
  moonLight.position.set(0, 3.2, -4.6);
  scene.add(moonLight);

  const warmLampLight = new THREE.PointLight("#ffb36b", 1.3, 12);
  warmLampLight.position.set(-3.2, 2.3, -1.8);
  scene.add(warmLampLight);

  // Room Environment Group
  const roomGroup = new THREE.Group();
  scene.add(roomGroup);

  const floorGeo = new THREE.CircleGeometry(8.5, 48);
  const floorMat = new THREE.MeshStandardMaterial({ roughness: 0.78, metalness: 0.05 });
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  roomGroup.add(floor);

  // Curved Panoramic Sanctuary Wall
  const wallMat = new THREE.MeshStandardMaterial({
    roughness: 0.85,
    side: THREE.BackSide,
  });
  const wallCylinder = new THREE.Mesh(
    new THREE.CylinderGeometry(8.4, 8.4, 6.4, 48, 1, true),
    wallMat,
  );
  wallCylinder.position.y = 3.15;
  roomGroup.add(wallCylinder);

  // Baseboard & Ceiling Ring
  const trimMat = new THREE.MeshStandardMaterial({ roughness: 0.48 });
  const woodMat = new THREE.MeshStandardMaterial({ roughness: 0.7 });
  const glowMat = new THREE.MeshStandardMaterial({
    color: "#ffe4b5",
    emissive: "#ffbe76",
    emissiveIntensity: 0.9,
  });

  const baseboard = new THREE.Mesh(
    new THREE.TorusGeometry(8.3, 0.14, 10, 48),
    woodMat,
  );
  baseboard.rotation.x = Math.PI / 2;
  baseboard.position.y = 0.08;
  roomGroup.add(baseboard);

  // Arched Moonlit Window at the back
  const windowGroup = new THREE.Group();
  windowGroup.position.set(0, 2.1, -6.2);
  roomGroup.add(windowGroup);

  const windowSkyMat = new THREE.MeshBasicMaterial({ color: "#151238" });
  const windowPane = new THREE.Mesh(
    new THREE.CircleGeometry(2.1, 32),
    windowSkyMat,
  );
  windowPane.scale.set(1, 1.35, 1);
  windowGroup.add(windowPane);

  const windowFrame = new THREE.Mesh(
    new THREE.TorusGeometry(2.12, 0.14, 12, 40),
    woodMat,
  );
  windowFrame.scale.set(1, 1.35, 1);
  windowFrame.position.z = 0.05;
  windowGroup.add(windowFrame);

  // Mullion cross bars
  const mullionV = new THREE.Mesh(new THREE.BoxGeometry(0.11, 5.5, 0.12), woodMat);
  mullionV.position.z = 0.06;
  const mullionH = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.11, 0.12), woodMat);
  mullionH.position.set(0, -0.25, 0.06);
  windowGroup.add(mullionV, mullionH);

  // Big Glowing 3D Moon in window
  const moonMesh = new THREE.Mesh(
    new THREE.CircleGeometry(0.74, 28),
    new THREE.MeshBasicMaterial({ color: "#fff0bf" }),
  );
  moonMesh.position.set(0.65, 1.05, 0.03);
  windowGroup.add(moonMesh);

  // Curtains flanking the window
  for (const dir of [-1, 1]) {
    const curtain = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.52, 4.7, 16),
      trimMat,
    );
    curtain.position.set(dir * 2.35, 2.35, -5.85);
    curtain.castShadow = true;
    roomGroup.add(curtain);

    // Fairy lights garland bulbs
    for (let k = 0; k < 5; k++) {
      const lx = dir * (2.6 + k * 0.75);
      const ly = 4.35 - Math.sin((k / 4) * Math.PI) * 0.75;
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 10), glowMat);
      bulb.position.set(lx, ly, -5.2 + k * 0.35);
      roomGroup.add(bulb);
    }
  }

  // Circular Patterned Rug
  const rugMat = new THREE.MeshStandardMaterial({
    transparent: true,
    roughness: 0.9,
  });
  const rugMesh = new THREE.Mesh(new THREE.CircleGeometry(2.35, 48), rugMat);
  rugMesh.rotation.x = -Math.PI / 2;
  rugMesh.position.y = 0.015;
  rugMesh.receiveShadow = true;
  roomGroup.add(rugMesh);

  // Cozy 3D Bed (Right side of room)
  const bedGroup = new THREE.Group();
  bedGroup.position.set(3.45, 0, -2.3);
  bedGroup.rotation.y = -0.45;
  roomGroup.add(bedGroup);

  const bedFrame = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.48, 2.7), woodMat);
  bedFrame.position.y = 0.28;
  bedFrame.castShadow = true;
  bedFrame.receiveShadow = true;
  const headboard = new THREE.Mesh(new THREE.BoxGeometry(2.25, 1.3, 0.22), woodMat);
  headboard.position.set(0, 0.78, -1.25);
  headboard.castShadow = true;
  const blanket = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.32, 2.25), trimMat);
  blanket.position.set(0, 0.56, 0.12);
  blanket.castShadow = true;
  const pillow = new THREE.Mesh(
    new THREE.BoxGeometry(1.15, 0.26, 0.68),
    glowMat,
  );
  pillow.position.set(0, 0.74, -0.78);
  pillow.rotation.x = 0.22;
  pillow.castShadow = true;
  bedGroup.add(bedFrame, headboard, blanket, pillow);

  // Sideboard & Shelf Decor (Left side of room)
  const dresserGroup = new THREE.Group();
  dresserGroup.position.set(-3.35, 0, -2.2);
  dresserGroup.rotation.y = 0.48;
  roomGroup.add(dresserGroup);

  const cabinet = new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.15, 0.95), woodMat);
  cabinet.position.y = 0.575;
  cabinet.castShadow = true;
  cabinet.receiveShadow = true;
  const cabTop = new THREE.Mesh(new THREE.BoxGeometry(2.08, 0.12, 1.08), trimMat);
  cabTop.position.y = 1.18;
  cabTop.castShadow = true;
  dresserGroup.add(cabinet, cabTop);

  for (const dy of [0.38, 0.78]) {
    const drawer = new THREE.Mesh(
      new THREE.BoxGeometry(1.58, 0.3, 0.08),
      new THREE.MeshStandardMaterial({ color: "#4e2a4b", roughness: 0.6 }),
    );
    drawer.position.set(0, dy, 0.47);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 10), glowMat);
    knob.position.set(0, dy, 0.54);
    dresserGroup.add(drawer, knob);
  }

  // Shelf Decoration Group (swapped dynamically)
  const shelfGroup = new THREE.Group();
  shelfGroup.position.set(0, 1.24, 0);
  dresserGroup.add(shelfGroup);

  // Floating Ambient Fireflies around the 3D sanctuary
  const fireflyCount = 40;
  const fireflyGroup = new THREE.Group();
  scene.add(fireflyGroup);
  const fireflySpriteMat = new THREE.SpriteMaterial({
    map: makeGlowTexture("#ffe194"),
    color: "#ffea9f",
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const fireflies = Array.from({ length: fireflyCount }, (_, k) => {
    const sp = new THREE.Sprite(fireflySpriteMat);
    const angle = (k / fireflyCount) * Math.PI * 2;
    const rad = 2.6 + (k % 5) * 0.85;
    sp.position.set(
      Math.cos(angle) * rad,
      0.5 + (k % 7) * 0.55,
      Math.sin(angle) * rad,
    );
    sp.scale.setScalar(0.14 + (k % 3) * 0.06);
    fireflyGroup.add(sp);
    return { sp, base: sp.position.clone(), phase: k * 0.7 };
  });

  // Shadow blob beneath main pet
  const shadowBlob = new THREE.Mesh(
    new THREE.CircleGeometry(0.76, 24),
    new THREE.MeshBasicMaterial({
      color: "#090418",
      transparent: true,
      opacity: 0.42,
    }),
  );
  shadowBlob.rotation.x = -Math.PI / 2;
  shadowBlob.position.y = 0.025;
  scene.add(shadowBlob);

  // Main Pet Container
  const petHolder = new THREE.Group();
  petHolder.position.set(0, 0.92, 0);
  scene.add(petHolder);
  let petRig = null;

  // Companion Ghosts sitting gently in the background terrace
  const companionsGroup = new THREE.Group();
  scene.add(companionsGroup);
  const companionRigs = [];

  // Interactive 3D Props (Treat, Star Ball, Soap Bubbles, Hearts)
  const fxGroup = new THREE.Group();
  scene.add(fxGroup);

  const particles = [];
  const bubbles = [];
  const heartTex = makeGlowTexture("#ff6e96");
  const sparkleTex = makeGlowTexture("#ffe896");

  // Bouncing 3D Star Ball (for Play mode)
  const ballGroup = new THREE.Group();
  ballGroup.visible = false;
  const ballMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.28, 22, 18),
    new THREE.MeshStandardMaterial({
      color: "#ff5c8a",
      emissive: "#d63168",
      emissiveIntensity: 0.35,
      roughness: 0.25,
    }),
  );
  ballMesh.castShadow = true;
  ballMesh.name = "ballHit";
  const ballBand = new THREE.Mesh(
    new THREE.TorusGeometry(0.285, 0.03, 10, 24),
    new THREE.MeshStandardMaterial({
      color: "#ffe384",
      emissive: "#ffbe44",
      emissiveIntensity: 0.5,
    }),
  );
  ballGroup.add(ballMesh, ballBand);
  scene.add(ballGroup);
  let ballPos = new THREE.Vector3(1.15, 0.28, 1.35);
  let ballVel = new THREE.Vector3(0, 0, 0);

  // Flying Treat Mesh (for Feed mode)
  const treatGroup = new THREE.Group();
  treatGroup.visible = false;
  scene.add(treatGroup);
  let activeTreat = null;

  // State tracked by animation loop
  let config = { ...initialConfig };
  let mode = "pet"; // pet | feed | play | bath | sleep
  let sleeping = false;
  let happyTimer = 0;
  let eatTimer = 0;
  let spinTimer = 0;
  let petDragAccum = 0;
  let pointerNDC = new THREE.Vector2(0, 0);
  let draggingAction = false;
  let disposed = false;

  const raycaster = new THREE.Raycaster();
  let woodTex = null;
  let wallTex = null;
  let rugTex = null;

  function applyTheme(room) {
    const t = THEMES[room.theme] || THEMES[0];
    scene.background = new THREE.Color(t.sky);
    scene.fog = new THREE.Fog(t.sky, 11, 22);

    woodTex?.dispose();
    wallTex?.dispose();
    rugTex?.dispose();

    woodTex = makeWoodTexture(t.floor, t.wood);
    wallTex = makeWallTexture(t.wall, t.wood);
    floorMat.map = woodTex;
    floorMat.needsUpdate = true;
    wallMat.map = wallTex;
    wallMat.needsUpdate = true;

    woodMat.color.set(t.wood);
    trimMat.color.set(t.trim);
    glowMat.color.set(t.light);
    glowMat.emissive.set(t.light);
    moonLight.color.set(t.light);
    windowSkyMat.color.set(t.sky);

    if (room.rug === 3) {
      rugMesh.visible = false;
    } else {
      rugMesh.visible = true;
      rugTex = makeRugTexture(room.rug, t);
      rugMat.map = rugTex;
      rugMat.needsUpdate = true;
    }

    // Rebuild shelf item
    clearGroup(shelfGroup);
    if (room.shelf === 0) {
      // Flowers in vase
      const vase = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18, 0.13, 0.34, 14),
        trimMat,
      );
      vase.position.y = 0.17;
      shelfGroup.add(vase);
      [-0.16, 0, 0.16].forEach((ox, idx) => {
        const stem = new THREE.Mesh(
          new THREE.CylinderGeometry(0.025, 0.025, 0.36 + (idx === 1 ? 0.14 : 0), 8),
          new THREE.MeshStandardMaterial({ color: "#76d19f" }),
        );
        stem.position.set(ox * 0.6, 0.44, 0);
        stem.rotation.z = -ox * 1.1;
        const blossom = new THREE.Mesh(
          new THREE.SphereGeometry(0.13, 12, 12),
          new THREE.MeshStandardMaterial({ color: "#fff2e1" }),
        );
        blossom.position.set(ox, idx === 1 ? 0.68 : 0.56, 0);
        const core = new THREE.Mesh(
          new THREE.SphereGeometry(0.055, 10, 10),
          new THREE.MeshStandardMaterial({ color: "#ff9c58" }),
        );
        core.position.set(ox, idx === 1 ? 0.68 : 0.56, 0.08);
        shelfGroup.add(stem, blossom, core);
      });
    } else if (room.shelf === 1) {
      // Candles
      [-0.28, 0, 0.28].forEach((ox, idx) => {
        const h = idx === 1 ? 0.55 : 0.36;
        const candle = new THREE.Mesh(
          new THREE.CylinderGeometry(0.1, 0.11, h, 14),
          new THREE.MeshStandardMaterial({ color: "#ffefd4" }),
        );
        candle.position.set(ox, h / 2, 0);
        const flame = new THREE.Mesh(
          new THREE.SphereGeometry(0.06, 10, 10),
          glowMat,
        );
        flame.scale.set(0.7, 1.5, 0.7);
        flame.position.set(ox, h + 0.1, 0);
        shelfGroup.add(candle, flame);
      });
    } else if (room.shelf === 2) {
      // Glowing Jack-o'-lantern
      const pump = new THREE.Mesh(
        new THREE.SphereGeometry(0.32, 18, 14),
        new THREE.MeshStandardMaterial({ color: "#ff8543", roughness: 0.45 }),
      );
      pump.scale.set(1.15, 0.85, 1.05);
      pump.position.y = 0.27;
      const stem = new THREE.Mesh(
        new THREE.CylinderGeometry(0.04, 0.06, 0.16, 8),
        new THREE.MeshStandardMaterial({ color: "#58823c" }),
      );
      stem.position.y = 0.56;
      shelfGroup.add(pump, stem);
      for (const ex of [-0.11, 0.11]) {
        const eye = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.08, 3), glowMat);
        eye.position.set(ex, 0.32, 0.3);
        shelfGroup.add(eye);
      }
    } else {
      // Cute sitting black kitten
      const catMat = new THREE.MeshStandardMaterial({ color: "#20152f", roughness: 0.5 });
      const body = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 14), catMat);
      body.scale.set(0.9, 1.15, 0.9);
      body.position.y = 0.25;
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.19, 16, 14), catMat);
      head.position.y = 0.52;
      shelfGroup.add(body, head);
      for (const ex of [-0.11, 0.11]) {
        const ear = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.14, 4), catMat);
        ear.position.set(ex, 0.69, 0);
        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), glowMat);
        eye.position.set(ex * 0.65, 0.54, 0.16);
        shelfGroup.add(ear, eye);
      }
    }
  }

  function rebuildPet(cfg) {
    clearGroup(petHolder);
    const color = spiritColor(cfg.petId, cfg.isPiku, cfg.isStarter);
    const scale = cfg.isPiku ? 0.8 + (cfg.pikuStage || 0) * 0.11 : 1.08;
    petRig = buildSpiritMesh({
      colorHex: color,
      outfit: cfg.isPiku ? (cfg.pikuStage || 0) + 1 : cfg.room.outfit,
      spiritId: cfg.petId,
      scale,
      isPiku: cfg.isPiku,
      isStarter: cfg.isStarter,
    });
    petHolder.add(petRig.root);
  }

  function rebuildCompanions(companions = []) {
    clearGroup(companionsGroup);
    companionRigs.length = 0;
    const spots = [
      [-2.1, 0.58, -3.5],
      [2.2, 0.65, -3.8],
      [-3.7, 0.62, 0.6],
    ];
    companions.slice(0, 3).forEach((comp, idx) => {
      const rig = buildSpiritMesh({
        colorHex: spiritColor(comp.id, comp.isPiku),
        outfit: comp.outfit || 0,
        spiritId: comp.id,
        scale: 0.48,
        isPiku: comp.isPiku,
      });
      const [x, y, z] = spots[idx];
      rig.root.position.set(x, y, z);
      rig.root.lookAt(0, y, 0);
      companionsGroup.add(rig.root);
      companionRigs.push({ rig, baseY: y, phase: idx * 2.1 });
    });
  }

  function spawnParticle(pos, kind = "heart") {
    const isHeart = kind === "heart";
    const mat = new THREE.SpriteMaterial({
      map: isHeart ? heartTex : sparkleTex,
      color: isHeart ? "#ff779b" : "#fff098",
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const sp = new THREE.Sprite(mat);
    sp.position.copy(pos);
    sp.scale.setScalar(isHeart ? 0.36 : 0.24);
    fxGroup.add(sp);
    particles.push({
      sp,
      vel: new THREE.Vector3(
        (Math.random() - 0.5) * 0.8,
        0.95 + Math.random() * 0.75,
        (Math.random() - 0.5) * 0.8,
      ),
      life: 0,
      maxLife: 0.9 + Math.random() * 0.45,
    });
  }

  function spawnBubbles() {
    clearBubbles();
    const bMat = new THREE.MeshStandardMaterial({
      color: "#b8f6ff",
      emissive: "#5ecbff",
      emissiveIntensity: 0.25,
      transparent: true,
      opacity: 0.58,
      roughness: 0.08,
      metalness: 0.2,
    });
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * Math.PI * 2;
      const r = 0.45 + (k % 3) * 0.28;
      const b = new THREE.Mesh(
        new THREE.SphereGeometry(0.14 + (k % 3) * 0.05, 14, 14),
        bMat,
      );
      b.position.set(
        petHolder.position.x + Math.cos(a) * r,
        petHolder.position.y - 0.25 + (k % 4) * 0.28,
        petHolder.position.z + Math.sin(a) * r,
      );
      b.name = "bubbleHit";
      fxGroup.add(b);
      bubbles.push({ mesh: b, phase: k * 0.8, offset: new THREE.Vector3(Math.cos(a) * r, -0.25 + (k % 4) * 0.28, Math.sin(a) * r) });
    }
  }

  function clearBubbles() {
    while (bubbles.length) {
      const item = bubbles.pop();
      fxGroup.remove(item.mesh);
      disposeObject(item.mesh);
    }
  }

  function tossTreat(treatEmojiColor = "#ffb85c") {
    clearGroup(treatGroup);
    const bowl = new THREE.Mesh(
      new THREE.SphereGeometry(0.22, 16, 12),
      new THREE.MeshStandardMaterial({
        color: treatEmojiColor,
        emissive: treatEmojiColor,
        emissiveIntensity: 0.25,
        roughness: 0.35,
      }),
    );
    bowl.scale.set(1.2, 0.78, 1.2);
    treatGroup.add(bowl);
    treatGroup.visible = true;
    activeTreat = {
      t: 0,
      start: new THREE.Vector3(0, 0.4, 2.7),
    };
  }

  function kickBall(targetX = 0, targetZ = 0) {
    const dir = new THREE.Vector3(
      targetX - ballPos.x + (Math.random() - 0.5) * 0.8,
      0,
      targetZ - ballPos.z + (Math.random() - 0.5) * 0.8,
    );
    if (dir.lengthSq() < 0.05) dir.set(0.5, 0, -1);
    dir.normalize();
    ballVel.set(dir.x * 4.4, 3.8, dir.z * 4.4);
  }

  // Apply initial setup
  applyTheme(config.room);
  rebuildPet(config);
  rebuildCompanions(config.companions);

  // Pointer & Raycasting Interactions
  function updatePointer(ev) {
    const rect = renderer.domElement.getBoundingClientRect();
    pointerNDC.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
    pointerNDC.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
  }

  function onPointerDown(ev) {
    updatePointer(ev);
    raycaster.setFromCamera(pointerNDC, camera);

    if (mode === "bath" && bubbles.length) {
      const bubbleHits = raycaster.intersectObjects(
        bubbles.map((b) => b.mesh),
        false,
      );
      if (bubbleHits.length) {
        controls.enabled = false;
        draggingAction = true;
        popBubble(bubbleHits[0].object);
        return;
      }
    }

    if (mode === "play") {
      const ballHits = raycaster.intersectObject(ballGroup, true);
      if (ballHits.length) {
        controls.enabled = false;
        draggingAction = true;
        kickBall(petHolder.position.x, petHolder.position.z);
        callbacks.onBallKick?.();
        return;
      }
    }

    const petHits = raycaster.intersectObject(petHolder, true);
    if (petHits.length) {
      controls.enabled = false;
      draggingAction = true;
      if (sleeping) {
        sleeping = false;
        callbacks.onWake?.();
      } else if (mode === "pet") {
        happyTimer = 0.75;
        spawnParticle(petHits[0].point.clone().add(new THREE.Vector3(0, 0.2, 0.2)), "heart");
        callbacks.onPetTap?.();
      } else if (mode === "feed") {
        tossTreat("#ffcf70");
        callbacks.onFeedTap?.();
      } else if (mode === "bath") {
        spawnBubbles();
      } else if (mode === "play") {
        kickBall(petHolder.position.x, petHolder.position.z);
        callbacks.onBallKick?.();
      }
      return;
    }

    // If user clicks floor in play mode, toss ball toward that spot!
    if (mode === "play") {
      const floorHit = raycaster.intersectObject(floor, false);
      if (floorHit.length && floorHit[0].distance < 10) {
        const pt = floorHit[0].point;
        if (Math.hypot(pt.x, pt.z) < 3.6) {
          kickBall(pt.x, pt.z);
          callbacks.onBallKick?.();
        }
      }
    }
  }

  function popBubble(mesh) {
    const idx = bubbles.findIndex((b) => b.mesh === mesh);
    if (idx === -1) return;
    const pos = mesh.position.clone();
    fxGroup.remove(mesh);
    bubbles.splice(idx, 1);
    for (let k = 0; k < 3; k++) spawnParticle(pos, "sparkle");
    happyTimer = 0.45;
    callbacks.onBubblePop?.(bubbles.length);
    if (bubbles.length === 0) {
      spinTimer = 1.0;
      callbacks.onBathComplete?.();
    }
  }

  function onPointerMove(ev) {
    updatePointer(ev);
    if (!draggingAction) return;
    raycaster.setFromCamera(pointerNDC, camera);
    if (mode === "bath" && bubbles.length) {
      const hits = raycaster.intersectObjects(
        bubbles.map((b) => b.mesh),
        false,
      );
      if (hits.length) popBubble(hits[0].object);
    } else if (mode === "pet") {
      const hits = raycaster.intersectObject(petHolder, true);
      if (hits.length) {
        petDragAccum += Math.abs(ev.movementX || 2) + Math.abs(ev.movementY || 2);
        happyTimer = 0.5;
        if (petDragAccum > 38) {
          petDragAccum = 0;
          spawnParticle(hits[0].point.clone().add(new THREE.Vector3(0, 0.2, 0.15)), "heart");
          callbacks.onPetStroke?.();
        }
      }
    }
  }

  function onPointerUp() {
    draggingAction = false;
    controls.enabled = true;
  }

  renderer.domElement.addEventListener("pointerdown", onPointerDown, {
    capture: true,
  });
  window.addEventListener("pointermove", onPointerMove);
  window.addEventListener("pointerup", onPointerUp);

  const resizeObserver = new ResizeObserver(() => {
    if (disposed) return;
    const w = container.clientWidth || 800;
    const h = container.clientHeight || 600;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  });
  resizeObserver.observe(container);

  // Animation Loop
  let last = performance.now();
  let t = 0;
  let blinkCycle = 0;
  let sleepParticleTimer = 0;
  let frameId = 0;

  function animate(now) {
    if (disposed) return;
    frameId = requestAnimationFrame(animate);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    t += dt;
    blinkCycle += dt;

    if (happyTimer > 0) happyTimer = Math.max(0, happyTimer - dt);
    if (eatTimer > 0) eatTimer = Math.max(0, eatTimer - dt);
    if (spinTimer > 0) spinTimer = Math.max(0, spinTimer - dt);

    // Dim lights during Sleep mode
    const targetExp = sleeping ? 0.65 : 1.1;
    renderer.toneMappingExposure += (targetExp - renderer.toneMappingExposure) * dt * 4;
    warmLampLight.intensity = sleeping ? 0.35 : 1.3 + Math.sin(t * 6) * 0.08;
    moonLight.intensity = sleeping ? 2.4 : 1.8;

    // Pet movement & target location
    let targetX = 0;
    let targetZ = 0;
    let targetY = 0.92 + Math.sin(t * 2.4) * 0.09;

    if (sleeping) {
      targetX = 2.95;
      targetZ = -2.25;
      targetY = 1.05 + Math.sin(t * 1.4) * 0.04;
      sleepParticleTimer += dt;
      if (sleepParticleTimer > 0.9) {
        sleepParticleTimer = 0;
        spawnParticle(petHolder.position.clone().add(new THREE.Vector3(0.2, 0.9, 0.2)), "sparkle");
      }
    } else if (mode === "play") {
      // Ball physics
      ballVel.y -= 9.8 * dt;
      ballPos.addScaledVector(ballVel, dt);
      if (ballPos.y < 0.28) {
        ballPos.y = 0.28;
        ballVel.y = Math.abs(ballVel.y) * 0.68;
        if (ballVel.y < 0.25) ballVel.y = 0;
      }
      ballVel.x *= 1 - dt * 0.9;
      ballVel.z *= 1 - dt * 0.9;
      const distFromCenter = Math.hypot(ballPos.x, ballPos.z);
      if (distFromCenter > 3.1) {
        const nx = ballPos.x / distFromCenter;
        const nz = ballPos.z / distFromCenter;
        ballPos.x = nx * 3.1;
        ballPos.z = nz * 3.1;
        ballVel.x *= -0.75;
        ballVel.z *= -0.75;
      }
      ballGroup.position.copy(ballPos);
      ballGroup.rotation.x += ballVel.z * dt * 2;
      ballGroup.rotation.z -= ballVel.x * dt * 2;

      // Pet chases ball gently if ball is moving or away
      targetX = ballPos.x * 0.65;
      targetZ = ballPos.z * 0.65;
      const dToBall = Math.hypot(
        ballPos.x - petHolder.position.x,
        ballPos.z - petHolder.position.z,
      );
      if (dToBall < 0.95 && ballVel.length() > 0.4) {
        // Pet boops ball back toward player!
        kickBall((Math.random() - 0.5) * 1.4, 2.0);
        happyTimer = 0.85;
        spinTimer = 0.6;
        spawnParticle(petHolder.position.clone().add(new THREE.Vector3(0, 0.8, 0)), "heart");
        callbacks.onPetCatchBall?.();
      }
    }

    petHolder.position.x += (targetX - petHolder.position.x) * dt * 4.2;
    petHolder.position.z += (targetZ - petHolder.position.z) * dt * 4.2;
    petHolder.position.y +=
      (targetY + (happyTimer > 0 ? Math.abs(Math.sin(t * 14)) * 0.22 : 0) - petHolder.position.y) *
      dt *
      8;

    shadowBlob.position.x = petHolder.position.x;
    shadowBlob.position.z = petHolder.position.z;
    const shadowScale = Math.max(0.65, 1.15 - (petHolder.position.y - 0.8) * 0.35);
    shadowBlob.scale.setScalar(shadowScale);

    // Pet rotation & squash-stretch
    if (petRig) {
      if (spinTimer > 0) {
        petRig.root.rotation.y += dt * 11;
      } else if (sleeping) {
        petRig.root.rotation.y += (-0.45 - petRig.root.rotation.y) * dt * 3;
      } else {
        const aimX = mode === "play" ? ballPos.x * 0.22 : pointerNDC.x * 0.35;
        petRig.root.rotation.y += (aimX - petRig.root.rotation.y) * dt * 5;
      }

      const stretch = happyTimer > 0 ? 1 + Math.sin(t * 18) * 0.08 : 1;
      const baseScale = config.isPiku ? 0.8 + (config.pikuStage || 0) * 0.11 : 1.08;
      petRig.root.scale.set(
        baseScale * (2 - stretch),
        baseScale * stretch,
        baseScale * (2 - stretch),
      );

      // Arms wave
      const wave = happyTimer > 0 ? Math.sin(t * 16) * 0.45 : Math.sin(t * 2.5) * 0.12;
      petRig.leftArm.rotation.z = 0.48 + wave;
      petRig.rightArm.rotation.z = -0.48 - wave;

      // Eyes expression
      const isHappyEyes = happyTimer > 0 || sleeping;
      const isBlinking = !isHappyEyes && blinkCycle % 4.2 > 4.02;
      [petRig.eyeL, petRig.eyeR].forEach((eye) => {
        eye.pupil.visible = !isHappyEyes && !isBlinking;
        eye.glint.visible = !isHappyEyes && !isBlinking;
        eye.arc.visible = isHappyEyes || isBlinking;
        eye.arc.rotation.z = sleeping ? Math.PI : 0;
        if (!isHappyEyes) {
          eye.eg.position.x = (eye === petRig.eyeL ? -0.26 : 0.26) + pointerNDC.x * 0.03;
          eye.eg.position.y = 0.08 + pointerNDC.y * 0.025;
        }
      });

      petRig.cheekMat.emissiveIntensity = happyTimer > 0 ? 0.65 : 0.22;
      petRig.smile.visible = eatTimer <= 0 && !sleeping;
      petRig.openMouth.visible = eatTimer > 0;
    }

    // Active flying treat animation
    if (activeTreat) {
      activeTreat.t += dt * 1.9;
      const u = Math.min(1, activeTreat.t);
      const targetPos = petHolder.position.clone().add(new THREE.Vector3(0, 0.1, 0.7));
      treatGroup.position.lerpVectors(activeTreat.start, targetPos, u);
      treatGroup.position.y += Math.sin(u * Math.PI) * 1.1;
      treatGroup.rotation.y += dt * 5;
      if (u >= 1) {
        activeTreat = null;
        treatGroup.visible = false;
        eatTimer = 0.75;
        happyTimer = 0.9;
        for (let k = 0; k < 6; k++) spawnParticle(targetPos, "sparkle");
      }
    }

    // Soap bubbles hover around pet
    bubbles.forEach((b) => {
      b.mesh.position.set(
        petHolder.position.x + b.offset.x + Math.sin(t * 2.5 + b.phase) * 0.08,
        petHolder.position.y + b.offset.y + Math.cos(t * 2.2 + b.phase) * 0.08,
        petHolder.position.z + b.offset.z,
      );
    });

    // Background companions gentle bob
    companionRigs.forEach((c) => {
      c.rig.root.position.y = c.baseY + Math.sin(t * 2 + c.phase) * 0.09;
    });

    // Fireflies drift
    fireflies.forEach((f) => {
      f.sp.position.y = f.base.y + Math.sin(t * 1.4 + f.phase) * 0.22;
      f.sp.position.x = f.base.x + Math.cos(t * 0.9 + f.phase) * 0.16;
    });

    // Floating hearts/sparkles update
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life += dt;
      p.sp.position.addScaledVector(p.vel, dt);
      p.sp.material.opacity = Math.max(0, 1 - p.life / p.maxLife);
      if (p.life >= p.maxLife) {
        fxGroup.remove(p.sp);
        p.sp.material.dispose();
        particles.splice(i, 1);
      }
    }

    controls.update();
    renderer.render(scene, camera);
  }

  frameId = requestAnimationFrame(animate);

  return {
    updateConfig(next) {
      const themeChanged =
        next.room.theme !== config.room.theme ||
        next.room.rug !== config.room.rug ||
        next.room.shelf !== config.room.shelf;
      const petChanged =
        next.petId !== config.petId ||
        next.isPiku !== config.isPiku ||
        next.isStarter !== config.isStarter ||
        next.pikuStage !== config.pikuStage ||
        next.room.outfit !== config.room.outfit;
      const compsChanged =
        JSON.stringify(next.companions || []) !==
        JSON.stringify(config.companions || []);

      config = { ...next };
      if (themeChanged) applyTheme(config.room);
      if (petChanged) rebuildPet(config);
      if (compsChanged) rebuildCompanions(config.companions);
    },
    setMode(nextMode) {
      mode = nextMode;
      sleeping = nextMode === "sleep";
      ballGroup.visible = nextMode === "play";
      if (nextMode === "play") {
        ballPos.set(1.15, 0.28, 1.35);
        ballVel.set(0, 2.2, 0);
      }
      if (nextMode === "bath") spawnBubbles();
      else clearBubbles();
    },
    triggerFeed(colorHex = "#ffb85c") {
      sleeping = false;
      tossTreat(colorHex);
    },
    triggerHappy(spin = false) {
      sleeping = false;
      happyTimer = 0.85;
      if (spin) spinTimer = 0.8;
      for (let k = 0; k < 4; k++) {
        spawnParticle(
          petHolder.position.clone().add(new THREE.Vector3((Math.random() - 0.5) * 0.6, 0.6, 0.3)),
          "heart",
        );
      }
    },
    setCameraPreset(preset) {
      if (preset === "close") {
        camera.position.set(0, 1.45, 2.75);
        controls.target.set(0, 1.02, 0);
      } else if (preset === "room") {
        camera.position.set(3.2, 3.0, 5.8);
        controls.target.set(0, 1.0, -0.8);
      } else if (preset === "bed") {
        camera.position.set(1.4, 2.2, 1.8);
        controls.target.set(2.8, 0.9, -2.1);
      } else {
        camera.position.set(0, 2.35, 5.4);
        controls.target.set(0, 0.95, 0);
      }
      controls.update();
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener("pointerdown", onPointerDown, {
        capture: true,
      });
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      controls.dispose();
      woodTex?.dispose();
      wallTex?.dispose();
      rugTex?.dispose();
      heartTex.dispose();
      sparkleTex.dispose();
      fireflySpriteMat.dispose();
      disposeObject(scene);
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
