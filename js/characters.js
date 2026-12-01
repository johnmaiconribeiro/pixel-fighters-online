// =====================================================
// PIXEL FIGHTERS 3D — Premium low-poly fighters + anim
// =====================================================
const CHARACTERS = [
  { id:0, name:"Blade",  gender:"M", color:"#3b82f6", accent:"#1d4ed8", skin:"#f5c19a", hair:"#1e3a5f", strength:8, speed:7, defense:6, aura:"#60a5fa" },
  { id:1, name:"Raven",  gender:"F", color:"#a855f7", accent:"#7e22ce", skin:"#e8b89d", hair:"#2e1065", strength:7, speed:9, defense:5, aura:"#c084fc" },
  { id:2, name:"Titan",  gender:"M", color:"#ef4444", accent:"#b91c1c", skin:"#d4a574", hair:"#450a0a", strength:10,speed:4, defense:9, aura:"#f87171" },
  { id:3, name:"Luna",   gender:"F", color:"#eab308", accent:"#a16207", skin:"#fde68a", hair:"#fef9c3", strength:6, speed:8, defense:7, aura:"#fde047" },
  { id:4, name:"Shadow", gender:"M", color:"#475569", accent:"#1e293b", skin:"#c4a574", hair:"#0f172a", strength:7, speed:8, defense:6, aura:"#94a3b8" },
  { id:5, name:"Nova",   gender:"F", color:"#ec4899", accent:"#be185d", skin:"#f5c19a", hair:"#831843", strength:8, speed:7, defense:6, aura:"#f9a8d4" },
  { id:6, name:"Iron",   gender:"M", color:"#94a3b8", accent:"#64748b", skin:"#d4a574", hair:"#334155", strength:9, speed:5, defense:8, aura:"#cbd5e1" },
  { id:7, name:"Vixen",  gender:"F", color:"#f97316", accent:"#c2410c", skin:"#e8b89d", hair:"#7c2d12", strength:7, speed:8, defense:6, aura:"#fdba74" },
  { id:8, name:"Rex",    gender:"M", color:"#22c55e", accent:"#15803d", skin:"#f5c19a", hair:"#14532d", strength:8, speed:6, defense:7, aura:"#86efac" },
  { id:9, name:"Aurora", gender:"F", color:"#06b6d4", accent:"#0e7490", skin:"#fde68a", hair:"#a5f3fc", strength:6, speed:9, defense:5, aura:"#67e8f9" }
];

function C(c){ return new THREE.Color(c); }
function mat(c, opts){ return new THREE.MeshStandardMaterial(Object.assign({ color: C(c), roughness: 0.55, metalness: 0.15 }, opts||{})); }

function createFighterMesh(char) {
  const root = new THREE.Group();
  const parts = {};
  root.userData.parts = parts;
  root.userData.char = char;

  const mBody = mat(char.color);
  const mAcc  = mat(char.accent, { roughness: 0.7 });
  const mSkin = mat(char.skin, { roughness: 0.8, metalness: 0 });
  const mHair = mat(char.hair, { roughness: 0.65 });
  const mBoot = mat("#1a1a2e", { roughness: 0.9 });
  const mBelt = mat("#fbbf24", { metalness: 0.6, roughness: 0.35 });
  const mWhite = mat("#f1f5f9");

  // HIPS
  const hips = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.18, 0.28), mAcc);
  hips.position.y = 0.85;
  root.add(hips);

  // TORSO (tapered look with 2 boxes)
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.55, 0.3), mBody);
  torso.position.y = 1.25;
  torso.castShadow = true;
  root.add(torso); parts.torso = torso;

  const chest = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.28, 0.34), mBody);
  chest.position.y = 1.48;
  root.add(chest);

  // Collar / gi
  const collar = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.08, 0.36), mWhite);
  collar.position.y = 1.62;
  root.add(collar);

  // Belt + knot
  const belt = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.1, 0.32), mBelt);
  belt.position.y = 0.95;
  root.add(belt);
  const knot = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.16, 0.08), mBelt);
  knot.position.set(0, 0.92, 0.18);
  root.add(knot);

  // Muscle lines
  const abs = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.32, 0.02), mAcc);
  abs.position.set(0, 1.15, 0.16);
  root.add(abs);

  // HEAD
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.4, 0.4), mSkin);
  head.position.y = 1.88;
  head.castShadow = true;
  root.add(head); parts.head = head;

  // Ears
  [-0.22, 0.22].forEach(ex => {
    const ear = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.1, 0.08), mSkin);
    ear.position.set(ex, 1.88, 0);
    root.add(ear);
  });

  // SPIKY HAIR
  const hairG = new THREE.Group();
  hairG.position.y = 2.0;
  const spikeData = char.gender === "F"
    ? [[-0.2,0.15,0,0.13,0.38,0.13],[0.2,0.15,0,0.13,0.38,0.13],[0,0.32,0,0.15,0.48,0.15],[-0.12,0.22,0.08,0.11,0.3,0.11],[0.12,0.25,-0.06,0.11,0.34,0.11],[-0.25,0.05,0.05,0.1,0.28,0.12],[0.25,0.05,0.05,0.1,0.28,0.12],[-0.08,0.18,-0.12,0.1,0.22,0.1]]
    : [[0,0.4,0,0.16,0.55,0.16],[-0.18,0.3,0.06,0.13,0.45,0.13],[0.18,0.32,-0.04,0.13,0.48,0.13],[-0.26,0.14,0,0.11,0.32,0.11],[0.26,0.16,0,0.11,0.34,0.11],[0,0.18,0.16,0.13,0.36,0.13],[-0.1,0.22,-0.1,0.1,0.28,0.1],[0.1,0.28,0.1,0.1,0.3,0.1]];
  spikeData.forEach(([x,y,z,w,h,d]) => {
    const s = new THREE.Mesh(new THREE.BoxGeometry(w,h,d), mHair);
    s.position.set(x,y,z);
    hairG.add(s);
  });
  const hairBase = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.16, 0.42), mHair);
  hairBase.position.y = 0.06;
  hairG.add(hairBase);
  root.add(hairG); parts.hair = hairG;

  // Eyes
  const mEye = mat("#0f172a");
  const mIris = mat(char.aura, { emissive: C(char.aura), emissiveIntensity: 0.35 });
  const mShine = new THREE.MeshBasicMaterial({ color: 0xffffff });
  [-0.1, 0.1].forEach(ex => {
    const eye = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.12, 0.05), mEye);
    eye.position.set(ex, 1.9, 0.2);
    root.add(eye);
    const iris = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.06, 0.04), mIris);
    iris.position.set(ex, 1.9, 0.23);
    root.add(iris);
    const shine = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.03, 0.03), mShine);
    shine.position.set(ex - 0.02, 1.93, 0.25);
    root.add(shine);
  });

  // ARMS
  function makeArm(side) {
    const g = new THREE.Group();
    const upper = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.42, 0.15), mBody);
    upper.position.y = -0.18;
    g.add(upper);
    const lower = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.38, 0.13), mSkin);
    lower.position.y = -0.52;
    g.add(lower);
    const fist = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 0.16), mSkin);
    fist.position.y = -0.75;
    g.add(fist);
    g.position.set(side * 0.42, 1.45, 0);
    return g;
  }
  parts.armL = makeArm(-1);
  parts.armR = makeArm(1);
  root.add(parts.armL); root.add(parts.armR);

  // LEGS
  function makeLeg(side) {
    const g = new THREE.Group();
    const thigh = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.42, 0.2), mAcc);
    thigh.position.y = -0.18;
    g.add(thigh);
    const shin = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.38, 0.18), mAcc);
    shin.position.y = -0.52;
    g.add(shin);
    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.14, 0.3), mBoot);
    boot.position.set(0, -0.76, 0.04);
    g.add(boot);
    g.position.set(side * 0.14, 0.78, 0);
    return g;
  }
  parts.legL = makeLeg(-1);
  parts.legR = makeLeg(1);
  root.add(parts.legL); root.add(parts.legR);

  // Shoulders pads
  [-0.38, 0.38].forEach(sx => {
    const pad = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, 0.22), mAcc);
    pad.position.set(sx, 1.55, 0);
    root.add(pad);
  });

  // AURA sphere
  const auraMat = new THREE.MeshBasicMaterial({
    color: C(char.aura), transparent: true, opacity: 0.22, depth: THREE.DoubleSide, depthWrite: false
  });
  const aura = new THREE.Mesh(new THREE.SphereGeometry(0.95, 16, 16), auraMat);
  aura.position.y = 1.15;
  aura.visible = false;
  root.add(aura); parts.aura = aura;

  // Outer aura ring
  const ringMat = new THREE.MeshBasicMaterial({ color: C(char.aura), transparent: true, opacity: 0.35, side: THREE.DoubleSide, depthWrite: false });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.04, 8, 24), ringMat);
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.15;
  ring.visible = false;
  root.add(ring); parts.ring = ring;

  return root;
}

function animateFighter(mesh, state, frame, facing) {
  if (!mesh?.userData?.parts) return;
  const p = mesh.userData.parts;
  const t = frame * 0.15;
  let pose = state;
  if (state === "fireball" || state === "super") pose = "special";
  if (state === "dp") pose = "uppercut";

  // soft reset
  p.armL.rotation.set(0, 0, 0.08);
  p.armR.rotation.set(0, 0, -0.08);
  p.legL.rotation.set(0, 0, 0);
  p.legR.rotation.set(0, 0, 0);
  p.torso.rotation.set(0, 0, 0);
  p.head.rotation.set(0, 0, 0);
  mesh.position.y = 0;
  if (p.aura) p.aura.visible = false;
  if (p.ring) p.ring.visible = false;

  const power = ["special","uppercut","heavyPunch","heavyKick","dash","super"].includes(pose);

  if (pose === "idle") {
    p.armL.rotation.x = Math.sin(t) * 0.1;
    p.armR.rotation.x = -Math.sin(t) * 0.1;
    mesh.position.y = Math.sin(t) * 0.025;
    p.head.rotation.y = Math.sin(t * 0.5) * 0.05;
  } else if (pose === "walk") {
    const s = Math.sin(t * 2.8);
    p.legL.rotation.x = s * 0.7;
    p.legR.rotation.x = -s * 0.7;
    p.armL.rotation.x = -s * 0.5;
    p.armR.rotation.x = s * 0.5;
    mesh.position.y = Math.abs(s) * 0.04;
  } else if (pose === "punch" || pose === "lowPunch") {
    p.armR.rotation.x = -1.75;
    p.armR.rotation.z = -0.35;
    p.armL.rotation.x = 0.35;
    p.torso.rotation.y = 0.25;
  } else if (pose === "heavyPunch") {
    p.armR.rotation.x = -1.95;
    p.armR.rotation.z = -0.55;
    p.armL.rotation.x = -0.9;
    p.torso.rotation.y = 0.4;
    if (p.aura) p.aura.visible = true;
  } else if (pose === "kick" || pose === "heavyKick") {
    p.legR.rotation.x = -1.85;
    p.legR.rotation.z = -0.25;
    p.armL.rotation.x = -0.55;
    p.armR.rotation.x = 0.45;
    p.torso.rotation.z = -0.1;
    if (pose === "heavyKick" && p.aura) p.aura.visible = true;
  } else if (pose === "sweep" || pose === "slide") {
    p.legR.rotation.x = -1.3;
    p.legR.rotation.z = 1.0;
    p.legL.rotation.x = -0.4;
    mesh.position.y = -0.28;
    p.torso.rotation.x = 0.15;
  } else if (pose === "uppercut") {
    p.armR.rotation.x = -2.55;
    p.armR.rotation.z = -0.45;
    p.armL.rotation.x = 0.3;
    p.torso.rotation.x = -0.25;
    p.legL.rotation.x = -0.2;
    if (p.aura) p.aura.visible = true;
    if (p.ring) p.ring.visible = true;
  } else if (pose === "spinKick") {
    p.legR.rotation.x = -1.6;
    p.legR.rotation.y = 1.35;
    p.armL.rotation.z = 1.0;
    p.armR.rotation.z = -1.0;
    p.torso.rotation.y = 0.5;
  } else if (pose === "diveKick") {
    p.legL.rotation.x = -0.9;
    p.legR.rotation.x = -1.15;
    p.torso.rotation.x = 0.55;
    p.armL.rotation.x = 0.7;
    p.armR.rotation.x = 0.7;
  } else if (pose === "special") {
    p.armL.rotation.x = -1.35;
    p.armR.rotation.x = -1.35;
    p.armL.rotation.z = 0.65;
    p.armR.rotation.z = -0.65;
    p.legL.rotation.z = 0.15;
    p.legR.rotation.z = -0.15;
    if (p.aura) { p.aura.visible = true; p.aura.scale.setScalar(1.15 + Math.sin(t * 5) * 0.12); }
    if (p.ring) { p.ring.visible = true; p.ring.scale.setScalar(1 + Math.sin(t * 4) * 0.15); }
  } else if (pose === "crouch") {
    mesh.position.y = -0.38;
    p.legL.rotation.x = -0.95;
    p.legR.rotation.x = -0.95;
    p.armL.rotation.x = 0.5;
    p.armR.rotation.x = 0.5;
    p.torso.rotation.x = 0.15;
  } else if (pose === "dash") {
    p.armL.rotation.x = 0.9;
    p.armR.rotation.x = 0.9;
    p.legL.rotation.x = 0.55;
    p.legR.rotation.x = -0.35;
    p.torso.rotation.x = 0.2;
    if (p.aura) p.aura.visible = true;
  } else if (pose === "jump" || pose === "fall") {
    p.legL.rotation.x = -0.55;
    p.legR.rotation.x = -0.35;
    p.armL.rotation.x = -0.7;
    p.armR.rotation.x = -0.5;
  } else if (pose === "hit") {
    p.armL.rotation.x = 0.6;
    p.armR.rotation.x = 0.6;
    p.torso.rotation.x = 0.3;
    p.head.rotation.x = 0.25;
    p.legL.rotation.x = -0.2;
  } else if (pose === "block" || pose === "perfectBlock") {
    p.armL.rotation.x = -1.15;
    p.armR.rotation.x = -1.15;
    p.armL.rotation.z = 0.75;
    p.armR.rotation.z = -0.75;
    p.torso.rotation.x = -0.1;
  }

  if (power && p.aura) {
    p.aura.material.opacity = 0.18 + Math.sin(t * 6) * 0.08;
  }

  mesh.scale.x = facing >= 0 ? 1 : -1;
}
