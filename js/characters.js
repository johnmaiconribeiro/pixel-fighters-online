// =====================================================
// PIXEL FIGHTERS - Detailed Characters + Attack Animations
// =====================================================

const CHARACTERS = [
  { id:0, name:"Blade",  gender:"M", color:"#3b82f6", accent:"#1e40af", skin:"#e8b89d", hair:"#1e293b", strength:8, speed:7, defense:6, style:"sword" },
  { id:1, name:"Raven",  gender:"F", color:"#a855f7", accent:"#6b21a8", skin:"#d4a574", hair:"#0f0f1a", strength:7, speed:9, defense:5, style:"assassin" },
  { id:2, name:"Titan",  gender:"M", color:"#ef4444", accent:"#991b1b", skin:"#c68642", hair:"#1c1917", strength:10,speed:4, defense:9, style:"heavy" },
  { id:3, name:"Luna",   gender:"F", color:"#eab308", accent:"#a16207", skin:"#f5d0a9", hair:"#fef3c7", strength:6, speed:8, defense:7, style:"mage" },
  { id:4, name:"Shadow", gender:"M", color:"#334155", accent:"#0f172a", skin:"#a67c52", hair:"#020617", strength:7, speed:8, defense:6, style:"ninja" },
  { id:5, name:"Nova",   gender:"F", color:"#ec4899", accent:"#9d174d", skin:"#e8b89d", hair:"#831843", strength:8, speed:7, defense:6, style:"brawler" },
  { id:6, name:"Iron",   gender:"M", color:"#94a3b8", accent:"#475569", skin:"#c68642", hair:"#1e293b", strength:9, speed:5, defense:8, style:"armor" },
  { id:7, name:"Vixen",  gender:"F", color:"#f97316", accent:"#c2410c", skin:"#d4a574", hair:"#7c2d12", strength:7, speed:8, defense:6, style:"hunter" },
  { id:8, name:"Rex",    gender:"M", color:"#22c55e", accent:"#15803d", skin:"#e8b89d", hair:"#14532d", strength:8, speed:6, defense:7, style:"soldier" },
  { id:9, name:"Aurora", gender:"F", color:"#06b6d4", accent:"#0e7490", skin:"#f5d0a9", hair:"#ecfeff", strength:6, speed:9, defense:5, style:"cosmic" }
];

function drawCharacter(ctx, char, x, y, facing = 1, state = "idle", frame = 0, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing * scale, scale);

  const body = char.color;
  const acc  = char.accent;
  const skin = char.skin;
  const hair = char.hair || acc;
  const style = char.style || "brawler";

  const t = frame * 0.15;
  const isCrouch = ["crouch","lowPunch","sweep","lowHeavy","slide"].includes(state);
  const isAttack = ["punch","heavyPunch","kick","heavyKick","lowPunch","sweep","lowHeavy","uppercut","spinKick","diveKick","special","slide"].includes(state);
  const isHit   = state === "hit";
  const isBlock = state === "block" || state === "perfectBlock";
  const isDash  = state === "dash";
  const isJump  = state === "jump" || state === "fall";

  // Sombra
  ctx.fillStyle = "rgba(0,0,0,0.45)";
  ctx.beginPath();
  const shadowW = isCrouch ? 30 : (isJump ? 14 : 26);
  ctx.ellipse(0, 65, shadowW, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  let bob = 0;
  if (state === "idle") bob = Math.sin(t) * 1.4;
  if (state === "walk") bob = Math.sin(t * 2.3) * 2.8;

  const crouchY = isCrouch ? 13 : 0;

  // ========== PERNAS ==========
  ctx.fillStyle = acc;

  if (state === "uppercut") {
    // pernas firmes, corpo inclinando
    ctx.fillRect(-18, 30 + bob, 14, 34);
    ctx.fillRect(2, 32 + bob, 14, 32);
  } else if (state === "spinKick") {
    // perna de apoio + perna girando alta
    ctx.fillRect(-12, 34 + bob, 12, 30);
    ctx.save();
    ctx.translate(4, 20);
    ctx.rotate(-0.9);
    ctx.fillRect(0, 0, 50, 13);
    ctx.fillStyle = "#1a1a2e";
    ctx.fillRect(42, -4, 16, 20);
    ctx.restore();
  } else if (state === "diveKick") {
    // corpo inclinado no ar, pernas juntas
    ctx.fillRect(-10, 28 + bob, 12, 24);
    ctx.fillRect(2, 30 + bob, 12, 22);
  } else if (state === "slide") {
    ctx.fillRect(-20, 48 + bob, 50, 14);
    ctx.fillStyle = "#1a1a2e";
    ctx.fillRect(28, 46 + bob, 16, 16);
  } else if (state === "special") {
    // pose de especial (varia por estilo visual depois)
    ctx.fillRect(-16, 30 + bob, 13, 34);
    ctx.fillRect(3, 28 + bob, 13, 36);
  } else if (isCrouch) {
    ctx.fillRect(-17, 40 + bob, 15, 23);
    ctx.fillRect(2, 40 + bob, 15, 23);
    ctx.fillStyle = body;
    ctx.fillRect(-18, 37 + bob, 17, 9);
    ctx.fillRect(1, 37 + bob, 17, 9);
    ctx.fillStyle = "#1a1a2e";
    ctx.fillRect(-18, 58 + bob, 16, 7);
    ctx.fillRect(2, 58 + bob, 16, 7);
  } else if (state === "walk") {
    const legPhase = Math.sin(t * 2.5);
    ctx.fillStyle = acc;
    ctx.fillRect(-16, 33 + legPhase*11 + bob, 14, 31 - Math.abs(legPhase)*4);
    ctx.fillRect(2, 33 - legPhase*11 + bob, 14, 31 - Math.abs(legPhase)*4);
    ctx.fillStyle = "#1a1a2e";
    ctx.fillRect(-17, 60 + legPhase*5 + bob, 15, 6);
    ctx.fillRect(2, 60 - legPhase*5 + bob, 15, 6);
  } else if (state === "kick" || state === "heavyKick") {
    ctx.fillStyle = acc;
    ctx.fillRect(-17, 33 + bob, 14, 31);
    const kickReach = state === "heavyKick" ? 56 : 44;
    ctx.fillRect(5, 27 + bob, kickReach, 14);
    ctx.fillStyle = "#1a1a2e";
    ctx.fillRect(5 + kickReach - 13, 24 + bob, 17, 20);
    ctx.fillStyle = body;
    ctx.fillRect(5 + kickReach - 10, 28 + bob, 8, 6);
  } else if (state === "sweep") {
    ctx.fillStyle = acc;
    ctx.fillRect(-17, 44 + bob, 14, 19);
    ctx.fillRect(-2, 52 + bob, 50, 13);
    ctx.fillStyle = "#1a1a2e";
    ctx.fillRect(42, 49 + bob, 16, 18);
  } else if (isJump) {
    ctx.fillStyle = acc;
    ctx.fillRect(-15, 30 + bob, 13, 20);
    ctx.fillRect(2, 32 + bob, 13, 18);
    ctx.fillStyle = "#1a1a2e";
    ctx.fillRect(-16, 48 + bob, 14, 6);
    ctx.fillRect(2, 48 + bob, 14, 6);
  } else if (isDash) {
    ctx.fillStyle = acc;
    ctx.fillRect(-19, 35 + bob, 15, 27);
    ctx.fillRect(4, 31 + bob, 15, 31);
    ctx.fillStyle = "#1a1a2e";
    ctx.fillRect(-20, 58 + bob, 16, 6);
    ctx.fillRect(4, 58 + bob, 16, 6);
  } else {
    ctx.fillStyle = acc;
    ctx.fillRect(-16, 33 + bob, 14, 31);
    ctx.fillRect(2, 33 + bob, 14, 31);
    ctx.fillStyle = "#1a1a2e";
    ctx.fillRect(-17, 60 + bob, 15, 6);
    ctx.fillRect(2, 60 + bob, 15, 6);
    ctx.fillStyle = "#0a0a12";
    ctx.fillRect(-17, 64 + bob, 15, 2);
    ctx.fillRect(2, 64 + bob, 15, 2);
  }

  // ========== TORSO ==========
  const bodyH = isCrouch ? 25 : 35;
  const bodyY = crouchY + bob;
  // inclinação em alguns ataques
  let lean = 0;
  if (state === "uppercut") lean = -6;
  if (state === "diveKick") lean = 8;
  if (state === "heavyPunch") lean = 4;

  ctx.fillStyle = acc;
  ctx.fillRect(-18 + lean, bodyY, 36, bodyH);
  ctx.fillStyle = body;
  ctx.fillRect(-16 + lean, bodyY + 2, 32, bodyH - 3);

  // estilo de roupa
  if (style === "sword" || style === "soldier") {
    ctx.fillStyle = "#1a1a2e"; ctx.fillRect(-16+lean, bodyY+22, 32, 5);
    ctx.fillStyle = "#fbbf24"; ctx.fillRect(-4+lean, bodyY+22, 8, 5);
    ctx.fillStyle = acc; ctx.fillRect(-16+lean, bodyY+6, 32, 4);
  }
  if (style === "armor" || style === "heavy") {
    ctx.fillStyle = "#cbd5e1"; ctx.fillRect(-14+lean, bodyY+5, 28, 8); ctx.fillRect(-12+lean, bodyY+15, 24, 6);
    ctx.fillStyle = "#64748b"; ctx.fillRect(-10+lean, bodyY+7, 3, 3); ctx.fillRect(7+lean, bodyY+7, 3, 3);
  }
  if (style === "assassin" || style === "ninja") {
    ctx.fillStyle = "#0f0f1a"; ctx.fillRect(-18+lean, bodyY, 8, bodyH); ctx.fillRect(10+lean, bodyY, 8, bodyH);
    ctx.fillStyle = body; ctx.fillRect(-4+lean, bodyY+10, 8, 8);
  }
  if (style === "mage" || style === "cosmic") {
    ctx.fillStyle = "#fef08a"; ctx.globalAlpha = 0.7 + Math.sin(t*2)*0.3;
    ctx.fillRect(-5+lean, bodyY+10, 10, 10); ctx.globalAlpha = 1;
    ctx.fillStyle = acc; ctx.fillRect(-16+lean, bodyY+2, 32, 3);
  }
  if (style === "hunter" || style === "brawler") {
    ctx.fillStyle = "#292524"; ctx.fillRect(-16+lean, bodyY+20, 32, 6);
    ctx.fillStyle = "#a8a29e"; ctx.fillRect(-3+lean, bodyY+21, 6, 4);
  }
  ctx.fillStyle = acc;
  ctx.fillRect(-18+lean, bodyY, 8, 10);
  ctx.fillRect(10+lean, bodyY, 8, 10);

  // ========== CABEÇA ==========
  const headY = (isCrouch ? -5 : -17) + bob;
  ctx.fillStyle = skin;
  ctx.fillRect(-6+lean, headY+16, 12, 7);
  ctx.fillRect(-14+lean, headY, 28, 21);
  ctx.fillRect(-16+lean, headY+6, 3, 7);
  ctx.fillRect(13+lean, headY+6, 3, 7);

  // cabelo
  ctx.fillStyle = hair;
  if (char.gender === "F") {
    ctx.fillRect(-16+lean, headY-10, 32, 14);
    ctx.fillRect(-18+lean, headY+2, 7, 26);
    ctx.fillRect(11+lean, headY+2, 7, 26);
    ctx.fillRect(-19+lean, headY+8, 4, 14);
    ctx.fillRect(15+lean, headY+8, 4, 14);
    ctx.fillRect(-13+lean, headY-2, 26, 7);
    ctx.fillStyle = "rgba(255,255,255,0.15)"; ctx.fillRect(-10+lean, headY-8, 8, 4);
  } else {
    ctx.fillRect(-14+lean, headY-10, 28, 13);
    ctx.fillRect(-16+lean, headY-5, 5, 10);
    ctx.fillRect(11+lean, headY-5, 5, 10);
    if (style === "sword" || style === "soldier") { ctx.fillStyle = hair; ctx.fillRect(-6+lean, headY-14, 12, 6); }
  }

  if (style === "ninja" || style === "assassin") {
    ctx.fillStyle = "#0f0f1a"; ctx.fillRect(-14+lean, headY+4, 28, 8);
    ctx.fillStyle = skin; ctx.fillRect(-9+lean, headY+6, 7, 4); ctx.fillRect(3+lean, headY+6, 7, 4);
  }
  if (style === "armor" || style === "heavy") {
    ctx.fillStyle = "#94a3b8"; ctx.fillRect(-15+lean, headY-8, 30, 10); ctx.fillRect(-16+lean, headY, 4, 12); ctx.fillRect(12+lean, headY, 4, 12);
  }
  if (style === "mage" || style === "cosmic") {
    ctx.fillStyle = "#fbbf24"; ctx.fillRect(-12+lean, headY-4, 24, 4);
    ctx.fillStyle = "#fef08a"; ctx.fillRect(-3+lean, headY-8, 6, 6);
  }

  // rosto
  if (!(style === "ninja" || style === "assassin")) {
    if (isHit) {
      ctx.fillStyle = "#111"; ctx.fillRect(-9+lean, headY+8, 7, 2); ctx.fillRect(3+lean, headY+8, 7, 2);
      ctx.fillRect(-4+lean, headY+14, 8, 4);
      ctx.fillStyle = "rgba(255,100,100,0.35)"; ctx.fillRect(-12+lean, headY+12, 6, 4); ctx.fillRect(7+lean, headY+12, 6, 4);
    } else {
      ctx.fillStyle = "#111"; ctx.fillRect(-9+lean, headY+7, 6, 6); ctx.fillRect(4+lean, headY+7, 6, 6);
      ctx.fillStyle = "#fff"; ctx.fillRect(-8+lean, headY+8, 2, 2); ctx.fillRect(5+lean, headY+8, 2, 2);
      ctx.fillStyle = hair;
      if (isAttack) { ctx.fillRect(-10+lean, headY+4, 7, 2); ctx.fillRect(4+lean, headY+4, 7, 2); }
      else { ctx.fillRect(-9+lean, headY+5, 6, 2); ctx.fillRect(4+lean, headY+5, 6, 2); }
    }
  } else {
    ctx.fillStyle = "#ef4444"; ctx.fillRect(-8+lean, headY+7, 5, 3); ctx.fillRect(4+lean, headY+7, 5, 3);
  }

  // ========== BRAÇOS / ATAQUES ==========
  ctx.fillStyle = body;

  if (state === "punch" || state === "lowPunch") {
    const reach = 46;
    const armY = isCrouch ? 17 : 7;
    ctx.fillRect(12+lean, armY + bob, reach, 13);
    ctx.fillStyle = acc; ctx.fillRect(12+reach-13+lean, armY-4+bob, 17, 20);
    ctx.fillStyle = skin; ctx.fillRect(12+reach-9+lean, armY+2+bob, 8, 6);
    ctx.fillStyle = body; ctx.fillRect(-26+lean, 7+bob, 12, 25);
    ctx.fillStyle = acc; ctx.fillRect(-28+lean, 26+bob, 14, 8);
  } else if (state === "heavyPunch") {
    // soco carregado com ambos os braços / ombro
    const reach = 58;
    ctx.fillRect(10+lean, 4+bob, reach, 15);
    ctx.fillStyle = acc; ctx.fillRect(10+reach-14+lean, 0+bob, 20, 22);
    ctx.fillStyle = skin; ctx.fillRect(10+reach-10+lean, 6+bob, 10, 8);
    // outro braço apoiando
    ctx.fillStyle = body; ctx.fillRect(-8+lean, 10+bob, 20, 14);
  } else if (state === "uppercut") {
    // uppercut — braço subindo na diagonal
    ctx.save();
    ctx.translate(8, 20);
    ctx.rotate(-1.1);
    ctx.fillStyle = body;
    ctx.fillRect(0, 0, 14, 48);
    ctx.fillStyle = acc;
    ctx.fillRect(0, 40, 18, 16);
    ctx.restore();
    ctx.fillStyle = body; ctx.fillRect(-26+lean, 8+bob, 12, 24);
  } else if (state === "kick" || state === "heavyKick" || state === "sweep" || state === "spinKick") {
    ctx.fillRect(-26+lean, 5+bob, 12, 26);
    ctx.fillRect(13+lean, 3+bob, 12, 22);
    ctx.fillStyle = acc; ctx.fillRect(-28+lean, 26+bob, 14, 8); ctx.fillRect(12+lean, 20+bob, 14, 8);
  } else if (state === "diveKick") {
    // braços para trás
    ctx.fillRect(-28+lean, 8+bob, 12, 18);
    ctx.fillRect(14+lean, 10+bob, 12, 16);
  } else if (state === "special") {
    // pose de especial — braços abertos ou carregando energia
    ctx.fillRect(-32+lean, 0+bob, 14, 28);
    ctx.fillRect(18+lean, 0+bob, 14, 28);
    // aura
    ctx.strokeStyle = body;
    ctx.lineWidth = 3;
    ctx.globalAlpha = 0.5 + Math.sin(t*4)*0.3;
    ctx.strokeRect(-36, headY-10, 72, 80);
    ctx.globalAlpha = 1;
  } else if (state === "slide") {
    ctx.fillRect(-10+lean, 20+bob, 12, 20);
    ctx.fillRect(8+lean, 22+bob, 12, 18);
  } else if (isBlock) {
    ctx.fillRect(-12+lean, 3+bob, 13, 29);
    ctx.fillRect(-1+lean, 7+bob, 13, 27);
    ctx.fillStyle = acc; ctx.fillRect(-14+lean, 3+bob, 8, 10); ctx.fillRect(8+lean, 7+bob, 8, 10);
    if (state === "perfectBlock") {
      ctx.strokeStyle = "#00ffc8"; ctx.lineWidth = 3; ctx.globalAlpha = 0.95;
      ctx.strokeRect(-26, headY-8, 52, 76);
      ctx.globalAlpha = 0.2; ctx.fillStyle = "#00ffc8"; ctx.fillRect(-26, headY-8, 52, 76);
      ctx.globalAlpha = 1;
    }
  } else if (isCrouch) {
    ctx.fillRect(-28+lean, 16+bob, 13, 18); ctx.fillRect(15+lean, 16+bob, 13, 18);
    ctx.fillStyle = acc; ctx.fillRect(-29+lean, 30+bob, 14, 7); ctx.fillRect(15+lean, 30+bob, 14, 7);
  } else if (isDash) {
    ctx.fillRect(-30+lean, 9+bob, 13, 22); ctx.fillRect(15+lean, 11+bob, 13, 20);
  } else if (isJump) {
    ctx.fillRect(-24+lean, 1+bob, 12, 20); ctx.fillRect(12+lean, 3+bob, 12, 18);
  } else {
    const swing = state === "walk" ? Math.sin(t*2.5)*8 : Math.sin(t)*1.8;
    ctx.fillStyle = body;
    ctx.fillRect(-27+lean, 5+swing+bob, 12, 26);
    ctx.fillRect(15+lean, 5-swing+bob, 12, 26);
    ctx.fillStyle = acc;
    ctx.fillRect(-29+lean, 26+swing+bob, 14, 8);
    ctx.fillRect(15+lean, 26-swing+bob, 14, 8);
  }

  // acessórios
  if (style === "sword" && !isAttack) {
    ctx.fillStyle = "#64748b"; ctx.fillRect(-6+lean, bodyY-4, 5, 28);
    ctx.fillStyle = "#fbbf24"; ctx.fillRect(-7+lean, bodyY-6, 7, 5);
  }
  if (style === "hunter") {
    ctx.fillStyle = "#7c2d12"; ctx.globalAlpha = 0.85; ctx.fillRect(-20+lean, bodyY-2, 10, 30); ctx.globalAlpha = 1;
  }
  if (style === "cosmic") {
    ctx.fillStyle = "#67e8f9";
    const ox = Math.cos(t*1.5)*22, oy = Math.sin(t*1.5)*12;
    ctx.globalAlpha = 0.7;
    ctx.fillRect(ox-2, bodyY+10+oy, 4, 4); ctx.fillRect(-ox-2, bodyY+10-oy, 3, 3);
    ctx.globalAlpha = 1;
  }

  // efeitos de ataque
  if (state === "special") {
    ctx.fillStyle = body;
    for (let i = 0; i < 6; i++) {
      const a = t * 3 + i * 1.05;
      ctx.globalAlpha = 0.4;
      ctx.fillRect(Math.cos(a)*30 - 3, bodyY + 15 + Math.sin(a)*20, 6, 6);
    }
    ctx.globalAlpha = 1;
  }

  if (isDash) {
    for (let i = 1; i <= 4; i++) {
      ctx.globalAlpha = 0.2 / i;
      ctx.fillStyle = body;
      ctx.fillRect(-18 - i*16, 12, 14, 42);
    }
    ctx.globalAlpha = 1;
  }

  ctx.restore();
}
