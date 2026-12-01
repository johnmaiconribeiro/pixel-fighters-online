const CHARACTERS = [
  { id:0, name:"Blade",  gender:"M", color:"#4a90d9", accent:"#1a4a8a", skin:"#e8b89d", strength:8, speed:7, defense:6 },
  { id:1, name:"Raven",  gender:"F", color:"#9b59b6", accent:"#5e2a7a", skin:"#d4a574", strength:7, speed:9, defense:5 },
  { id:2, name:"Titan",  gender:"M", color:"#e74c3c", accent:"#8b1a1a", skin:"#c68642", strength:10,speed:4, defense:9 },
  { id:3, name:"Luna",   gender:"F", color:"#f1c40f", accent:"#b7950b", skin:"#f5d0a9", strength:6, speed:8, defense:7 },
  { id:4, name:"Shadow", gender:"M", color:"#2c3e50", accent:"#1a252f", skin:"#a67c52", strength:7, speed:8, defense:6 },
  { id:5, name:"Nova",   gender:"F", color:"#e91e63", accent:"#ad1457", skin:"#e8b89d", strength:8, speed:7, defense:6 },
  { id:6, name:"Iron",   gender:"M", color:"#7f8c8d", accent:"#4a5556", skin:"#c68642", strength:9, speed:5, defense:8 },
  { id:7, name:"Vixen",  gender:"F", color:"#ff6b35", accent:"#c4451a", skin:"#d4a574", strength:7, speed:8, defense:6 },
  { id:8, name:"Rex",    gender:"M", color:"#27ae60", accent:"#1e8449", skin:"#e8b89d", strength:8, speed:6, defense:7 },
  { id:9, name:"Aurora", gender:"F", color:"#00bcd4", accent:"#00838f", skin:"#f5d0a9", strength:6, speed:9, defense:5 }
];

function drawCharacter(ctx, char, x, y, facing=1, state="idle", frame=0, scale=1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing * scale, scale);

  const body = char.color;
  const acc = char.accent;
  const skin = char.skin || "#e8b89d";
  const isCrouch = state === "crouch" || state === "lowPunch" || state === "sweep" || state === "lowHeavy";
  const isAttack = ["punch","heavyPunch","kick","heavyKick","lowPunch","sweep","lowHeavy"].includes(state);
  const isHit = state === "hit";
  const isBlock = state === "block" || state === "perfectBlock";

  // Sombra
  ctx.fillStyle = "rgba(0,0,0,0.35)";
  ctx.beginPath();
  ctx.ellipse(0, 62, 22, 7, 0, 0, Math.PI*2);
  ctx.fill();

  const bob = state === "walk" ? Math.sin(frame*0.35)*2 : 0;
  const crouchOffset = isCrouch ? 14 : 0;

  // === PERNAS ===
  ctx.fillStyle = acc;
  if (isCrouch) {
    ctx.fillRect(-14, 34, 12, 26);
    ctx.fillRect(2, 34, 12, 26);
  } else if (state === "walk") {
    const leg = Math.sin(frame*0.4)*8;
    ctx.fillRect(-14, 30+leg, 12, 32-leg);
    ctx.fillRect(2, 30-leg, 12, 32+leg);
  } else if (state === "kick" || state === "heavyKick") {
    ctx.fillRect(-14, 30, 12, 32);
    // perna de chute
    const kickLen = state === "heavyKick" ? 48 : 38;
    ctx.fillRect(8, 28, kickLen, 14);
    ctx.fillStyle = body;
    ctx.fillRect(8+kickLen-10, 24, 14, 22);
  } else if (state === "sweep") {
    ctx.fillRect(-14, 40, 12, 20);
    ctx.fillRect(4, 48, 42, 12);
    ctx.fillStyle = body;
    ctx.fillRect(40, 44, 14, 18);
  } else {
    ctx.fillRect(-14, 30, 12, 32);
    ctx.fillRect(2, 30, 12, 32);
  }

  // === CORPO ===
  ctx.fillStyle = body;
  const bodyH = isCrouch ? 26 : 36;
  const bodyY = isCrouch ? 12 : 0;
  ctx.fillRect(-16, bodyY + bob, 32, bodyH);

  // Detalhe peito / ombros
  ctx.fillStyle = acc;
  ctx.fillRect(-16, bodyY + bob, 32, 6);

  // === CABEÇA ===
  const headY = (isCrouch ? -6 : -18) + bob;
  ctx.fillStyle = skin;
  ctx.fillRect(-13, headY, 26, 22);

  // Cabelo
  ctx.fillStyle = acc;
  if (char.gender === "F") {
    ctx.fillRect(-15, headY-6, 30, 12);
    ctx.fillRect(-17, headY+4, 7, 20);
    ctx.fillRect(10, headY+4, 7, 20);
  } else {
    ctx.fillRect(-13, headY-8, 26, 12);
  }

  // Olhos
  ctx.fillStyle = "#111";
  if (isHit) {
    ctx.fillRect(-7, headY+9, 5, 2);
    ctx.fillRect(3, headY+9, 5, 2);
  } else {
    ctx.fillRect(-7, headY+8, 5, 5);
    ctx.fillRect(3, headY+8, 5, 5);
    // Brilho
    ctx.fillStyle = "#fff";
    ctx.fillRect(-6, headY+9, 2, 2);
    ctx.fillRect(4, headY+9, 2, 2);
  }

  // === BRAÇOS / ATAQUES ===
  ctx.fillStyle = body;

  if (state === "punch" || state === "heavyPunch" || state === "lowPunch") {
    const reach = state === "heavyPunch" ? 50 : 40;
    const armY = isCrouch ? 18 : 8;
    ctx.fillRect(12, armY + bob, reach, 11);
    ctx.fillStyle = skin;
    ctx.fillRect(12+reach-10, armY-4 + bob, 14, 18);
    // outro braço
    ctx.fillStyle = body;
    ctx.fillRect(-22, 8 + bob, 10, 22);
  } else if (state === "kick" || state === "heavyKick" || state === "sweep") {
    // já desenhado nas pernas
    ctx.fillRect(-22, 6 + bob, 10, 24);
    ctx.fillRect(12, 6 + bob, 10, 24);
  } else if (isBlock) {
    // braços cruzados na frente
    ctx.fillRect(-8, 4 + bob, 12, 26);
    ctx.fillRect(0, 8 + bob, 12, 24);
    if (state === "perfectBlock") {
      ctx.strokeStyle = "#00ffc8";
      ctx.lineWidth = 3;
      ctx.strokeRect(-22, headY-4, 44, 70);
      ctx.globalAlpha = 0.3;
      ctx.fillStyle = "#00ffc8";
      ctx.fillRect(-22, headY-4, 44, 70);
      ctx.globalAlpha = 1;
    }
  } else if (isCrouch) {
    ctx.fillRect(-24, 16 + bob, 12, 18);
    ctx.fillRect(12, 16 + bob, 12, 18);
  } else {
    // idle / walk arms
    const armSwing = state === "walk" ? Math.sin(frame*0.4)*6 : 0;
    ctx.fillRect(-24, 4 + armSwing + bob, 10, 26);
    ctx.fillRect(14, 4 - armSwing + bob, 10, 26);
  }

  // Outline sutil
  ctx.strokeStyle = "rgba(0,0,0,0.25)";
  ctx.lineWidth = 1;

  ctx.restore();
}
