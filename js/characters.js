// =====================================================
// PIXEL FIGHTERS 3D — Front-facing anime fighters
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
function mat(c, o){ return new THREE.MeshStandardMaterial(Object.assign({ color: C(c), roughness: 0.5, metalness: 0.12 }, o||{})); }

function createFighterMesh(char) {
  const root = new THREE.Group();
  const parts = {};
  root.userData.parts = parts;
  root.userData.char = char;

  const mBody = mat(char.color);
  const mAcc  = mat(char.accent, { roughness: 0.65 });
  const mSkin = mat(char.skin, { roughness: 0.75, metalness: 0 });
  const mHair = mat(char.hair, { roughness: 0.6 });
  const mBoot = mat("#141428", { roughness: 0.9 });
  const mBelt = mat("#fbbf24", { metalness: 0.7, roughness: 0.3 });
  const mWhite = mat("#f8fafc");
  const mEye = mat("#0b1220");
  const mIris = mat(char.aura, { emissive: C(char.aura), emissiveIntensity: 0.45 });

  // Hips
  const hips = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.2, 0.3), mAcc);
  hips.position.y = 0.88; root.add(hips);

  // Torso + chest
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.58, 0.32), mBody);
  torso.position.y = 1.28; torso.castShadow = true; root.add(torso); parts.torso = torso;

  const chest = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.3, 0.36), mBody);
  chest.position.y = 1.52; root.add(chest);

  // Collar
  const collar = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.09, 0.38), mWhite);
  collar.position.y = 1.68; root.add(collar);

  // Belt
  const belt = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.11, 0.34), mBelt);
  belt.position.y = 0.98; root.add(belt);
  const knot = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.18, 0.1), mBelt);
  knot.position.set(0, 0.95, 0.2); root.add(knot);

  // Abs
  const abs = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.34, 0.03), mAcc);
  abs.position.set(0, 1.18, 0.17); root.add(abs);

  // Shoulders
  [-0.4, 0.4].forEach(sx => {
    const pad = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.16, 0.24), mAcc);
    pad.position.set(sx, 1.58, 0); root.add(pad);
  });

  // HEAD — facing +Z (camera)
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.44, 0.42), mSkin);
  head.position.y = 1.95; head.castShadow = true; root.add(head); parts.head = head;

  [-0.24, 0.24].forEach(ex => {
    const ear = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.12, 0.09), mSkin);
    ear.position.set(ex, 1.95, 0); root.add(ear);
  });

  // Face features toward camera (+Z)
  // Brows
  const brow = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.04, 0.04), mHair);
  brow.position.set(0, 2.08, 0.2); root.add(brow); parts.brow = brow;

  // Eyes
  [-0.11, 0.11].forEach(ex => {
    const white = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.13, 0.05), mEye);
    white.position.set(ex, 1.97, 0.21); root.add(white);
    const iris = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.07, 0.04), mIris);
    iris.position.set(ex, 1.97, 0.24); root.add(iris);
    const shine = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.03, 0.03), new THREE.MeshBasicMaterial({ color: 0xffffff }));
    shine.position.set(ex - 0.02, 2.0, 0.26); root.add(shine);
  });

  // Mouth
  const mouth = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.03, 0.03), mAcc);
  mouth.position.set(0, 1.82, 0.22); root.add(mouth); parts.mouth = mouth;

  // SPIKY HAIR (front-facing silhouette)
  const hairG = new THREE.Group();
  hairG.position.y = 2.08;
  const spikes = char.gender === "F"
    ? [[-0.22,0.12,0.05,0.14,0.4,0.14],[0.22,0.12,0.05,0.14,0.4,0.14],[0,0.35,0,0.16,0.52,0.16],[-0.12,0.22,0.1,0.12,0.32,0.12],[0.12,0.26,-0.05,0.12,0.36,0.12],[-0.28,0.0,0.08,0.12,0.35,0.14],[0.28,0.0,0.08,0.12,0.35,0.14],[0,0.15,0.18,0.14,0.28,0.12],[-0.15,0.18,-0.12,0.1,0.25,0.1],[0.15,0.2,-0.1,0.1,0.28,0.1]]
    : [[0,0.42,0,0.17,0.58,0.17],[-0.2,0.32,0.08,0.14,0.48,0.14],[0.2,0.34,-0.04,0.14,0.5,0.14],[-0.28,0.14,0.02,0.12,0.34,0.12],[0.28,0.16,0.02,0.12,0.36,0.12],[0,0.2,0.18,0.14,0.38,0.14],[-0.12,0.24,-0.12,0.11,0.3,0.11],[0.12,0.3,0.1,0.11,0.32,0.11],[-0.08,0.38,0.05,0.1,0.35,0.1],[0.08,0.4,-0.02,0.1,0.38,0.1]];
  spikes.forEach(([x,y,z,w,h,d]) => {
    const s = new THREE.Mesh(new THREE.BoxGeometry(w,h,d), mHair);
    s.position.set(x,y,z); hairG.add(s);
  });
  const hairBase = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.18, 0.44), mHair);
  hairBase.position.y = 0.05; hairG.add(hairBase);
  // Front bangs toward camera
  const bangs = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.12, 0.1), mHair);
  bangs.position.set(0, 0.02, 0.22); hairG.add(bangs);
  root.add(hairG); parts.hair = hairG;

  // ARMS — built so punches go sideways in world but character faces cam
  function makeArm(side) {
    const g = new THREE.Group();
    const upper = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.44, 0.16), mBody);
    upper.position.y = -0.2; g.add(upper);
    const lower = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.4, 0.14), mSkin);
    lower.position.y = -0.55; g.add(lower);
    const fist = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.15, 0.17), mSkin);
    fist.position.y = -0.78; g.add(fist);
    // energy fist glow (hidden)
    const glow = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), new THREE.MeshBasicMaterial({ color: C(char.aura), transparent: true, opacity: 0.5 }));
    glow.position.y = -0.78; glow.visible = false; g.add(glow);
    g.userData.glow = glow;
    g.position.set(side * 0.44, 1.5, 0);
    return g;
  }
  parts.armL = makeArm(-1);
  parts.armR = makeArm(1);
  root.add(parts.armL); root.add(parts.armR);

  // LEGS
  function makeLeg(side) {
    const g = new THREE.Group();
    const thigh = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.44, 0.22), mAcc);
    thigh.position.y = -0.2; g.add(thigh);
    const shin = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.4, 0.19), mAcc);
    shin.position.y = -0.55; g.add(shin);
    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.15, 0.32), mBoot);
    boot.position.set(0, -0.8, 0.05); g.add(boot);
    g.position.set(side * 0.15, 0.82, 0);
    return g;
  }
  parts.legL = makeLeg(-1);
  parts.legR = makeLeg(1);
  root.add(parts.legL); root.add(parts.legR);

  // Aura
  const aura = new THREE.Mesh(
    new THREE.SphereGeometry(1.0, 18, 18),
    new THREE.MeshBasicMaterial({ color: C(char.aura), transparent: true, opacity: 0.2, depthWrite: false, side: THREE.DoubleSide })
  );
  aura.position.y = 1.2; aura.visible = false; root.add(aura); parts.aura = aura;

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.75, 0.05, 8, 28),
    new THREE.MeshBasicMaterial({ color: C(char.aura), transparent: true, opacity: 0.4, depthWrite: false })
  );
  ring.rotation.x = Math.PI / 2; ring.position.y = 0.12; ring.visible = false;
  root.add(ring); parts.ring = ring;

  // Always face camera by default (front)
  root.rotation.y = 0;
  return root;
}

/**
 * Animate in FRONT VIEW.
 * facing: 1 = attacks toward +X (right), -1 toward -X (left)
 * Character always looks at camera; limbs extend sideways.
 */
function animateFighter(mesh, state, frame, facing) {
  if (!mesh?.userData?.parts) return;
  const p = mesh.userData.parts;
  const t = frame * 0.15;
  let pose = state;
  if (state === "fireball" || state === "super") pose = "special";
  if (state === "dp") pose = "uppercut";

  // Face camera always
  mesh.rotation.y = 0;
  mesh.scale.set(1, 1, 1);

  // reset limbs
  p.armL.rotation.set(0, 0, 0.12);
  p.armR.rotation.set(0, 0, -0.12);
  p.legL.rotation.set(0, 0, 0);
  p.legR.rotation.set(0, 0, 0);
  p.torso.rotation.set(0, 0, 0);
  p.head.rotation.set(0, 0, 0);
  mesh.position.y = 0;
  if (p.aura) p.aura.visible = false;
  if (p.ring) p.ring.visible = false;
  if (p.armR.userData.glow) p.armR.userData.glow.visible = false;
  if (p.armL.userData.glow) p.armL.userData.glow.visible = false;

  // Which arm/leg is "lead" toward opponent
  const leadArm = facing >= 0 ? p.armR : p.armL;
  const backArm = facing >= 0 ? p.armL : p.armR;
  const leadLeg = facing >= 0 ? p.legR : p.legL;
  const backLeg = facing >= 0 ? p.legL : p.legR;
  const sideSign = facing >= 0 ? 1 : -1;

  if (pose === "idle") {
    p.armL.rotation.x = Math.sin(t) * 0.1;
    p.armR.rotation.x = -Math.sin(t) * 0.1;
    mesh.position.y = Math.sin(t) * 0.03;
    p.head.rotation.y = Math.sin(t * 0.4) * 0.06;
  } else if (pose === "walk") {
    const s = Math.sin(t * 2.8);
    p.legL.rotation.x = s * 0.65;
    p.legR.rotation.x = -s * 0.65;
    p.armL.rotation.x = -s * 0.45;
    p.armR.rotation.x = s * 0.45;
    mesh.position.y = Math.abs(s) * 0.04;
  } else if (pose === "punch" || pose === "lowPunch") {
    // Punch toward side of opponent, still facing cam
    leadArm.rotation.z = sideSign * -1.5;
    leadArm.rotation.x = -0.4;
    backArm.rotation.x = 0.35;
    p.torso.rotation.y = sideSign * 0.2;
    p.head.rotation.y = sideSign * 0.15;
    if (leadArm.userData.glow) leadArm.userData.glow.visible = true;
  } else if (pose === "heavyPunch") {
    leadArm.rotation.z = sideSign * -1.7;
    leadArm.rotation.x = -0.6;
    backArm.rotation.z = sideSign * 0.4;
    p.torso.rotation.y = sideSign * 0.35;
    if (p.aura) p.aura.visible = true;
    if (leadArm.userData.glow) leadArm.userData.glow.visible = true;
  } else if (pose === "kick" || pose === "heavyKick") {
    leadLeg.rotation.z = sideSign * -1.6;
    leadLeg.rotation.x = -0.3;
    backArm.rotation.z = sideSign * 0.5;
    leadArm.rotation.z = sideSign * -0.4;
    p.torso.rotation.z = sideSign * -0.12;
    if (pose === "heavyKick" && p.aura) p.aura.visible = true;
  } else if (pose === "sweep" || pose === "slide") {
    leadLeg.rotation.z = sideSign * -1.2;
    leadLeg.rotation.x = 0.3;
    mesh.position.y = -0.3;
    p.torso.rotation.x = 0.2;
  } else if (pose === "uppercut") {
    leadArm.rotation.x = -2.4;
    leadArm.rotation.z = sideSign * -0.5;
    p.torso.rotation.x = -0.2;
    if (p.aura) p.aura.visible = true;
    if (p.ring) p.ring.visible = true;
    if (leadArm.userData.glow) leadArm.userData.glow.visible = true;
  } else if (pose === "spinKick") {
    leadLeg.rotation.z = sideSign * -1.5;
    leadLeg.rotation.y = sideSign * 0.8;
    p.armL.rotation.z = 0.9;
    p.armR.rotation.z = -0.9;
    p.torso.rotation.y = sideSign * 0.4;
  } else if (pose === "diveKick") {
    p.legL.rotation.x = -0.9;
    p.legR.rotation.x = -1.1;
    p.torso.rotation.x = 0.5;
    p.armL.rotation.x = 0.7;
    p.armR.rotation.x = 0.7;
  } else if (pose === "special") {
    // Hadoken charge — both hands forward toward camera + slightly to side
    p.armL.rotation.x = -1.4;
    p.armR.rotation.x = -1.4;
    p.armL.rotation.z = 0.5;
    p.armR.rotation.z = -0.5;
    p.armL.position.z = 0.15;
    p.armR.position.z = 0.15;
    if (p.aura) { p.aura.visible = true; p.aura.scale.setScalar(1.2 + Math.sin(t * 5) * 0.1); }
    if (p.ring) { p.ring.visible = true; p.ring.scale.setScalar(1 + Math.sin(t * 4) * 0.12); }
  } else if (pose === "crouch") {
    mesh.position.y = -0.4;
    p.legL.rotation.x = -1.0;
    p.legR.rotation.x = -1.0;
    p.armL.rotation.x = 0.45;
    p.armR.rotation.x = 0.45;
  } else if (pose === "dash") {
    p.armL.rotation.x = 0.85;
    p.armR.rotation.x = 0.85;
    p.legL.rotation.x = 0.5;
    p.legR.rotation.x = -0.3;
    p.torso.rotation.x = 0.15;
    if (p.aura) p.aura.visible = true;
  } else if (pose === "jump" || pose === "fall") {
    p.legL.rotation.x = -0.5;
    p.legR.rotation.x = -0.35;
    p.armL.rotation.x = -0.65;
    p.armR.rotation.x = -0.5;
  } else if (pose === "hit") {
    p.armL.rotation.x = 0.55;
    p.armR.rotation.x = 0.55;
    p.torso.rotation.x = 0.28;
    p.head.rotation.x = 0.2;
    p.head.rotation.z = sideSign * -0.15;
  } else if (pose === "block" || pose === "perfectBlock") {
    p.armL.rotation.x = -1.2;
    p.armR.rotation.x = -1.2;
    p.armL.rotation.z = 0.7;
    p.armR.rotation.z = -0.7;
    p.armL.position.z = 0.12;
    p.armR.position.z = 0.12;
  }

  // slight turn of head toward opponent so it feels directed
  if (!["hit", "special"].includes(pose)) {
    p.head.rotation.y += sideSign * 0.12;
  }
}
