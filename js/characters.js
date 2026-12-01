// =====================================================
// PIXEL FIGHTERS - Advanced Character Renderer
// =====================================================

const CHARACTERS = [
  { id:0, name:"Blade",  gender:"M", color:"#3b82f6", accent:"#1e40af", skin:"#e8b89d", hair:"#1e293b", strength:8, speed:7, defense:6 },
  { id:1, name:"Raven",  gender:"F", color:"#a855f7", accent:"#6b21a8", skin:"#d4a574", hair:"#0f0f1a", strength:7, speed:9, defense:5 },
  { id:2, name:"Titan",  gender:"M", color:"#ef4444", accent:"#991b1b", skin:"#c68642", hair:"#1c1917", strength:10,speed:4, defense:9 },
  { id:3, name:"Luna",   gender:"F", color:"#eab308", accent:"#a16207", skin:"#f5d0a9", hair:"#fef3c7", strength:6, speed:8, defense:7 },
  { id:4, name:"Shadow", gender:"M", color:"#334155", accent:"#0f172a", skin:"#a67c52", hair:"#020617", strength:7, speed:8, defense:6 },
  { id:5, name:"Nova",   gender:"F", color:"#ec4899", accent:"#9d174d", skin:"#e8b89d", hair:"#831843", strength:8, speed:7, defense:6 },
  { id:6, name:"Iron",   gender:"M", color:"#94a3b8", accent:"#475569", skin:"#c68642", hair:"#1e293b", strength:9, speed:5, defense:8 },
  { id:7, name:"Vixen",  gender:"F", color:"#f97316", accent:"#c2410c", skin:"#d4a574", hair:"#7c2d12", strength:7, speed:8, defense:6 },
  { id:8, name:"Rex",    gender:"M", color:"#22c55e", accent:"#15803d", skin:"#e8b89d", hair:"#14532d", strength:8, speed:6, defense:7 },
  { id:9, name:"Aurora", gender:"F", color:"#06b6d4", accent:"#0e7490", skin:"#f5d0a9", hair:"#ecfeff", strength:6, speed:9, defense:5 }
];

/**
 * Desenha personagem com animações fluidas e mais detalhes
 */
function drawCharacter(ctx, char, x, y, facing = 1, state = "idle", frame = 0, scale = 1, extras = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing * scale, scale);

  const body = char.color;
  const acc  = char.accent;
  const skin = char.skin;
  const hair = char.hair || acc;

  const t = frame * 0.15;
  const isCrouch = ["crouch","lowPunch","sweep","lowHeavy"].includes(state);
  const isAttack = ["punch","heavyPunch","kick","heavyKick","lowPunch","sweep","lowHeavy"].includes(state);
  const isHit   = state === "hit";
  const isBlock = state === "block" || state === "perfectBlock";
  const isDash  = state === "dash";
  const isJump  = state === "jump" || state === "fall";

  // ===== SOMBRA =====
  ctx.fillStyle = "rgba(0,0,0,0.4)";
  ctx.beginPath();
  const shadowW = isCrouch ? 28 : (isJump ? 16 : 24);
  ctx.ellipse(0, 64, shadowW, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  // Breathing / bob
  let bob = 0;
  if (state === "idle") bob = Math.sin(t) * 1.2;
  if (state === "walk") bob = Math.sin(t * 2.2) * 2.5;
  if (isJump) bob = 0;

  const crouchY = isCrouch ? 12 : 0;

  // ===== PERNAS =====
  ctx.fillStyle = acc;

  if (isCrouch) {
    // pernas dobradas
    ctx.fillRect(-16, 38 + bob, 14, 24);
    ctx.fillRect(2, 38 + bob, 14, 24);
    // joelhos
    ctx.fillStyle = body;
    ctx.fillRect(-17, 36 + bob, 16, 8);
    ctx.fillRect(1, 36 + bob, 16, 8);
  } else if (state === "walk") {
    const legPhase = Math.sin(t * 2.4);
    const leg1 = legPhase * 10;
    const leg2 = -legPhase * 10;
    ctx.fillRect(-15, 32 + leg1 + bob, 13, 32 - Math.abs(leg1)*0.4);
    ctx.fillRect(2, 32 + leg2 + bob, 13, 32 - Math.abs(leg2)*0.4);
  } else if (state === "kick" || state === "heavyKick") {
    // perna de apoio
    ctx.fillRect(-16, 32 + bob, 13, 32);
    // perna de chute estendida
    const kickReach = state === "heavyKick" ? 52 : 42;
    ctx.fillStyle = acc;
    ctx.fillRect(6, 26 + bob, kickReach, 13);
    // pé
    ctx.fillStyle = body;
    ctx.fillRect(6 + kickReach - 12, 22 + bob, 16, 20);
  } else if (state === "sweep") {
    ctx.fillRect(-16, 42 + bob, 13, 20);
    ctx.fillStyle = acc;
    ctx.fillRect(0, 50 + bob, 48, 12);
    ctx.fillStyle = body;
    ctx.fillRect(42, 46 + bob, 14, 18);
  } else if (isJump) {
    // pernas recolhidas no ar
    ctx.fillRect(-14, 28 + bob, 12, 22);
    ctx.fillRect(2, 30 + bob, 12, 20);
  } else if (isDash) {
    // pernas em movimento rápido
    ctx.fillRect(-18, 34 + bob, 14, 28);
    ctx.fillRect(4, 30 + bob, 14, 32);
  } else {
    // idle
    ctx.fillRect(-15, 32 + bob, 13, 32);
    ctx.fillRect(2, 32 + bob, 13, 32);
  }

  // ===== TORSO =====
  const bodyH = isCrouch ? 24 : 34;
  const bodyY = crouchY + bob;

  // sombra interna do corpo
  ctx.fillStyle = acc;
  ctx.fillRect(-17, bodyY, 34, bodyH);

  // corpo principal
  ctx.fillStyle = body;
  ctx.fillRect(-15, bodyY + 2, 30, bodyH - 2);

  // detalhes de armadura / roupa
  ctx.fillStyle = acc;
  ctx.fillRect(-15, bodyY + 2, 30, 5);          // ombros
  ctx.fillRect(-6, bodyY + 10, 12, 3);          // peito
  if (char.gender === "M") {
    ctx.fillRect(-12, bodyY + 18, 8, 3);
    ctx.fillRect(4, bodyY + 18, 8, 3);
  }

  // ===== CABEÇA =====
  const headY = (isCrouch ? -4 : -16) + bob;

  // pescoço
  ctx.fillStyle = skin;
  ctx.fillRect(-5, headY + 16, 10, 6);

  // cabeça
  ctx.fillRect(-13, headY, 26, 20);

  // orelhas leves
  ctx.fillRect(-15, headY + 6, 3, 6);
  ctx.fillRect(12, headY + 6, 3, 6);

  // ===== CABELO =====
  ctx.fillStyle = hair;
  if (char.gender === "F") {
    // cabelo longo + volume
    ctx.fillRect(-15, headY - 8, 30, 14);
    ctx.fillRect(-17, headY + 2, 6, 22);
    ctx.fillRect(11, headY + 2, 6, 22);
    // franja
    ctx.fillRect(-12, headY - 2, 24, 6);
  } else {
    // cabelo curto estilizado
    ctx.fillRect(-13, headY - 9, 26, 12);
    ctx.fillRect(-15, headY - 4, 4, 8);
    ctx.fillRect(11, headY - 4, 4, 8);
  }

  // ===== ROSTO =====
  if (isHit) {
    // olhos de dor
    ctx.fillStyle = "#111";
    ctx.fillRect(-8, headY + 8, 6, 2);
    ctx.fillRect(3, headY + 8, 6, 2);
    // boca
    ctx.fillRect(-3, headY + 14, 6, 3);
  } else if (isAttack) {
    // determinação
    ctx.fillStyle = "#111";
    ctx.fillRect(-8, headY + 7, 5, 5);
    ctx.fillRect(4, headY + 7, 5, 5);
    ctx.fillStyle = "#fff";
    ctx.fillRect(-7, headY + 8, 2, 2);
    ctx.fillRect(5, headY + 8, 2, 2);
  } else {
    // olhos normais
    ctx.fillStyle = "#111";
    ctx.fillRect(-8, headY + 7, 5, 5);
    ctx.fillRect(4, headY + 7, 5, 5);
    // brilho
    ctx.fillStyle = "#fff";
    ctx.fillRect(-7, headY + 8, 2, 2);
    ctx.fillRect(5, headY + 8, 2, 2);
  }

  // ===== BRAÇOS =====
  ctx.fillStyle = body;

  if (state === "punch" || state === "heavyPunch" || state === "lowPunch") {
    const reach = state === "heavyPunch" ? 54 : 44;
    const armY = isCrouch ? 16 : 6;
    // braço estendido
    ctx.fillRect(12, armY + bob, reach, 12);
    // punho
    ctx.fillStyle = skin;
    ctx.fillRect(12 + reach - 11, armY - 3 + bob, 15, 18);
    // outro braço
    ctx.fillStyle = body;
    ctx.fillRect(-24, 6 + bob, 11, 24);
  } else if (state === "kick" || state === "heavyKick" || state === "sweep") {
    // braços de equilíbrio
    ctx.fillRect(-24, 4 + bob, 11, 26);
    ctx.fillRect(12, 2 + bob, 11, 22);
  } else if (isBlock) {
    // guarda
    ctx.fillRect(-10, 2 + bob, 12, 28);
    ctx.fillRect(0, 6 + bob, 12, 26);
    if (state === "perfectBlock") {
      ctx.strokeStyle = "#00ffc8";
      ctx.lineWidth = 3;
      ctx.globalAlpha = 0.9;
      ctx.strokeRect(-24, headY - 6, 48, 72);
      ctx.globalAlpha = 0.25;
      ctx.fillStyle = "#00ffc8";
      ctx.fillRect(-24, headY - 6, 48, 72);
      ctx.globalAlpha = 1;
    }
  } else if (isCrouch) {
    ctx.fillRect(-26, 14 + bob, 12, 18);
    ctx.fillRect(14, 14 + bob, 12, 18);
  } else if (isDash) {
    // braços para trás
    ctx.fillRect(-28, 8 + bob, 12, 22);
    ctx.fillRect(14, 10 + bob, 12, 20);
  } else if (isJump) {
    ctx.fillRect(-22, 0 + bob, 11, 20);
    ctx.fillRect(11, 2 + bob, 11, 18);
  } else {
    // idle / walk - balanço natural
    const swing = state === "walk" ? Math.sin(t * 2.4) * 7 : Math.sin(t) * 1.5;
    ctx.fillRect(-25, 4 + swing + bob, 11, 26);
    ctx.fillRect(14, 4 - swing + bob, 11, 26);
  }

  // ===== EFEITOS =====
  if (isDash) {
    ctx.fillStyle = "rgba(0,255,200,0.35)";
    for (let i = 1; i <= 3; i++) {
      ctx.globalAlpha = 0.25 / i;
      ctx.fillRect(-20 - i * 14, 10, 12, 40);
    }
    ctx.globalAlpha = 1;
  }

  ctx.restore();
}
