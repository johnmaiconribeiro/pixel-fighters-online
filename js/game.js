// =====================================================
// PIXEL FIGHTERS - Expanded Fighting Moves Engine
// =====================================================

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
ctx.imageSmoothingEnabled = false;

const screens = {
  menu: document.getElementById('menu'),
  lobby: document.getElementById('lobby'),
  fight: document.getElementById('fight'),
  result: document.getElementById('result')
};

function showScreen(name) {
  Object.values(screens).forEach(s => s.classList.remove('active'));
  screens[name].classList.add('active');
}

function showMessage(text, ms = 1300) {
  const el = document.getElementById('message');
  el.textContent = text;
  el.classList.add('show');
  clearTimeout(el._t);
  el._t = setTimeout(() => el.classList.remove('show'), ms);
}

let mode = null, myCharId = null, oppCharId = null, isHost = false;
let peer = null, conn = null, roomCode = null;
let game = null, animId = null, keys = {}, frame = 0, lastTime = 0;

// double-tap detection for specials
let lastKeyTime = {};
function doubleTap(key) {
  const now = performance.now();
  const last = lastKeyTime[key] || 0;
  lastKeyTime[key] = now;
  return now - last < 280;
}

window.addEventListener('keydown', e => {
  const k = e.key.toLowerCase();
  keys[k] = true;
  if (["w","a","s","d","h","j","k","l","arrowup","arrowdown","arrowleft","arrowright","u","i","o","p"," "].includes(k)) e.preventDefault();
});
window.addEventListener('keyup', e => { keys[e.key.toLowerCase()] = false; });

function getInput(playerIndex) {
  if (mode === 'local2p') {
    if (playerIndex === 0) {
      return {
        left:!!keys['a'], right:!!keys['d'], up:!!keys['w'], down:!!keys['s'],
        punch:!!keys['h'], heavy:!!keys['j'], kick:!!keys['k'], heavyKick:!!keys['l'],
        dash:!!keys[' '],
        special: keys['h'] && keys['k'] // H+K = special
      };
    }
    return {
      left:!!keys['arrowleft'], right:!!keys['arrowright'], up:!!keys['arrowup'], down:!!keys['arrowdown'],
      punch:!!keys['u'], heavy:!!keys['i'], kick:!!keys['o'], heavyKick:!!keys['p'],
      dash:false, special: keys['u'] && keys['o']
    };
  }
  return {
    left:!!keys['a'], right:!!keys['d'], up:!!keys['w'], down:!!keys['s'],
    punch:!!keys['h'], heavy:!!keys['j'], kick:!!keys['k'], heavyKick:!!keys['l'],
    dash:!!keys[' '], special: keys['h'] && keys['k']
  };
}

document.getElementById('btnLocal').onclick = () => startMode('cpu');
document.getElementById('btnLocal2P').onclick = () => startMode('local2p');
document.getElementById('btnCreate').onclick = () => startOnline(true);
document.getElementById('btnJoin').onclick = () => {
  const code = document.getElementById('roomCode').value.trim().toUpperCase();
  if (code.length >= 4) startOnline(false, code);
};
document.getElementById('btnReady').onclick = () => {
  if (myCharId === null) return;
  document.getElementById('btnReady').disabled = true;
  document.getElementById('lobbyStatus').textContent = 'Aguardando...';
  if (mode === 'cpu' || mode === 'local2p') {
    if (mode === 'cpu') oppCharId = (myCharId + 3) % 10;
    if (mode === 'local2p' && oppCharId === null) oppCharId = (myCharId + 1) % 10;
    startFight();
  } else if (mode === 'online' && conn && conn.open) {
    conn.send({ type: 'ready', charId: myCharId });
    if (isHost && oppCharId !== null) startFight();
  }
};
document.getElementById('btnRematch').onclick = () => location.reload();
document.getElementById('btnMenu').onclick = () => location.reload();

function startMode(m) {
  mode = m;
  document.getElementById('lobbyMode').textContent = m === 'cpu' ? '1 Jogador vs CPU' : m === 'local2p' ? '2 Jogadores (mesmo teclado)' : 'Online';
  document.getElementById('currentCode').textContent = 'LOCAL';
  buildCharGrid(); showScreen('lobby'); updateLobbyUI();
}

function startOnline(host, joinCode) {
  mode = 'online'; isHost = host;
  peer = new Peer({ debug: 0, config: { iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] } });
  peer.on('open', id => {
    if (host) {
      roomCode = id.slice(0,6).toUpperCase();
      document.getElementById('currentCode').textContent = roomCode;
      document.getElementById('lobbyMode').textContent = 'Online (Host)';
      buildCharGrid(); showScreen('lobby'); updateLobbyUI();
    } else {
      conn = peer.connect(joinCode, { reliable: true });
      setupConnection(conn);
      roomCode = joinCode;
      document.getElementById('currentCode').textContent = joinCode;
      document.getElementById('lobbyMode').textContent = 'Online - Conectando...';
      buildCharGrid(); showScreen('lobby');
    }
  });
  peer.on('connection', c => { conn = c; setupConnection(conn); document.getElementById('lobbyStatus').textContent = 'Oponente conectou!'; updateLobbyUI(); });
  peer.on('error', err => { console.error(err); alert('Erro PeerJS. Use modos locais.'); });
}

function setupConnection(c) {
  c.on('open', () => document.getElementById('lobbyStatus').textContent = 'Conectado!');
  c.on('data', data => {
    if (data.type === 'char') { oppCharId = data.charId; updateLobbyUI(); }
    if (data.type === 'ready') { oppCharId = data.charId; updateLobbyUI(); if (isHost || myCharId !== null) startFight(); }
    if (data.type === 'input' && game) game.players[1].netInput = data.input;
    if (data.type === 'state' && game) {
      const p = game.players[1];
      p.x = data.x; p.y = data.y; p.hp = data.hp; p.facing = data.facing; p.state = data.state;
    }
  });
}

function buildCharGrid() {
  const grid = document.getElementById('characterGrid');
  grid.innerHTML = '';
  CHARACTERS.forEach(ch => {
    const card = document.createElement('div');
    card.className = 'char-card';
    card.innerHTML = `<span class="char-gender">${ch.gender}</span><canvas class="char-preview" width="56" height="72"></canvas><div class="char-name">${ch.name}</div><div class="char-stats">F${ch.strength} V${ch.speed} D${ch.defense}</div>`;
    const pctx = card.querySelector('canvas').getContext('2d');
    pctx.imageSmoothingEnabled = false;
    drawCharacter(pctx, ch, 28, 50, 1, 'idle', 0, 0.78);
    card.onclick = () => {
      document.querySelectorAll('.char-card').forEach(c => c.classList.remove('selected'));
      card.classList.add('selected');
      myCharId = ch.id;
      document.getElementById('btnReady').disabled = false;
      document.getElementById('lobbyStatus').textContent = `Selecionado: ${ch.name}`;
      updateLobbyUI();
      if (mode === 'online' && conn && conn.open) conn.send({ type: 'char', charId: myCharId });
      if (mode === 'local2p') oppCharId = (myCharId + 1) % 10;
    };
    grid.appendChild(card);
  });
}

function updateLobbyUI() {
  const p1 = document.getElementById('player1Info');
  const p2 = document.getElementById('player2Info');
  const name = document.getElementById('playerName').value || 'Você';
  p1.textContent = myCharId !== null ? `${name} · ${CHARACTERS[myCharId].name}` : name;
  p1.className = 'player-slot me' + (myCharId !== null ? ' ready' : '');
  if (mode === 'cpu') p2.textContent = oppCharId !== null ? `CPU · ${CHARACTERS[oppCharId].name}` : 'CPU';
  else if (mode === 'local2p') p2.textContent = oppCharId !== null ? `P2 · ${CHARACTERS[oppCharId].name}` : 'Player 2';
  else p2.textContent = oppCharId !== null ? `Oponente · ${CHARACTERS[oppCharId].name}` : 'Aguardando...';
  p2.className = 'player-slot' + (oppCharId !== null ? ' ready' : '');
}

// =====================================================
// COMBAT SYSTEM - MANY MOVES
// =====================================================
const GROUND = 382;
const GRAVITY = 0.58;
const FRICTION = 0.82;
const AIR_FRICTION = 0.94;

const ATTACKS = {
  // Básicos
  punch:      { dur: 14, dmg: 7,  active: [4, 9],  push: 3.0, reach: 46 },
  heavyPunch: { dur: 22, dmg: 14, active: [8, 15], push: 5.2, reach: 56 },
  kick:       { dur: 16, dmg: 9,  active: [5, 11], push: 3.8, reach: 48 },
  heavyKick:  { dur: 24, dmg: 17, active: [10, 17],push: 6.2, reach: 58 },
  // Baixos
  lowPunch:   { dur: 12, dmg: 6,  active: [3, 8],  push: 2.5, reach: 42 },
  sweep:      { dur: 18, dmg: 11, active: [6, 13], push: 4.5, reach: 54 },
  lowHeavy:   { dur: 20, dmg: 13, active: [8, 14], push: 5.0, reach: 50 },
  slide:      { dur: 20, dmg: 10, active: [4, 14], push: 5.5, reach: 52 },
  // Especiais / avançados
  uppercut:   { dur: 20, dmg: 16, active: [6, 12], push: 2.0, reach: 40, launch: true },
  spinKick:   { dur: 26, dmg: 15, active: [8, 18], push: 5.8, reach: 62 },
  diveKick:   { dur: 999, dmg: 13, active: [0, 999], push: 4.0, reach: 44 }, // até tocar o chão
  special:    { dur: 32, dmg: 22, active: [12, 22], push: 7.0, reach: 70 }
};

function createPlayer(charId, x, facing, isCPU = false) {
  return {
    charId, name: CHARACTERS[charId].name,
    x, y: GROUND, vx: 0, vy: 0, facing,
    hp: 100, maxHp: 100, state: 'idle',
    onGround: true, crouching: false,
    attackTimer: 0, attackType: null, damage: 0,
    hitstun: 0, blockStun: 0, invincible: 0,
    dashTimer: 0, coyote: 0, jumpBuffer: 0,
    combo: 0, isCPU, netInput: null,
    lastAttackFrame: -99, activeWindow: [0,0],
    renderX: x, renderY: GROUND, pushForce: 4,
    specialCooldown: 0, reach: 46
  };
}

function startFight() {
  const p1Char = myCharId;
  const p2Char = oppCharId !== null ? oppCharId : (myCharId + 2) % 10;
  game = {
    players: [
      createPlayer(p1Char, 170, 1, false),
      createPlayer(p2Char, 630, -1, mode === 'cpu')
    ],
    timer: 99, scores: [0,0], round: 1, over: false,
    particles: [], shake: 0, hitStop: 0
  };
  document.getElementById('name1').textContent = game.players[0].name;
  document.getElementById('name2').textContent = game.players[1].name;
  document.getElementById('roundScore').textContent = '0 - 0';
  document.getElementById('timer').textContent = '99';
  showScreen('fight');
  showMessage('FIGHT!', 1100);
  frame = 0; lastTime = performance.now();
  if (animId) cancelAnimationFrame(animId);
  animId = requestAnimationFrame(loop);
}

function startAttack(p, type) {
  if (p.attackTimer > 0 || p.hitstun > 0 || p.blockStun > 0 || p.dashTimer > 0) return;
  if (type === 'special' && p.specialCooldown > 0) return;

  const atk = ATTACKS[type];
  if (!atk) return;

  const ch = CHARACTERS[p.charId];
  p.attackType = type;
  p.attackTimer = atk.dur;
  p.damage = Math.round(atk.dmg * (0.70 + ch.strength * 0.06));
  p.state = type;
  p.lastAttackFrame = frame;
  p.activeWindow = atk.active;
  p.pushForce = atk.push;
  p.reach = atk.reach;
  p.launch = !!atk.launch;

  if (type === 'special') {
    p.specialCooldown = 180; // 3 segundos
    showMessage(ch.name.toUpperCase() + ' SPECIAL!', 700);
    spawnParticles(p.x, p.y - 20, ch.color, 15);
  }

  if (type === 'uppercut') {
    p.vy = -4;
    p.onGround = false;
  }

  if (type === 'slide') {
    p.vx = p.facing * 7;
  }

  if (type === 'diveKick') {
    p.vx = p.facing * 3;
    p.vy = 6;
  }
}

function approach(current, target, amount) {
  if (current < target) return Math.min(current + amount, target);
  if (current > target) return Math.max(current - amount, target);
  return current;
}

function applyInput(p, inp) {
  if (p.hitstun > 0 || p.blockStun > 0) return;

  const ch = CHARACTERS[p.charId];
  const baseSpeed = 3.4 + ch.speed * 0.32;
  const accel = p.onGround ? 0.9 : 0.45;

  if (p.onGround) p.coyote = 8; else if (p.coyote > 0) p.coyote--;
  if (inp.up) p.jumpBuffer = 6; else if (p.jumpBuffer > 0) p.jumpBuffer--;
  if (p.specialCooldown > 0) p.specialCooldown--;

  p.crouching = !!(inp.down && p.onGround && p.dashTimer <= 0 && p.attackTimer <= 0);

  // Dash
  if (inp.dash && p.onGround && p.dashTimer <= 0 && p.attackTimer <= 0) {
    p.dashTimer = 12;
    p.vx = p.facing * (baseSpeed * 2.4);
    p.state = 'dash';
    spawnParticles(p.x - p.facing * 20, p.y + 20, '#00ffc8', 6);
  }
  if (p.dashTimer > 0) { p.dashTimer--; p.state = 'dash'; return; }

  // Durante diveKick não cancela
  if (p.attackType === 'diveKick' && p.attackTimer > 0) return;
  if (p.attackTimer > 0) return;

  // Movimento
  if (!p.crouching) {
    if (inp.left) { p.vx = approach(p.vx, -baseSpeed, accel); p.facing = -1; if (p.onGround) p.state = 'walk'; }
    else if (inp.right) { p.vx = approach(p.vx, baseSpeed, accel); p.facing = 1; if (p.onGround) p.state = 'walk'; }
    else {
      p.vx = approach(p.vx, 0, p.onGround ? 0.7 : 0.15);
      if (p.onGround && Math.abs(p.vx) < 0.4) { p.vx = 0; p.state = 'idle'; }
    }
  } else {
    p.vx = approach(p.vx, 0, 0.9);
    p.state = 'crouch';
  }

  // Pulo
  if (p.jumpBuffer > 0 && p.coyote > 0 && !p.crouching) {
    p.vy = -12.8; p.onGround = false; p.coyote = 0; p.jumpBuffer = 0; p.state = 'jump';
    spawnParticles(p.x, p.y + 50, '#ffffff', 4);
  }
  if (!inp.up && p.vy < -4) p.vy *= 0.85;

  // ===== ATAQUES =====
  // Especial (H+K)
  if (inp.special && p.onGround) {
    startAttack(p, 'special');
    return;
  }

  // No ar
  if (!p.onGround) {
    if (inp.kick || inp.heavyKick) {
      startAttack(p, 'diveKick');
      return;
    }
    if (inp.punch || inp.heavy) {
      startAttack(p, 'punch');
      return;
    }
  }

  // No chão
  if (p.onGround || p.coyote > 4) {
    // Uppercut: W + J (pulo + heavy) ou só heavy olhando para cima intent
    if (inp.heavy && inp.up) {
      startAttack(p, 'uppercut');
      return;
    }
    // Spin kick: W + L ou K+L
    if ((inp.kick && inp.heavyKick) || (inp.up && inp.heavyKick)) {
      startAttack(p, 'spinKick');
      return;
    }
    // Slide: S + K ou S + dash intent
    if (p.crouching && (inp.kick || inp.heavyKick)) {
      startAttack(p, 'slide');
      return;
    }

    if (inp.punch) startAttack(p, p.crouching ? 'lowPunch' : 'punch');
    else if (inp.heavy) startAttack(p, p.crouching ? 'lowHeavy' : 'heavyPunch');
    else if (inp.kick) startAttack(p, p.crouching ? 'sweep' : 'kick');
    else if (inp.heavyKick) startAttack(p, p.crouching ? 'sweep' : 'heavyKick');
  }
}

function physics(p) {
  if (!p.onGround) p.vy += GRAVITY;
  if (p.onGround) p.vx *= FRICTION; else p.vx *= AIR_FRICTION;

  p.x += p.vx;
  p.y += p.vy;

  if (p.y >= GROUND) {
    if (!p.onGround && p.vy > 3) spawnParticles(p.x, GROUND + 4, '#94a3b8', 5);
    p.y = GROUND; p.vy = 0; p.onGround = true;
    if (p.state === 'jump' || p.state === 'fall' || p.attackType === 'diveKick') {
      if (p.attackType === 'diveKick') {
        p.attackTimer = 0; p.attackType = null;
      }
      p.state = 'idle';
    }
  } else {
    p.onGround = false;
    if (p.vy > 0 && p.state === 'jump') p.state = 'fall';
  }

  p.x = Math.max(48, Math.min(752, p.x));

  if (p.attackTimer > 0) {
    p.attackTimer--;
    // diveKick só acaba no chão
    if (p.attackType === 'diveKick' && !p.onGround) p.attackTimer = 10;
    if (p.attackTimer <= 0) {
      p.attackType = null;
      p.state = p.crouching ? 'crouch' : 'idle';
    }
  }
  if (p.hitstun > 0) { p.hitstun--; p.state = 'hit'; if (p.hitstun <= 0) p.state = 'idle'; }
  if (p.blockStun > 0) { p.blockStun--; if (p.blockStun <= 0) p.state = 'idle'; }
  if (p.invincible > 0) p.invincible--;

  p.renderX += (p.x - p.renderX) * 0.45;
  p.renderY += (p.y - p.renderY) * 0.45;
}

function checkHit(attacker, defender) {
  if (!attacker.attackType || attacker.attackTimer <= 0) return;
  if (defender.hitstun > 0 || defender.invincible > 0) return;

  const atk = ATTACKS[attacker.attackType];
  if (!atk) return;

  // diveKick sempre ativo no ar
  if (attacker.attackType !== 'diveKick') {
    const totalDur = atk.dur;
    const progress = totalDur - attacker.attackTimer;
    const [startA, endA] = attacker.activeWindow || atk.active;
    if (progress < startA || progress > endA) return;
  }

  const reach = attacker.reach || atk.reach || 48;
  const atkX = attacker.x + attacker.facing * 28;
  if (Math.abs(atkX - defender.x) > reach || Math.abs(attacker.y - defender.y) > 62) return;

  // high attacks miss crouch (exceto sweep/slide/low)
  const lows = ['lowPunch','sweep','lowHeavy','slide','diveKick'];
  if (defender.crouching && !lows.includes(attacker.attackType) && !['uppercut','spinKick','special'].includes(attacker.attackType)) {
    if (['punch','heavyPunch','kick','heavyKick'].includes(attacker.attackType)) return;
  }

  const defInp = defender.isCPU ? cpuThink(defender) : (mode === 'local2p' ? getInput(1) : (defender.netInput || getInput(0)));
  const movingBack = (defender.facing === 1 && defInp.left) || (defender.facing === -1 && defInp.right);

  if (movingBack && !defender.crouching && defender.onGround && attacker.attackType !== 'special') {
    defender.blockStun = 14; defender.state = 'perfectBlock';
    defender.hp = Math.max(0, defender.hp - Math.max(1, Math.floor(attacker.damage * 0.1)));
    attacker.attackTimer = Math.min(attacker.attackTimer, 5);
    game.shake = 5; game.hitStop = 4;
    showMessage('PERFECT BLOCK!', 650);
    spawnParticles(defender.x, defender.y - 18, '#00ffc8', 10);
    return;
  }

  const dmg = attacker.damage;
  const def = CHARACTERS[defender.charId].defense;
  const finalDmg = Math.max(3, Math.round(dmg * (1 - def * 0.035)));

  defender.hp = Math.max(0, defender.hp - finalDmg);
  defender.hitstun = 11 + (attacker.attackType.includes('heavy') || attacker.attackType === 'special' ? 7 : 0);
  defender.vx = attacker.facing * (attacker.pushForce || 4);
  defender.vy = attacker.launch ? -9 : -2.8;
  defender.onGround = false;
  defender.state = 'hit';
  defender.combo = (defender.combo || 0) + 1;
  defender.invincible = 3;

  attacker.attackTimer = Math.min(attacker.attackTimer, 5);
  game.shake = 7 + finalDmg * 0.3;
  game.hitStop = 5 + (['heavyPunch','heavyKick','special','uppercut'].includes(attacker.attackType) ? 4 : 0);

  spawnParticles(defender.x, defender.y - 22, '#ff4466', 12);
  if (attacker.attackType === 'special') spawnParticles(defender.x, defender.y - 10, CHARACTERS[attacker.charId].color, 18);

  if (defender.combo > 1) {
    const ct = document.getElementById('comboText');
    ct.textContent = `${defender.combo} HITS!`;
    ct.classList.add('show');
    clearTimeout(ct._t);
    ct._t = setTimeout(() => ct.classList.remove('show'), 700);
  }
}

function cpuThink(p) {
  const me = game.players[0];
  const dx = me.x - p.x;
  const dist = Math.abs(dx);
  const inp = { left:false, right:false, up:false, down:false, punch:false, heavy:false, kick:false, heavyKick:false, dash:false, special:false };
  if (p.hitstun > 0 || p.attackTimer > 0) return inp;

  if (dist > 110) { if (dx > 0) inp.right = true; else inp.left = true; if (Math.random() < 0.025) inp.dash = true; }
  else if (dist < 50 && Math.random() < 0.3) { if (dx > 0) inp.left = true; else inp.right = true; }

  if (dist < 95 && Math.random() < 0.08) {
    const r = Math.random();
    if (r < 0.25) inp.punch = true;
    else if (r < 0.4) inp.kick = true;
    else if (r < 0.55) inp.heavy = true;
    else if (r < 0.7) inp.heavyKick = true;
    else if (r < 0.82) { inp.up = true; inp.heavy = true; } // uppercut
    else if (r < 0.92) { inp.kick = true; inp.heavyKick = true; } // spin
    else inp.special = true;
  }

  if (!p.onGround && Math.random() < 0.15) inp.kick = true; // dive kick
  if (Math.random() < 0.01) inp.up = true;
  if (Math.random() < 0.012) inp.down = true;
  if (me.attackTimer > 0 && dist < 85 && Math.random() < 0.45) { if (dx > 0) inp.left = true; else inp.right = true; }
  return inp;
}

function spawnParticles(x, y, color, n) {
  for (let i = 0; i < n; i++) {
    game.particles.push({
      x, y, vx: (Math.random()-0.5)*10, vy: (Math.random()-0.5)*10 - 3,
      life: 16 + Math.random()*16, color, size: 2 + Math.random()*3.5
    });
  }
}

function loop(timestamp) {
  if (!game || game.over) return;
  lastTime = timestamp; frame++;

  if (game.hitStop > 0) { game.hitStop--; render(); animId = requestAnimationFrame(loop); return; }

  const p1 = game.players[0], p2 = game.players[1];
  const inp1 = getInput(0);
  let inp2 = mode === 'local2p' ? getInput(1) : mode === 'cpu' ? cpuThink(p2) : (p2.netInput || {left:false,right:false,up:false,down:false,punch:false,heavy:false,kick:false,heavyKick:false,dash:false,special:false});

  applyInput(p1, inp1); applyInput(p2, inp2);
  physics(p1); physics(p2);
  checkHit(p1, p2); checkHit(p2, p1);

  if (mode === 'online' && conn && conn.open && frame % 2 === 0) {
    conn.send({ type: 'input', input: inp1 });
    conn.send({ type: 'state', x: p1.x, y: p1.y, hp: p1.hp, facing: p1.facing, state: p1.state });
  }

  if (frame % 60 === 0 && game.timer > 0) { game.timer--; document.getElementById('timer').textContent = game.timer; }

  if (p1.hp <= 0 || p2.hp <= 0 || game.timer <= 0) {
    game.over = true;
    const winner = p1.hp > p2.hp ? 0 : (p2.hp > p1.hp ? 1 : -1);
    setTimeout(() => endRound(winner), 500);
  }

  game.particles = game.particles.filter(pt => { pt.x += pt.vx; pt.y += pt.vy; pt.vy += 0.18; pt.life--; return pt.life > 0; });
  if (game.shake > 0) game.shake *= 0.78;

  render();
  animId = requestAnimationFrame(loop);
}

function endRound(winner) {
  if (winner === 0) game.scores[0]++; else if (winner === 1) game.scores[1]++;
  document.getElementById('roundScore').textContent = `${game.scores[0]} - ${game.scores[1]}`;
  if (game.scores[0] >= 2 || game.scores[1] >= 2) {
    const won = game.scores[0] > game.scores[1];
    document.getElementById('resultText').textContent = won ? 'VITÓRIA!' : 'DERROTA';
    document.getElementById('resultSub').textContent = `Placar final ${game.scores[0]} - ${game.scores[1]}`;
    showScreen('result');
  } else {
    showMessage(winner === 0 ? 'YOU WIN ROUND' : (winner === 1 ? 'ROUND LOST' : 'TIME OVER'), 1600);
    setTimeout(() => {
      game.players.forEach((p, i) => {
        p.hp = 100; p.x = i===0?170:630; p.y = GROUND; p.vx=0; p.vy=0;
        p.hitstun=0; p.blockStun=0; p.attackTimer=0; p.state='idle';
        p.renderX=p.x; p.renderY=p.y; p.facing=i===0?1:-1; p.specialCooldown=0;
      });
      game.timer=99; game.over=false; game.round++;
      document.getElementById('timer').textContent='99';
      showMessage('FIGHT!', 900);
      lastTime = performance.now();
      animId = requestAnimationFrame(loop);
    }, 1800);
  }
}

function render() {
  const sk = game.shake;
  const shakeX = sk ? (Math.random()-0.5)*sk : 0;
  const shakeY = sk ? (Math.random()-0.5)*sk : 0;
  ctx.save();
  ctx.translate(shakeX, shakeY);

  const g = ctx.createLinearGradient(0,0,0,450);
  g.addColorStop(0,'#05051a'); g.addColorStop(0.4,'#0f0c2e'); g.addColorStop(0.75,'#1a1040'); g.addColorStop(1,'#0d0d22');
  ctx.fillStyle = g; ctx.fillRect(-10,-10,820,470);

  // Lua
  ctx.fillStyle = '#e2e8f0'; ctx.beginPath(); ctx.arc(680,70,28,0,Math.PI*2); ctx.fill();
  ctx.fillStyle = '#05051a'; ctx.beginPath(); ctx.arc(692,62,22,0,Math.PI*2); ctx.fill();

  // Estrelas
  ctx.fillStyle = '#e2e8f0';
  for (let i=0;i<60;i++) {
    const sx=((i*97)+frame*0.012)%820-10, sy=(i*37)%240;
    ctx.globalAlpha=0.2+(i%5)*0.12;
    ctx.fillRect(sx,sy,i%7===0?2.5:1.5,i%7===0?2.5:1.5);
  }
  ctx.globalAlpha=1;

  // Prédios
  ctx.fillStyle='#08081a';
  for (let i=0;i<14;i++) {
    const bx=i*62-30, bh=50+((i*41)%90);
    ctx.fillRect(bx,400-bh,48,bh);
    ctx.fillStyle=i%3===0?'#fbbf24':'#1e293b';
    for (let wy=0;wy<Math.floor(bh/16);wy++) for (let wx=0;wx<2;wx++) {
      ctx.globalAlpha=0.45+Math.sin(frame*0.05+i+wy)*0.2;
      ctx.fillRect(bx+8+wx*18,400-bh+8+wy*16,6,8);
    }
    ctx.globalAlpha=1; ctx.fillStyle='#08081a';
  }
  ctx.fillStyle='#0c0c20';
  for (let i=0;i<10;i++) {
    const bx=i*85-20, bh=30+((i*53)%55);
    ctx.fillRect(bx,400-bh,70,bh);
  }

  // Chão
  ctx.fillStyle='#0f0f24'; ctx.fillRect(0,400,800,50);
  ctx.fillStyle='#00ffc8'; ctx.shadowColor='#00ffc8'; ctx.shadowBlur=14; ctx.fillRect(0,397,800,3); ctx.shadowBlur=0;
  ctx.fillStyle='#16162e'; for (let i=0;i<28;i++) ctx.fillRect(i*30,412,22,5);

  // Cerca
  ctx.strokeStyle='#1e1e3a'; ctx.lineWidth=2;
  for (let i=0;i<20;i++) { ctx.beginPath(); ctx.moveTo(i*42,360); ctx.lineTo(i*42,400); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(0,370); ctx.lineTo(800,370); ctx.stroke();

  game.players.forEach(p => drawCharacter(ctx, CHARACTERS[p.charId], p.renderX, p.renderY, p.facing, p.state, frame));

  game.particles.forEach(pt => {
    ctx.globalAlpha = Math.min(1, pt.life/12);
    ctx.fillStyle = pt.color;
    ctx.fillRect(pt.x, pt.y, pt.size, pt.size);
  });
  ctx.globalAlpha = 1;
  ctx.restore();

  const p1=game.players[0], p2=game.players[1];
  document.getElementById('hp1').style.width = p1.hp+'%';
  document.getElementById('hp2').style.width = p2.hp+'%';
  document.getElementById('hp1dmg').style.width = p1.hp+'%';
  document.getElementById('hp2dmg').style.width = p2.hp+'%';
}

showScreen('menu');
