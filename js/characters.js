// =====================================================
// PIXEL FIGHTERS 3D — Character data + Three.js builders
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

function hex(c){ return new THREE.Color(c); }

/** Build a low-poly 3D fighter (DBZ-ish proportions) */
function createFighterMesh(char) {
  const root = new THREE.Group();
  root.userData.parts = {};

  const matBody = new THREE.MeshLambertMaterial({ color: hex(char.color) });
  const matAcc  = new THREE.MeshLambertMaterial({ color: hex(char.accent) });
  const matSkin = new THREE.MeshLambertMaterial({ color: hex(char.skin) });
  const matHair = new THREE.MeshLambertMaterial({ color: hex(char.hair) });
  const matBoot = new THREE.MeshLambertMaterial({ color: 0x1a1a2e });
  const matBelt = new THREE.MeshLambertMaterial({ color: 0xfbbf24 });

  // Torso
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.7, 0.32), matBody);
  torso.position.y = 1.15;
  root.add(torso);
  root.userData.parts.torso = torso;

  // Abs shade
  const abs = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.35, 0.33), matAcc);
  abs.position.y = 1.0;
  root.add(abs);

  // Belt
  const belt = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.1, 0.34), matBelt);
  belt.position.y = 0.78;
  root.add(belt);

  // Head
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.42, 0.42), matSkin);
  head.position.y = 1.72;
  root.add(head);
  root.userData.parts.head = head;

  // Spiky hair group
  const hairG = new THREE.Group();
  hairG.position.y = 1.85;
  const spikes = char.gender === 'F'
    ? [[-0.18,0.12,0,0.14,0.35,0.14],[0.18,0.12,0,0.14,0.35,0.14],[0,0.28,0,0.16,0.4,0.16],[-0.1,0.2,0.05,0.12,0.28,0.12],[0.1,0.22,-0.05,0.12,0.3,0.12]]
    : [[0,0.35,0,0.18,0.5,0.18],[-0.16,0.25,0.05,0.14,0.4,0.14],[0.16,0.28,-0.05,0.14,0.42,0.14],[-0.22,0.12,0,0.12,0.28,0.12],[0.22,0.15,0,0.12,0.3,0.12],[0,0.15,0.15,0.14,0.32,0.14]];
  spikes.forEach(([x,y,z,w,h,d])=>{
    const s = new THREE.Mesh(new THREE.BoxGeometry(w,h,d), matHair);
    s.position.set(x,y,z);
    hairG.add(s);
  });
  // hair base
  const hairBase = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.18, 0.44), matHair);
  hairBase.position.y = 0.05;
  hairG.add(hairBase);
  root.add(hairG);
  root.userData.parts.hair = hairG;

  // Eyes
  const matEye = new THREE.MeshLambertMaterial({ color: 0x0f172a });
  const matIris = new THREE.MeshLambertMaterial({ color: hex(char.aura) });
  [-0.1, 0.1].forEach(ex => {
    const eye = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.12, 0.05), matEye);
    eye.position.set(ex, 1.74, 0.2);
    root.add(eye);
    const iris = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.06, 0.04), matIris);
    iris.position.set(ex, 1.74, 0.23);
    root.add(iris);
  });

  // Arms
  const armL = new THREE.Group();
  const armR = new THREE.Group();
  const upperL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.45, 0.16), matBody);
  upperL.position.y = -0.2;
  armL.add(upperL);
  const lowerL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.4, 0.14), matSkin);
  lowerL.position.y = -0.55;
  armL.add(lowerL);
  armL.position.set(-0.4, 1.35, 0);

  const upperR = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.45, 0.16), matBody);
  upperR.position.y = -0.2;
  armR.add(upperR);
  const lowerR = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.4, 0.14), matSkin);
  lowerR.position.y = -0.55;
  armR.add(lowerR);
  armR.position.set(0.4, 1.35, 0);

  root.add(armL); root.add(armR);
  root.userData.parts.armL = armL;
  root.userData.parts.armR = armR;

  // Legs
  const legL = new THREE.Group();
  const legR = new THREE.Group();
  const thighL = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.45, 0.2), matAcc);
  thighL.position.y = -0.2;
  legL.add(thighL);
  const shinL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.4, 0.18), matAcc);
  shinL.position.y = -0.55;
  legL.add(shinL);
  const bootL = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.14, 0.28), matBoot);
  bootL.position.set(0, -0.78, 0.04);
  legL.add(bootL);
  legL.position.set(-0.15, 0.75, 0);

  const thighR = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.45, 0.2), matAcc);
  thighR.position.y = -0.2;
  legR.add(thighR);
  const shinR = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.4, 0.18), matAcc);
  shinR.position.y = -0.55;
  legR.add(shinR);
  const bootR = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.14, 0.28), matBoot);
  bootR.position.set(0, -0.78, 0.04);
  legR.add(bootR);
  legR.position.set(0.15, 0.75, 0);

  root.add(legL); root.add(legR);
  root.userData.parts.legL = legL;
  root.userData.parts.legR = legR;

  // Aura (hidden by default)
  const auraMat = new THREE.MeshBasicMaterial({
    color: hex(char.aura), transparent: true, opacity: 0.25, side: THREE.DoubleSide
  });
  const aura = new THREE.Mesh(new THREE.SphereGeometry(0.85, 12, 12), auraMat);
  aura.position.y = 1.1;
  aura.visible = false;
  root.add(aura);
  root.userData.parts.aura = aura;

  root.userData.char = char;
  return root;
}

/** Animate limbs based on fight state */
function animateFighter(mesh, state, frame, facing) {
  if (!mesh || !mesh.userData.parts) return;
  const p = mesh.userData.parts;
  const t = frame * 0.15;

  // reset
  p.armL.rotation.set(0,0,0);
  p.armR.rotation.set(0,0,0);
  p.legL.rotation.set(0,0,0);
  p.legR.rotation.set(0,0,0);
  p.torso.rotation.set(0,0,0);
  mesh.position.y = 0;
  if (p.aura) p.aura.visible = false;

  const pose = state === 'fireball' || state === 'super' ? 'special'
             : state === 'dp' ? 'uppercut' : state;

  if (pose === 'idle') {
    p.armL.rotation.x = Math.sin(t) * 0.08;
    p.armR.rotation.x = -Math.sin(t) * 0.08;
    mesh.position.y = Math.sin(t) * 0.02;
  } else if (pose === 'walk') {
    p.legL.rotation.x = Math.sin(t * 2.5) * 0.6;
    p.legR.rotation.x = -Math.sin(t * 2.5) * 0.6;
    p.armL.rotation.x = -Math.sin(t * 2.5) * 0.4;
    p.armR.rotation.x = Math.sin(t * 2.5) * 0.4;
  } else if (pose === 'punch' || pose === 'lowPunch') {
    p.armR.rotation.x = -1.6;
    p.armR.rotation.z = -0.3;
    p.armL.rotation.x = 0.3;
  } else if (pose === 'heavyPunch') {
    p.armR.rotation.x = -1.8;
    p.armR.rotation.z = -0.5;
    p.armL.rotation.x = -0.8;
    p.torso.rotation.y = 0.3;
    if (p.aura) p.aura.visible = true;
  } else if (pose === 'kick' || pose === 'heavyKick') {
    p.legR.rotation.x = -1.7;
    p.legR.rotation.z = -0.2;
    p.armL.rotation.x = -0.5;
    p.armR.rotation.x = 0.4;
    if (pose === 'heavyKick' && p.aura) p.aura.visible = true;
  } else if (pose === 'sweep' || pose === 'slide') {
    p.legR.rotation.x = -1.2;
    p.legR.rotation.z = 0.8;
    mesh.position.y = -0.25;
  } else if (pose === 'uppercut') {
    p.armR.rotation.x = -2.4;
    p.armR.rotation.z = -0.4;
    p.torso.rotation.x = -0.2;
    if (p.aura) p.aura.visible = true;
  } else if (pose === 'spinKick') {
    p.legR.rotation.x = -1.5;
    p.legR.rotation.y = 1.2;
    p.armL.rotation.z = 0.8;
    p.armR.rotation.z = -0.8;
  } else if (pose === 'diveKick') {
    p.legL.rotation.x = -0.8;
    p.legR.rotation.x = -1.0;
    p.torso.rotation.x = 0.5;
    p.armL.rotation.x = 0.6;
    p.armR.rotation.x = 0.6;
  } else if (pose === 'special') {
    p.armL.rotation.x = -1.2;
    p.armR.rotation.x = -1.2;
    p.armL.rotation.z = 0.5;
    p.armR.rotation.z = -0.5;
    if (p.aura) { p.aura.visible = true; p.aura.scale.setScalar(1.1 + Math.sin(t*4)*0.1); }
  } else if (pose === 'crouch') {
    mesh.position.y = -0.35;
    p.legL.rotation.x = -0.8;
    p.legR.rotation.x = -0.8;
    p.armL.rotation.x = 0.4;
    p.armR.rotation.x = 0.4;
  } else if (pose === 'dash') {
    p.armL.rotation.x = 0.8;
    p.armR.rotation.x = 0.8;
    p.legL.rotation.x = 0.5;
    p.legR.rotation.x = -0.3;
    if (p.aura) p.aura.visible = true;
  } else if (pose === 'jump' || pose === 'fall') {
    p.legL.rotation.x = -0.5;
    p.legR.rotation.x = -0.3;
    p.armL.rotation.x = -0.6;
    p.armR.rotation.x = -0.4;
  } else if (pose === 'hit') {
    p.armL.rotation.x = 0.5;
    p.armR.rotation.x = 0.5;
    p.torso.rotation.x = 0.25;
    p.head.rotation.x = 0.2;
  } else if (pose === 'block' || pose === 'perfectBlock') {
    p.armL.rotation.x = -1.0;
    p.armR.rotation.x = -1.0;
    p.armL.rotation.z = 0.6;
    p.armR.rotation.z = -0.6;
  }

  // facing: mesh scale x
  mesh.scale.x = facing >= 0 ? 1 : -1;
}
