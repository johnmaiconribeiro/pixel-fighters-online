// =====================================================
// PIXEL FIGHTERS - Highly Detailed Character Renderer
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
  const isCrouch = ["crouch","lowPunch","sweep","lowHeavy"].includes(state);
  const isAttack = ["punch","heavyPunch","kick","heavyKick","lowPunch","sweep","lowHeavy"].includes(state);
  const isHit   = state === "hit";
  const isBlock = state === "block" || state === "perfectBlock";
  const isDash  = state === "dash";
  const isJump  = state === "jump" || state === "fall";

  // ===== SOMBRA =====
  ctx.fillStyle = "rgba(0,0,0,0.45)";
  ctx.beginPath();
  const shadowW = isCrouch ? 30 : (isJump ? 14 : 26);
  ctx.ellipse(0, 65, shadowW, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  let bob = 0;
  if (state === "idle") bob = Math.sin(t) * 1.4;
  if (state === "walk") bob = Math.sin(t * 2.3) * 2.8;
  if (isJump) bob = 0;

  const crouchY = isCrouch ? 13 : 0;

  // =====================================================
  // PERNAS + CALÇADOS
  // =====================================================
  ctx.fillStyle = acc;

  if (isCrouch) {
    ctx.fillRect(-17, 40 + bob, 15, 23);
    ctx.fillRect(2, 40 + bob, 15, 23);
    // joelhos
    ctx.fillStyle = body;
    ctx.fillRect(-18, 37 + bob, 17, 9);
    ctx.fillRect(1, 37 + bob, 17, 9);
    // botas
    ctx.fillStyle = "#1a1a2e";
    ctx.fillRect(-18, 58 + bob, 16, 7);
    ctx.fillRect(2, 58 + bob, 16, 7);
  } else if (state === "walk") {
    const legPhase = Math.sin(t * 2.5);
    const leg1 = legPhase * 11;
    const leg2 = -legPhase * 11;
    ctx.fillStyle = acc;
    ctx.fillRect(-16, 33 + leg1 + bob, 14, 31 - Math.abs(leg1) * 0.35);
    ctx.fillRect(2, 33 + leg2 + bob, 14, 31 - Math.abs(leg2) * 0.35);
    // botas
    ctx.fillStyle = "#1a1a2e";
    ctx.fillRect(-17, 60 + leg1 * 0.5 + bob, 15, 6);
    ctx.fillRect(2, 60 + leg2 * 0.5 + bob, 15, 6);
  } else if (state === "kick" || state === "heavyKick") {
    ctx.fillStyle = acc;
    ctx.fillRect(-17, 33 + bob, 14, 31);
    const kickReach = state === "heavyKick" ? 56 : 44;
    ctx.fillRect(5, 27 + bob, kickReach, 14);
    // pé / chuteira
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
    // idle
    ctx.fillStyle = acc;
    ctx.fillRect(-16, 33 + bob, 14, 31);
    ctx.fillRect(2, 33 + bob, 14, 31);
    // botas detalhadas
    ctx.fillStyle = "#1a1a2e";
    ctx.fillRect(-17, 60 + bob, 15, 6);
    ctx.fillRect(2, 60 + bob, 15, 6);
    // sola
    ctx.fillStyle = "#0a0a12";
    ctx.fillRect(-17, 64 + bob, 15, 2);
    ctx.fillRect(2, 64 + bob, 15, 2);
  }

  // =====================================================
  // TORSO + ROUPA
  // =====================================================
  const bodyH = isCrouch ? 25 : 35;
  const bodyY = crouchY + bob;

  // base do torso
  ctx.fillStyle = acc;
  ctx.fillRect(-18, bodyY, 36, bodyH);

  ctx.fillStyle = body;
  ctx.fillRect(-16, bodyY + 2, 32, bodyH - 3);

  // ===== DETALHES POR ESTILO =====
  if (style === "sword" || style === "soldier") {
    // cinto + fivela
    ctx.fillStyle = "#1a1a2e";
    ctx.fillRect(-16, bodyY + 22, 32, 5);
    ctx.fillStyle = "#fbbf24";
    ctx.fillRect(-4, bodyY + 22, 8, 5);
    // faixa no peito
    ctx.fillStyle = acc;
    ctx.fillRect(-16, bodyY + 6, 32, 4);
  }

  if (style === "armor" || style === "heavy") {
    // placas de armadura
    ctx.fillStyle = "#cbd5e1";
    ctx.fillRect(-14, bodyY + 5, 28, 8);
    ctx.fillRect(-12, bodyY + 15, 24, 6);
    // parafusos
    ctx.fillStyle = "#64748b";
    ctx.fillRect(-10, bodyY + 7, 3, 3);
    ctx.fillRect(7, bodyY + 7, 3, 3);
  }

  if (style === "assassin" || style === "ninja") {
    // faixa / capa curta
    ctx.fillStyle = "#0f0f1a";
    ctx.fillRect(-18, bodyY, 8, bodyH);
    ctx.fillRect(10, bodyY, 8, bodyH);
    // símbolo
    ctx.fillStyle = body;
    ctx.fillRect(-4, bodyY + 10, 8, 8);
  }

  if (style === "mage" || style === "cosmic") {
    // runas / brilho no peito
    ctx.fillStyle = "#fef08a";
    ctx.globalAlpha = 0.7 + Math.sin(t * 2) * 0.3;
    ctx.fillRect(-5, bodyY + 10, 10, 10);
    ctx.globalAlpha = 1;
    ctx.fillStyle = acc;
    ctx.fillRect(-16, bodyY + 2, 32, 3);
  }

  if (style === "hunter" || style === "brawler") {
    // cinta + detalhes
    ctx.fillStyle = "#292524";
    ctx.fillRect(-16, bodyY + 20, 32, 6);
    ctx.fillStyle = "#a8a29e";
    ctx.fillRect(-3, bodyY + 21, 6, 4);
  }

  // ombros reforçados
  ctx.fillStyle = acc;
  ctx.fillRect(-18, bodyY, 8, 10);
  ctx.fillRect(10, bodyY, 8, 10);

  // =====================================================
  // CABEÇA
  // =====================================================
  const headY = (isCrouch ? -5 : -17) + bob;

  // pescoço
  ctx.fillStyle = skin;
  ctx.fillRect(-6, headY + 16, 12, 7);

  // cabeça
  ctx.fillRect(-14, headY, 28, 21);

  // orelhas
  ctx.fillRect(-16, headY + 6, 3, 7);
  ctx.fillRect(13, headY + 6, 3, 7);

  // =====================================================
  // CABELO DETALHADO
  // =====================================================
  ctx.fillStyle = hair;

  if (char.gender === "F") {
    // volume superior
    ctx.fillRect(-16, headY - 10, 32, 14);
    // laterais longas
    ctx.fillRect(-18, headY + 2, 7, 26);
    ctx.fillRect(11, headY + 2, 7, 26);
    // mechas extras
    ctx.fillRect(-19, headY + 8, 4, 14);
    ctx.fillRect(15, headY + 8, 4, 14);
    // franja
    ctx.fillRect(-13, headY - 2, 26, 7);
    // brilho no cabelo
    ctx.fillStyle = "rgba(255,255,255,0.15)";
    ctx.fillRect(-10, headY - 8, 8, 4);
  } else {
    // cabelo masculino estilizado
    ctx.fillRect(-14, headY - 10, 28, 13);
    ctx.fillRect(-16, headY - 5, 5, 10);
    ctx.fillRect(11, headY - 5, 5, 10);
    // topete / volume
    if (style === "sword" || style === "soldier") {
      ctx.fillStyle = hair;
      ctx.fillRect(-6, headY - 14, 12, 6);
    }
  }

  // máscara / acessório de cabeça por estilo
  if (style === "ninja" || style === "assassin") {
    ctx.fillStyle = "#0f0f1a";
    ctx.fillRect(-14, headY + 4, 28, 8);
    // fenda dos olhos
    ctx.fillStyle = skin;
    ctx.fillRect(-9, headY + 6, 7, 4);
    ctx.fillRect(3, headY + 6, 7, 4);
  }

  if (style === "armor" || style === "heavy") {
    // capacete parcial
    ctx.fillStyle = "#94a3b8";
    ctx.fillRect(-15, headY - 8, 30, 10);
    ctx.fillRect(-16, headY, 4, 12);
    ctx.fillRect(12, headY, 4, 12);
  }

  if (style === "mage" || style === "cosmic") {
    // diadema / tiara
    ctx.fillStyle = "#fbbf24";
    ctx.fillRect(-12, headY - 4, 24, 4);
    ctx.fillStyle = "#fef08a";
    ctx.fillRect(-3, headY - 8, 6, 6);
  }

  // =====================================================
  // ROSTO
  // =====================================================
  if (!(style === "ninja" || style === "assassin")) {
    if (isHit) {
      ctx.fillStyle = "#111";
      ctx.fillRect(-9, headY + 8, 7, 2);
      ctx.fillRect(3, headY + 8, 7, 2);
      // boca aberta
      ctx.fillRect(-4, headY + 14, 8, 4);
      // rubor
      ctx.fillStyle = "rgba(255,100,100,0.35)";
      ctx.fillRect(-12, headY + 12, 6, 4);
      ctx.fillRect(7, headY + 12, 6, 4);
    } else {
      // olhos
      ctx.fillStyle = "#111";
      ctx.fillRect(-9, headY + 7, 6, 6);
      ctx.fillRect(4, headY + 7, 6, 6);
      // brilho dos olhos
      ctx.fillStyle = "#fff";
      ctx.fillRect(-8, headY + 8, 2, 2);
      ctx.fillRect(5, headY + 8, 2, 2);
      // sobrancelhas
      ctx.fillStyle = hair;
      if (isAttack) {
        ctx.fillRect(-10, headY + 4, 7, 2);
        ctx.fillRect(4, headY + 4, 7, 2);
      } else {
        ctx.fillRect(-9, headY + 5, 6, 2);
        ctx.fillRect(4, headY + 5, 6, 2);
      }
    }
  } else {
    // olhos da máscara
    ctx.fillStyle = "#ef4444";
    ctx.fillRect(-8, headY + 7, 5, 3);
    ctx.fillRect(4, headY + 7, 5, 3);
  }

  // =====================================================
  // BRAÇOS + LUVAS
  // =====================================================
  ctx.fillStyle = body;

  if (state === "punch" || state === "heavyPunch" || state === "lowPunch") {
    const reach = state === "heavyPunch" ? 56 : 46;
    const armY = isCrouch ? 17 : 7;
    ctx.fillRect(12, armY + bob, reach, 13);
    // luva / punho
    ctx.fillStyle = acc;
    ctx.fillRect(12 + reach - 13, armY - 4 + bob, 17, 20);
    ctx.fillStyle = skin;
    ctx.fillRect(12 + reach - 9, armY + 2 + bob, 8, 6);
    // outro braço
    ctx.fillStyle = body;
    ctx.fillRect(-26, 7 + bob, 12, 25);
    ctx.fillStyle = acc;
    ctx.fillRect(-28, 26 + bob, 14, 8);
  } else if (state === "kick" || state === "heavyKick" || state === "sweep") {
    ctx.fillRect(-26, 5 + bob, 12, 26);
    ctx.fillRect(13, 3 + bob, 12, 22);
    ctx.fillStyle = acc;
    ctx.fillRect(-28, 26 + bob, 14, 8);
    ctx.fillRect(12, 20 + bob, 14, 8);
  } else if (isBlock) {
    ctx.fillRect(-12, 3 + bob, 13, 29);
    ctx.fillRect(-1, 7 + bob, 13, 27);
    ctx.fillStyle = acc;
    ctx.fillRect(-14, 3 + bob, 8, 10);
    ctx.fillRect(8, 7 + bob, 8, 10);
    if (state === "perfectBlock") {
      ctx.strokeStyle = "#00ffc8";
      ctx.lineWidth = 3;
      ctx.globalAlpha = 0.95;
      ctx.strokeRect(-26, headY - 8, 52, 76);
      ctx.globalAlpha = 0.2;
      ctx.fillStyle = "#00ffc8";
      ctx.fillRect(-26, headY - 8, 52, 76);
      ctx.globalAlpha = 1;
    }
  } else if (isCrouch) {
    ctx.fillRect(-28, 16 + bob, 13, 18);
    ctx.fillRect(15, 16 + bob, 13, 18);
    ctx.fillStyle = acc;
    ctx.fillRect(-29, 30 + bob, 14, 7);
    ctx.fillRect(15, 30 + bob, 14, 7);
  } else if (isDash) {
    ctx.fillRect(-30, 9 + bob, 13, 22);
    ctx.fillRect(15, 11 + bob, 13, 20);
  } else if (isJump) {
    ctx.fillRect(-24, 1 + bob, 12, 20);
    ctx.fillRect(12, 3 + bob, 12, 18);
  } else {
    const swing = state === "walk" ? Math.sin(t * 2.5) * 8 : Math.sin(t) * 1.8;
    ctx.fillStyle = body;
    ctx.fillRect(-27, 5 + swing + bob, 12, 26);
    ctx.fillRect(15, 5 - swing + bob, 12, 26);
    // luvas
    ctx.fillStyle = acc;
    ctx.fillRect(-29, 26 + swing + bob, 14, 8);
    ctx.fillRect(15, 26 - swing + bob, 14, 8);
  }

  // =====================================================
  // ACESSÓRIOS ÚNICOS POR PERSONAGEM
  // =====================================================
  if (style === "sword" && !isAttack) {
    // bainha da espada nas costas
    ctx.fillStyle = "#64748b";
    ctx.fillRect(-6, bodyY - 4, 5, 28);
    ctx.fillStyle = "#fbbf24";
    ctx.fillRect(-7, bodyY - 6, 7, 5);
  }

  if (style === "hunter") {
    // capa curta
    ctx.fillStyle = "#7c2d12";
    ctx.globalAlpha = 0.85;
    ctx.fillRect(-20, bodyY - 2, 10, 30);
    ctx.globalAlpha = 1;
  }

  if (style === "cosmic") {
    // partículas orbitando
    ctx.fillStyle = "#67e8f9";
    const ox = Math.cos(t * 1.5) * 22;
    const oy = Math.sin(t * 1.5) * 12;
    ctx.globalAlpha = 0.7;
    ctx.fillRect(ox - 2, bodyY + 10 + oy, 4, 4);
    ctx.fillRect(-ox - 2, bodyY + 10 - oy, 3, 3);
    ctx.globalAlpha = 1;
  }

  // ===== TRAIL DO DASH =====
  if (isDash) {
    for (let i = 1; i <= 4; i++) {
      ctx.globalAlpha = 0.2 / i;
      ctx.fillStyle = body;
      ctx.fillRect(-18 - i * 16, 12, 14, 42);
    }
    ctx.globalAlpha = 1;
  }

  ctx.restore();
}
