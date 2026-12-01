// =====================================================
// PIXEL FIGHTERS — Hyper DBZ / Anime Fighter Pixel Style
// =====================================================

const CHARACTERS = [
  { id:0, name:"Blade",  gender:"M", color:"#3b82f6", accent:"#1d4ed8", skin:"#f5c19a", hair:"#1e3a5f", strength:8, speed:7, defense:6, style:"sword", aura:"#60a5fa" },
  { id:1, name:"Raven",  gender:"F", color:"#a855f7", accent:"#7e22ce", skin:"#e8b89d", hair:"#2e1065", strength:7, speed:9, defense:5, style:"assassin", aura:"#c084fc" },
  { id:2, name:"Titan",  gender:"M", color:"#ef4444", accent:"#b91c1c", skin:"#d4a574", hair:"#450a0a", strength:10,speed:4, defense:9, style:"heavy", aura:"#f87171" },
  { id:3, name:"Luna",   gender:"F", color:"#eab308", accent:"#a16207", skin:"#fde68a", hair:"#fef9c3", strength:6, speed:8, defense:7, style:"mage", aura:"#fde047" },
  { id:4, name:"Shadow", gender:"M", color:"#475569", accent:"#1e293b", skin:"#c4a574", hair:"#0f172a", strength:7, speed:8, defense:6, style:"ninja", aura:"#94a3b8" },
  { id:5, name:"Nova",   gender:"F", color:"#ec4899", accent:"#be185d", skin:"#f5c19a", hair:"#831843", strength:8, speed:7, defense:6, style:"brawler", aura:"#f9a8d4" },
  { id:6, name:"Iron",   gender:"M", color:"#94a3b8", accent:"#64748b", skin:"#d4a574", hair:"#334155", strength:9, speed:5, defense:8, style:"armor", aura:"#cbd5e1" },
  { id:7, name:"Vixen",  gender:"F", color:"#f97316", accent:"#c2410c", skin:"#e8b89d", hair:"#7c2d12", strength:7, speed:8, defense:6, style:"hunter", aura:"#fdba74" },
  { id:8, name:"Rex",    gender:"M", color:"#22c55e", accent:"#15803d", skin:"#f5c19a", hair:"#14532d", strength:8, speed:6, defense:7, style:"soldier", aura:"#86efac" },
  { id:9, name:"Aurora", gender:"F", color:"#06b6d4", accent:"#0e7490", skin:"#fde68a", hair:"#ecfeff", strength:6, speed:9, defense:5, style:"cosmic", aura:"#67e8f9" }
];

/**
 * Anime / Hyper-DBZ style pixel fighter
 * - Spiky hair, larger head, muscular torso
 * - Ki aura, glowing eyes on power states
 * - Dynamic attack silhouettes
 */
function drawCharacter(ctx, char, x, y, facing = 1, state = "idle", frame = 0, scale = 1) {
  // map specials
  let pose = state;
  if (state === "fireball") pose = "special";
  if (state === "dp") pose = "uppercut";
  if (state === "super") pose = "special";

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing * scale, scale);

  const body = char.color;
  const acc = char.accent;
  const skin = char.skin;
  const hair = char.hair;
  const aura = char.aura || body;
  const t = frame * 0.18;

  const isCrouch = ["crouch","lowPunch","sweep","lowHeavy","slide"].includes(pose);
  const isAttack = ["punch","heavyPunch","kick","heavyKick","lowPunch","sweep","lowHeavy","uppercut","spinKick","diveKick","special","slide"].includes(pose);
  const isHit = pose === "hit";
  const isBlock = pose === "block" || pose === "perfectBlock";
  const isDash = pose === "dash";
  const isJump = pose === "jump" || pose === "fall";
  const isPower = pose === "special" || pose === "uppercut" || pose === "super";

  // ===== KI AURA (DBZ style) =====
  if (isPower || isDash || pose === "heavyPunch" || pose === "heavyKick") {
    ctx.globalAlpha = 0.25 + Math.sin(t * 3) * 0.1;
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.ellipse(0, 20, 34 + Math.sin(t * 4) * 4, 48, 0, 0, Math.PI * 2);
    ctx.fill();
    // outer sparks
    for (let i = 0; i < 5; i++) {
      const a = t * 2 + i * 1.2;
      ctx.globalAlpha = 0.35;
      ctx.fillRect(Math.cos(a) * 28 - 2, 15 + Math.sin(a * 1.3) * 30, 3, 8);
    }
    ctx.globalAlpha = 1;
  }

  // shadow
  ctx.fillStyle = "rgba(0,0,0,0.4)";
  ctx.beginPath();
  ctx.ellipse(0, 68, isCrouch ? 28 : isJump ? 14 : 24, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  let bob = 0;
  if (pose === "idle") bob = Math.sin(t) * 1.5;
  if (pose === "walk") bob = Math.sin(t * 2.4) * 3;

  const cy = isCrouch ? 14 : 0;

  // ========== LEGS (muscular anime) ==========
  if (pose === "uppercut") {
    ctx.fillStyle = acc;
    ctx.fillRect(-18, 32 + bob, 15, 34);
    ctx.fillRect(3, 34 + bob, 15, 32);
    // boots
    ctx.fillStyle = "#1a1a2e";
    ctx.fillRect(-19, 60 + bob, 16, 8);
    ctx.fillRect(3, 60 + bob, 16, 8);
  } else if (pose === "spinKick") {
    ctx.fillStyle = acc;
    ctx.fillRect(-14, 36 + bob, 13, 30);
    ctx.save();
    ctx.translate(6, 22);
    ctx.rotate(-1.0);
    ctx.fillRect(0, -4, 54, 14);
    ctx.fillStyle = "#1a1a2e";
    ctx.fillRect(46, -8, 16, 20);
    ctx.restore();
  } else if (pose === "diveKick") {
    ctx.fillStyle = acc;
    ctx.fillRect(-12, 30 + bob, 12, 22);
    ctx.fillRect(2, 32 + bob, 12, 20);
    ctx.fillStyle = "#1a1a2e";
    ctx.fillRect(-13, 50 + bob, 14, 6);
  } else if (pose === "slide") {
    ctx.fillStyle = acc;
    ctx.fillRect(-22, 50 + bob, 52, 14);
    ctx.fillStyle = "#1a1a2e";
    ctx.fillRect(28, 48 + bob, 16, 16);
  } else if (pose === "special") {
    // power stance
    ctx.fillStyle = acc;
    ctx.fillRect(-20, 32 + bob, 16, 34);
    ctx.fillRect(4, 32 + bob, 16, 34);
    ctx.fillStyle = "#1a1a2e";
    ctx.fillRect(-21, 60 + bob, 17, 8);
    ctx.fillRect(4, 60 + bob, 17, 8);
  } else if (isCrouch) {
    ctx.fillStyle = acc;
    ctx.fillRect(-18, 42 + bob, 16, 24);
    ctx.fillRect(2, 42 + bob, 16, 24);
    ctx.fillStyle = body;
    ctx.fillRect(-19, 40 + bob, 17, 8);
    ctx.fillRect(2, 40 + bob, 17, 8);
    ctx.fillStyle = "#1a1a2e";
    ctx.fillRect(-19, 60 + bob, 17, 8);
    ctx.fillRect(2, 60 + bob, 17, 8);
  } else if (pose === "walk") {
    const lp = Math.sin(t * 2.6);
    ctx.fillStyle = acc;
    ctx.fillRect(-17, 34 + lp * 12 + bob, 15, 32 - Math.abs(lp) * 4);
    ctx.fillRect(2, 34 - lp * 12 + bob, 15, 32 - Math.abs(lp) * 4);
    ctx.fillStyle = "#1a1a2e";
    ctx.fillRect(-18, 62 + lp * 5 + bob, 16, 7);
    ctx.fillRect(2, 62 - lp * 5 + bob, 16, 7);
  } else if (pose === "kick" || pose === "heavyKick") {
    ctx.fillStyle = acc;
    ctx.fillRect(-18, 34 + bob, 15, 32);
    const kr = pose === "heavyKick" ? 58 : 46;
    ctx.fillRect(4, 26 + bob, kr, 15);
    ctx.fillStyle = "#1a1a2e";
    ctx.fillRect(4 + kr - 14, 22 + bob, 18, 22);
    // energy on heavy
    if (pose === "heavyKick") {
      ctx.globalAlpha = 0.5;
      ctx.fillStyle = aura;
      ctx.fillRect(4 + kr - 8, 24 + bob, 10, 16);
      ctx.globalAlpha = 1;
    }
  } else if (pose === "sweep") {
    ctx.fillStyle = acc;
    ctx.fillRect(-18, 46 + bob, 15, 20);
    ctx.fillRect(-4, 54 + bob, 52, 13);
    ctx.fillStyle = "#1a1a2e";
    ctx.fillRect(42, 50 + bob, 16, 18);
  } else if (isJump) {
    ctx.fillStyle = acc;
    ctx.fillRect(-16, 30 + bob, 14, 22);
    ctx.fillRect(2, 32 + bob, 14, 20);
    ctx.fillStyle = "#1a1a2e";
    ctx.fillRect(-17, 50 + bob, 15, 6);
    ctx.fillRect(2, 50 + bob, 15, 6);
  } else if (isDash) {
    ctx.fillStyle = acc;
    ctx.fillRect(-20, 36 + bob, 16, 28);
    ctx.fillRect(4, 32 + bob, 16, 32);
    ctx.fillStyle = "#1a1a2e";
    ctx.fillRect(-21, 60 + bob, 17, 7);
    ctx.fillRect(4, 60 + bob, 17, 7);
  } else {
    ctx.fillStyle = acc;
    ctx.fillRect(-17, 34 + bob, 15, 32);
    ctx.fillRect(2, 34 + bob, 15, 32);
    ctx.fillStyle = "#1a1a2e";
    ctx.fillRect(-18, 62 + bob, 16, 7);
    ctx.fillRect(2, 62 + bob, 16, 7);
    ctx.fillStyle = "#0a0a12";
    ctx.fillRect(-18, 67 + bob, 16, 2);
    ctx.fillRect(2, 67 + bob, 16, 2);
  }

  // ========== TORSO (broader anime chest) ==========
  const bodyH = isCrouch ? 26 : 36;
  const bodyY = cy + bob;
  let lean = 0;
  if (pose === "uppercut") lean = -8;
  if (pose === "diveKick") lean = 10;
  if (pose === "heavyPunch") lean = 5;

  // muscle shade
  ctx.fillStyle = acc;
  ctx.fillRect(-19 + lean, bodyY, 38, bodyH);
  ctx.fillStyle = body;
  ctx.fillRect(-17 + lean, bodyY + 2, 34, bodyH - 3);

  // abs / muscle lines (anime)
  ctx.fillStyle = acc;
  ctx.globalAlpha = 0.35;
  ctx.fillRect(-6 + lean, bodyY + 14, 12, 2);
  ctx.fillRect(-6 + lean, bodyY + 20, 12, 2);
  ctx.fillRect(-1 + lean, bodyY + 12, 2, 14);
  ctx.globalAlpha = 1;

  // gi / uniform collar
  ctx.fillStyle = "#f8fafc";
  ctx.fillRect(-10 + lean, bodyY + 2, 20, 5);
  ctx.fillStyle = body;
  ctx.fillRect(-4 + lean, bodyY + 2, 8, 5);

  // belt (DB style)
  ctx.fillStyle = "#1e293b";
  ctx.fillRect(-17 + lean, bodyY + 24, 34, 5);
  ctx.fillStyle = "#fbbf24";
  ctx.fillRect(-5 + lean, bodyY + 24, 10, 5);

  // shoulders
  ctx.fillStyle = acc;
  ctx.fillRect(-21 + lean, bodyY, 10, 12);
  ctx.fillRect(11 + lean, bodyY, 10, 12);

  // ========== HEAD (larger anime proportion) ==========
  const headY = (isCrouch ? -8 : -22) + bob;

  // neck
  ctx.fillStyle = skin;
  ctx.fillRect(-7 + lean, headY + 18, 14, 8);

  // head
  ctx.fillRect(-15 + lean, headY, 30, 22);

  // ========== SPIKY HAIR (DBZ signature) ==========
  ctx.fillStyle = hair;
  if (char.gender === "M") {
    // classic spiky upward spikes
    ctx.fillRect(-16 + lean, headY - 6, 32, 12);
    // spikes
    const spikes = [
      [-14, -18, 8, 16], [-6, -24, 7, 20], [2, -26, 8, 22],
      [10, -20, 7, 16], [-18, -10, 6, 10], [14, -12, 6, 12]
    ];
    spikes.forEach(([sx, sy, sw, sh]) => {
      ctx.fillRect(sx + lean, headY + sy, sw, sh);
    });
    // front spikes
    ctx.fillRect(-10 + lean, headY - 4, 6, 8);
    ctx.fillRect(2 + lean, headY - 6, 6, 10);
  } else {
    // anime female — long + volume + side spikes
    ctx.fillRect(-17 + lean, headY - 10, 34, 14);
    ctx.fillRect(-19 + lean, headY + 2, 8, 28);
    ctx.fillRect(11 + lean, headY + 2, 8, 28);
    // top spikes
    ctx.fillRect(-8 + lean, headY - 18, 7, 12);
    ctx.fillRect(2 + lean, headY - 20, 6, 14);
    ctx.fillRect(-14 + lean, headY - 14, 6, 10);
    ctx.fillRect(10 + lean, headY - 12, 5, 8);
    // bangs
    ctx.fillRect(-12 + lean, headY - 2, 24, 8);
    // highlight
    ctx.fillStyle = "rgba(255,255,255,0.2)";
    ctx.fillRect(-8 + lean, headY - 12, 6, 5);
  }

  // ========== FACE (anime eyes) ==========
  if (isHit) {
    ctx.fillStyle = "#111";
    ctx.fillRect(-10 + lean, headY + 10, 8, 2);
    ctx.fillRect(3 + lean, headY + 10, 8, 2);
    ctx.fillRect(-4 + lean, headY + 15, 8, 4);
  } else {
    // large anime eyes
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(-11 + lean, headY + 7, 9, 9);
    ctx.fillRect(3 + lean, headY + 7, 9, 9);
    // iris colored
    ctx.fillStyle = isPower ? aura : body;
    ctx.fillRect(-9 + lean, headY + 9, 5, 5);
    ctx.fillRect(5 + lean, headY + 9, 5, 5);
    // shine
    ctx.fillStyle = "#fff";
    ctx.fillRect(-8 + lean, headY + 8, 3, 3);
    ctx.fillRect(6 + lean, headY + 8, 3, 3);
    // determined brows when attacking
    ctx.fillStyle = hair;
    if (isAttack || isPower) {
      ctx.fillRect(-12 + lean, headY + 4, 9, 2);
      ctx.fillRect(4 + lean, headY + 4, 9, 2);
    }
  }

  // ========== ARMS / ATTACKS ==========
  ctx.fillStyle = body;

  if (pose === "punch" || pose === "lowPunch") {
    const reach = 48;
    const armY = isCrouch ? 18 : 6;
    ctx.fillRect(12 + lean, armY + bob, reach, 14);
    ctx.fillStyle = skin;
    ctx.fillRect(12 + reach - 12 + lean, armY - 3 + bob, 16, 18);
    // ki fist
    ctx.globalAlpha = 0.45;
    ctx.fillStyle = aura;
    ctx.fillRect(12 + reach - 8 + lean, armY + bob, 10, 12);
    ctx.globalAlpha = 1;
    ctx.fillStyle = body;
    ctx.fillRect(-28 + lean, 6 + bob, 13, 26);
  } else if (pose === "heavyPunch") {
    const reach = 60;
    ctx.fillRect(8 + lean, 2 + bob, reach, 16);
    ctx.fillStyle = skin;
    ctx.fillRect(8 + reach - 14 + lean, -2 + bob, 20, 22);
    ctx.globalAlpha = 0.55;
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(8 + reach - 4 + lean, 8 + bob, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  } else if (pose === "uppercut") {
    ctx.save();
    ctx.translate(6, 18);
    ctx.rotate(-1.15);
    ctx.fillStyle = body;
    ctx.fillRect(0, 0, 15, 52);
    ctx.fillStyle = skin;
    ctx.fillRect(0, 44, 18, 16);
    ctx.globalAlpha = 0.5;
    ctx.fillStyle = aura;
    ctx.fillRect(2, 40, 14, 20);
    ctx.globalAlpha = 1;
    ctx.restore();
  } else if (pose === "kick" || pose === "heavyKick" || pose === "sweep" || pose === "spinKick") {
    ctx.fillRect(-28 + lean, 4 + bob, 13, 28);
    ctx.fillRect(14 + lean, 2 + bob, 13, 24);
  } else if (pose === "diveKick") {
    ctx.fillRect(-30 + lean, 6 + bob, 13, 20);
    ctx.fillRect(15 + lean, 8 + bob, 13, 18);
  } else if (pose === "special") {
    // hadoken charge pose — both hands forward
    ctx.fillRect(-30 + lean, 2 + bob, 14, 28);
    ctx.fillRect(10 + lean, 4 + bob, 40, 14);
    ctx.fillStyle = skin;
    ctx.fillRect(42 + lean, 2 + bob, 14, 18);
    // energy ball in hands
    ctx.globalAlpha = 0.7 + Math.sin(t * 6) * 0.25;
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(28 + lean, 10 + bob, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.arc(28 + lean, 10 + bob, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    // full body aura ring
    ctx.strokeStyle = aura;
    ctx.lineWidth = 3;
    ctx.globalAlpha = 0.4 + Math.sin(t * 4) * 0.2;
    ctx.strokeRect(-38, headY - 12, 76, 88);
    ctx.globalAlpha = 1;
  } else if (pose === "slide") {
    ctx.fillRect(-12 + lean, 22 + bob, 13, 22);
    ctx.fillRect(8 + lean, 24 + bob, 13, 20);
  } else if (isBlock) {
    ctx.fillRect(-14 + lean, 2 + bob, 14, 30);
    ctx.fillRect(0 + lean, 6 + bob, 14, 28);
    if (pose === "perfectBlock") {
      ctx.strokeStyle = "#00ffc8";
      ctx.lineWidth = 3;
      ctx.globalAlpha = 0.9;
      ctx.strokeRect(-28, headY - 10, 56, 82);
      ctx.globalAlpha = 0.2;
      ctx.fillStyle = "#00ffc8";
      ctx.fillRect(-28, headY - 10, 56, 82);
      ctx.globalAlpha = 1;
    }
  } else if (isCrouch) {
    ctx.fillRect(-30 + lean, 18 + bob, 14, 18);
    ctx.fillRect(16 + lean, 18 + bob, 14, 18);
  } else if (isDash) {
    ctx.fillRect(-32 + lean, 8 + bob, 14, 24);
    ctx.fillRect(16 + lean, 10 + bob, 14, 22);
    // speed lines
    for (let i = 1; i <= 5; i++) {
      ctx.globalAlpha = 0.2 / i;
      ctx.fillStyle = aura;
      ctx.fillRect(-20 - i * 14, 8, 12, 48);
    }
    ctx.globalAlpha = 1;
  } else if (isJump) {
    ctx.fillRect(-26 + lean, 0 + bob, 13, 22);
    ctx.fillRect(13 + lean, 2 + bob, 13, 20);
  } else {
    const swing = pose === "walk" ? Math.sin(t * 2.6) * 9 : Math.sin(t) * 2;
    ctx.fillStyle = body;
    ctx.fillRect(-29 + lean, 4 + swing + bob, 13, 28);
    ctx.fillRect(16 + lean, 4 - swing + bob, 13, 28);
    ctx.fillStyle = skin;
    ctx.fillRect(-30 + lean, 28 + swing + bob, 14, 8);
    ctx.fillRect(16 + lean, 28 - swing + bob, 14, 8);
  }

  ctx.restore();
}
