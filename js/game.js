// =====================================================
// PIXEL FIGHTERS ONLINE - Client (GitHub Pages + PeerJS)
// =====================================================

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Screens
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

function showMessage(text, ms = 1400) {
  const el = document.getElementById('message');
  el.textContent = text;
  el.classList.add('show');
  clearTimeout(el._t);
  el._t = setTimeout(() => el.classList.remove('show'), ms);
}

// =====================================================
// STATE
// =====================================================
let mode = null; // 'cpu' | 'local2p' | 'online'
let myCharId = null;
let oppCharId = null;
let isHost = false;
let peer = null;
let conn = null;
let roomCode = null;

let game = null; // runtime state
let animId = null;
let keys = {};
let frame = 0;

// =====================================================
// INPUT
// =====================================================
window.addEventListener('keydown', e => {
  keys[e.key.toLowerCase()] = true;
  if (['w','a','s','d','h','j','k','l','arrowup','arrowdown','arrowleft','arrowright','u','i','o','p'].includes(e.key.toLowerCase())) {
    e.preventDefault();
  }
});
window.addEventListener('keyup', e => {
  keys[e.key.toLowerCase()] = false;
});

function getInput(playerIndex) {
  if (mode === 'local2p') {
    if (playerIndex === 0) {
      return {
        left: keys['a'], right: keys['d'], up: keys['w'], down: keys['s'],
        punch: keys['h'], heavy: keys['j'], kick: keys['k'], heavyKick: keys['l']
      };
    } else {
      return {
        left: keys['arrowleft'], right: keys['arrowright'], up: keys['arrowup'], down: keys['arrowdown'],
        punch: keys['u'], heavy: keys['i'], kick: keys['o'], heavyKick: keys['p']
      };
    }
  }
  // Single player or online (local side)
  return {
    left: keys['a'], right: keys['d'], up: keys['w'], down: keys['s'],
    punch: keys['h'], heavy: keys['j'], kick: keys['k'], heavyKick: keys['l']
  };
}

// =====================================================
// MENU BUTTONS
// =====================================================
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
    // auto choose random for CPU / second player if needed
    if (mode === 'cpu') oppCharId = (myCharId + 3) % 10;
    startFight();
  } else if (mode === 'online' && conn && conn.open) {
    conn.send({ type: 'ready', charId: myCharId });
    if (isHost && oppCharId !== null) startFight();
  }
};

document.getElementById('btnRematch').onclick = () => location.reload();
document.getElementById('btnMenu').onclick = () => location.reload();

// =====================================================
// MODE START
// =====================================================
function startMode(m) {
  mode = m;
  document.getElementById('lobbyMode').textContent =
    m === 'cpu' ? 'Modo 1 Jogador (vs CPU)' :
    m === 'local2p' ? '2 Jogadores - mesmo teclado' : 'Online';
  document.getElementById('currentCode').textContent = m === 'online' ? roomCode : 'LOCAL';
  buildCharGrid();
  showScreen('lobby');
  updateLobbyUI();
}

function startOnline(host, joinCode) {
  mode = 'online';
  isHost = host;
  const name = document.getElementById('playerName').value.trim() || 'Fighter';

  peer = new Peer({
    debug: 1,
    config: { iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] }
  });

  peer.on('open', id => {
    if (host) {
      roomCode = id.slice(0, 6).toUpperCase();
      document.getElementById('currentCode').textContent = roomCode;
      document.getElementById('lobbyMode').textContent = 'Online - Você é o Host';
      buildCharGrid();
      showScreen('lobby');
      updateLobbyUI();
    } else {
      // try connect using full peer id if possible, but we use short code
      // For simplicity we use the full id stored, but show short.
      // Better approach: host shares full peer id, but for UX we keep short.
      // Real simple: host peer id is the code (we use first 6 chars for display)
      conn = peer.connect(joinCode, { reliable: true });
      setupConnection(conn);
      roomCode = joinCode;
      document.getElementById('currentCode').textContent = joinCode;
      document.getElementById('lobbyMode').textContent = 'Online - Conectando...';
      buildCharGrid();
      showScreen('lobby');
    }
  });

  peer.on('connection', c => {
    conn = c;
    setupConnection(conn);
    document.getElementById('lobbyStatus').textContent = 'Oponente conectou! Escolham personagens.';
    updateLobbyUI();
  });

  peer.on('error', err => {
    console.error(err);
    alert('Erro de conexão: ' + err.type + '\n\nDica: o código completo do PeerJS é longo. Para testar online de forma estável use o modo local por enquanto, ou rode com server.js.');
  });
}

function setupConnection(c) {
  c.on('open', () => {
    document.getElementById('lobbyStatus').textContent = 'Conectado! Escolha personagem.';
  });

  c.on('data', data => {
    if (data.type === 'char') {
      oppCharId = data.charId;
      updateLobbyUI();
    }
    if (data.type === 'ready') {
      oppCharId = data.charId;
      updateLobbyUI();
      if (isHost) startFight();
      else if (myCharId !== null) startFight();
    }
    if (data.type === 'input') {
      if (game && game.players[1]) game.players[1].netInput = data.input;
    }
    if (data.type === 'state') {
      // simple sync of important values
      if (game) {
        game.players[1].x = data.x;
        game.players[1].y = data.y;
        game.players[1].hp = data.hp;
        game.players[1].facing = data.facing;
        game.players[1].state = data.state;
      }
    }
  });
}

// =====================================================
// CHARACTER SELECT
// =====================================================
function buildCharGrid() {
  const grid = document.getElementById('characterGrid');
  grid.innerHTML = '';
  CHARACTERS.forEach(ch => {
    const card = document.createElement('div');
    card.className = 'char-card';
    card.innerHTML = `
      <span class="char-gender">${ch.gender}</span>
      <canvas class="char-preview" width="56" height="72"></canvas>
      <div class="char-name">${ch.name}</div>
      <div class="char-stats">F${ch.strength} V${ch.speed} D${ch.defense}</div>
    `;
    const pctx = card.querySelector('canvas').getContext('2d');
    drawCharacter(pctx, ch, 28, 48, 1, 'idle', 0, 0.75);

    card.onclick = () => {
      document.querySelectorAll('.char-card').forEach(c => c.classList.remove('selected'));
      card.classList.add('selected');
      myCharId = ch.id;
      document.getElementById('btnReady').disabled = false;
      document.getElementById('lobbyStatus').textContent = `Selecionado: ${ch.name}`;
      updateLobbyUI();

      if (mode === 'online' && conn && conn.open) {
        conn.send({ type: 'char', charId: myCharId });
      }
      if (mode === 'local2p') {
        // second player picks next available
        oppCharId = (myCharId + 1) % 10;
      }
    };
    grid.appendChild(card);
  });
}

function updateLobbyUI() {
  const p1 = document.getElementById('player1Info');
  const p2 = document.getElementById('player2Info');
  const name = document.getElementById('playerName').value || 'Você';

  p1.textContent = myCharId !== null ? `${name} - ${CHARACTERS[myCharId].name}` : name;
  p1.className = 'player-slot me' + (myCharId !== null ? ' ready' : '');

  if (mode === 'cpu') {
    p2.textContent = oppCharId !== null ? `CPU - ${CHARACTERS[oppCharId].name}` : 'CPU';
  } else if (mode === 'local2p') {
    p2.textContent = oppCharId !== null ? `P2 - ${CHARACTERS[oppCharId].name}` : 'Player 2';
  } else {
    p2.textContent = oppCharId !== null ? `Oponente - ${CHARACTERS[oppCharId].name}` : 'Aguardando oponente...';
  }
  p2.className = 'player-slot' + (oppCharId !== null ? ' ready' : '');
}

// =====================================================
// FIGHT ENGINE
// =====================================================
const GROUND = 380;
const GRAVITY = 0.65;

function createPlayer(charId, x, facing, isCPU = false) {
  const ch = CHARACTERS[charId];
  return {
    charId,
    name: ch.name,
    x, y: GROUND,
    vx: 0, vy: 0,
    facing,
    hp: 100,
    maxHp: 100,
    state: 'idle',
    onGround: true,
    crouching: false,
    attackTimer: 0,
    attackType: null,
    damage: 0,
    hitstun: 0,
    blockStun: 0,
    invincible: 0,
    combo: 0,
    isCPU,
    netInput: null,
    lastAttackFrame: -99
  };
}

function startFight() {
  const p1Char = myCharId;
  const p2Char = oppCharId !== null ? oppCharId : (myCharId + 2) % 10;

  game = {
    players: [
      createPlayer(p1Char, 180, 1, false),
      createPlayer(p2Char, 620, -1, mode === 'cpu')
    ],
    timer: 99,
    scores: [0, 0],
    round: 1,
    over: false,
    particles: [],
    shake: 0
  };

  document.getElementById('name1').textContent = game.players[0].name;
  document.getElementById('name2').textContent = game.players[1].name;
  document.getElementById('roundScore').textContent = '0 - 0';

  showScreen('fight');
  showMessage('FIGHT!', 1000);
  frame = 0;

  if (animId) cancelAnimationFrame(animId);
  animId = requestAnimationFrame(loop);
}

// =====================================================
// COMBAT HELPERS
// =====================================================
function startAttack(p, type) {
  if (p.attackTimer > 0 || p.hitstun > 0 || p.blockStun > 0) return;

  const ch = CHARACTERS[p.charId];
  const table = {
    punch:      { dur: 16, dmg: 8,  active: [6, 11] },
    heavyPunch: { dur: 26, dmg: 15, active: [10, 18] },
    kick:       { dur: 18, dmg: 10, active: [7, 13] },
    heavyKick:  { dur: 28, dmg: 18, active: [12, 20] },
    lowPunch:   { dur: 14, dmg: 7,  active: [5, 10] },
    sweep:      { dur: 22, dmg: 12, active: [8, 16] },
    lowHeavy:   { dur: 24, dmg: 14, active: [10, 17] }
  };

  const atk = table[type];
  if (!atk) return;

  p.attackType = type;
  p.attackTimer = atk.dur;
  p.damage = Math.round(atk.dmg * (0.75 + ch.strength * 0.05));
  p.state = type;
  p.lastAttackFrame = frame;
  p.activeFrames = atk.active;
}

function applyInput(p, inp, dt) {
  if (p.hitstun > 0 || p.blockStun > 0) return;

  const ch = CHARACTERS[p.charId];
  const spd = 3.6 + ch.speed * 0.28;

  p.crouching = !!(inp.down && p.onGround);

  if (p.attackTimer > 0) return; // locked during attack

  if (p.crouching) {
    p.vx = 0;
    p.state = 'crouch';
  } else {
    if (inp.left) {
      p.vx = -spd;
      p.facing = -1;
      if (p.onGround) p.state = 'walk';
    } else if (inp.right) {
      p.vx = spd;
      p.facing = 1;
      if (p.onGround) p.state = 'walk';
    } else {
      p.vx *= 0.75;
      if (Math.abs(p.vx) < 0.4) p.vx = 0;
      if (p.onGround) p.state = 'idle';
    }
  }

  if (inp.up && p.onGround && !p.crouching) {
    p.vy = -12.5;
    p.onGround = false;
    p.state = 'jump';
  }

  // Attacks
  if (p.onGround) {
    if (inp.punch) startAttack(p, p.crouching ? 'lowPunch' : 'punch');
    else if (inp.heavy) startAttack(p, p.crouching ? 'lowHeavy' : 'heavyPunch');
    else if (inp.kick) startAttack(p, p.crouching ? 'sweep' : 'kick');
    else if (inp.heavyKick) startAttack(p, p.crouching ? 'lowHeavy' : 'heavyKick');
  }
}

function physics(p) {
  p.vy += GRAVITY;
  p.x += p.vx;
  p.y += p.vy;

  if (p.y >= GROUND) {
    p.y = GROUND;
    p.vy = 0;
    p.onGround = true;
  } else {
    p.onGround = false;
  }

  p.x = Math.max(50, Math.min(750, p.x));

  if (p.attackTimer > 0) {
    p.attackTimer--;
    if (p.attackTimer <= 0) {
      p.attackType = null;
      p.state = p.crouching ? 'crouch' : 'idle';
    }
  }
  if (p.hitstun > 0) {
    p.hitstun--;
    p.state = 'hit';
    if (p.hitstun <= 0) p.state = 'idle';
  }
  if (p.blockStun > 0) {
    p.blockStun--;
    if (p.blockStun <= 0) p.state = 'idle';
  }
  if (p.invincible > 0) p.invincible--;
}

function checkHit(attacker, defender) {
  if (!attacker.attackType || attacker.attackTimer <= 0) return;
  if (defender.hitstun > 0 || defender.invincible > 0) return;

  const elapsed = (attacker.lastAttackFrame + (attacker.activeFrames ? attacker.activeFrames[1] : 12)) - frame;
  // simple active window check
  const atkData = {
    punch: [6,11], heavyPunch:[10,18], kick:[7,13], heavyKick:[12,20],
    lowPunch:[5,10], sweep:[8,16], lowHeavy:[10,17]
  }[attacker.attackType] || [6,12];

  const framesSinceStart = (attacker.lastAttackFrame + 30 - frame); // rough
  // better: use remaining timer
  const totalDur = { punch:16, heavyPunch:26, kick:18, heavyKick:28, lowPunch:14, sweep:22, lowHeavy:24 }[attacker.attackType] || 16;
  const progress = totalDur - attacker.attackTimer;
  if (progress < atkData[0] || progress > atkData[1]) return;

  const reach = attacker.attackType.includes('heavy') || attacker.attackType === 'sweep' ? 58 : 46;
  const atkX = attacker.x + attacker.facing * 28;
  const dx = Math.abs(atkX - defender.x);
  const dy = Math.abs(attacker.y - defender.y);

  if (dx > reach || dy > 55) return;

  // High attacks miss full crouch
  if (defender.crouching && ['punch','heavyPunch'].includes(attacker.attackType)) return;

  // Perfect Block: moving backward at the moment of contact
  const defInp = defender.isCPU ? cpuInput(defender) : (defender.netInput || getInput(1));
  const movingBack = (defender.facing === 1 && defInp.left) || (defender.facing === -1 && defInp.right);

  if (movingBack && !defender.crouching && defender.onGround) {
    defender.blockStun = 16;
    defender.state = 'perfectBlock';
    defender.hp = Math.max(0, defender.hp - Math.floor(attacker.damage * 0.12));
    attacker.attackTimer = Math.min(attacker.attackTimer, 6);
    game.shake = 6;
    showMessage('PERFECT BLOCK!', 700);
    spawnParticles(defender.x, defender.y - 20, '#00ffc8', 8);
    return;
  }

  // Normal hit
  const dmg = attacker.damage;
  defender.hp = Math.max(0, defender.hp - dmg);
  defender.hitstun = 12 + (attacker.attackType.includes('heavy') ? 7 : 0);
  defender.vx = attacker.facing * (5 + dmg * 0.18);
  defender.vy = -2.5;
  defender.onGround = false;
  defender.state = 'hit';
  defender.combo = (defender.combo || 0) + 1;

  attacker.attackTimer = Math.min(attacker.attackTimer, 5); // prevent multi hit
  game.shake = 8 + dmg * 0.3;
  spawnParticles(defender.x, defender.y - 25, '#ff4466', 10);

  if (defender.combo > 1) {
    const ct = document.getElementById('comboText');
    ct.textContent = defender.combo + ' HITS';
    ct.classList.add('show');
    clearTimeout(ct._t);
    ct._t = setTimeout(() => ct.classList.remove('show'), 800);
  }
}

function cpuInput(p) {
  const me = game.players[0];
  const dx = me.x - p.x;
  const dist = Math.abs(dx);
  const inp = { left:false, right:false, up:false, down:false, punch:false, heavy:false, kick:false, heavyKick:false };

  if (p.hitstun > 0 || p.attackTimer > 0) return inp;

  // Approach or retreat
  if (dist > 90) {
    if (dx > 0) inp.right = true;
    else inp.left = true;
  } else if (dist < 50 && Math.random() < 0.3) {
    // back off sometimes
    if (dx > 0) inp.left = true;
    else inp.right = true;
  }

  // Attack when close
  if (dist < 85 && Math.random() < 0.08) {
    const r = Math.random();
    if (r < 0.4) inp.punch = true;
    else if (r < 0.65) inp.kick = true;
    else if (r < 0.85) inp.heavy = true;
    else inp.heavyKick = true;
  }

  // Occasional jump / crouch
  if (Math.random() < 0.01) inp.up = true;
  if (Math.random() < 0.015) inp.down = true;

  return inp;
}

function spawnParticles(x, y, color, n) {
  for (let i = 0; i < n; i++) {
    game.particles.push({
      x, y,
      vx: (Math.random()-0.5)*8,
      vy: (Math.random()-0.5)*8 - 2,
      life: 20 + Math.random()*15,
      color,
      size: 2 + Math.random()*3
    });
  }
}

// =====================================================
// MAIN LOOP
// =====================================================
function loop() {
  if (!game || game.over) return;
  frame++;

  const p1 = game.players[0];
  const p2 = game.players[1];

  // Inputs
  const inp1 = getInput(0);
  let inp2;
  if (mode === 'local2p') inp2 = getInput(1);
  else if (mode === 'cpu') inp2 = cpuInput(p2);
  else inp2 = p2.netInput || { left:false,right:false,up:false,down:false,punch:false,heavy:false,kick:false,heavyKick:false };

  applyInput(p1, inp1);
  applyInput(p2, inp2);

  physics(p1);
  physics(p2);

  checkHit(p1, p2);
  checkHit(p2, p1);

  // Online send
  if (mode === 'online' && conn && conn.open && frame % 2 === 0) {
    conn.send({ type: 'input', input: inp1 });
    conn.send({ type: 'state', x: p1.x, y: p1.y, hp: p1.hp, facing: p1.facing, state: p1.state });
  }

  // Timer
  if (frame % 60 === 0 && game.timer > 0) {
    game.timer--;
    document.getElementById('timer').textContent = game.timer;
  }

  // Win check
  if (p1.hp <= 0 || p2.hp <= 0 || game.timer <= 0) {
    game.over = true;
    const winner = p1.hp > p2.hp ? 0 : (p2.hp > p1.hp ? 1 : -1);
    setTimeout(() => endRound(winner), 600);
  }

  // Particles
  game.particles = game.particles.filter(pt => {
    pt.x += pt.vx; pt.y += pt.vy; pt.vy += 0.2; pt.life--;
    return pt.life > 0;
  });

  if (game.shake > 0) game.shake *= 0.85;

  render();
  animId = requestAnimationFrame(loop);
}

function endRound(winner) {
  if (winner === 0) game.scores[0]++;
  else if (winner === 1) game.scores[1]++;

  document.getElementById('roundScore').textContent = `${game.scores[0]} - ${game.scores[1]}`;

  if (game.scores[0] >= 2 || game.scores[1] >= 2) {
    const won = game.scores[0] > game.scores[1];
    document.getElementById('resultText').textContent = won ? 'VITÓRIA!' : 'DERROTA';
    document.getElementById('resultSub').textContent = `${game.scores[0]} - ${game.scores[1]}`;
    showScreen('result');
  } else {
    showMessage(winner === 0 ? 'ROUND WON' : (winner === 1 ? 'ROUND LOST' : 'TIME OVER'), 1800);
    setTimeout(() => {
      // reset positions
      game.players[0].hp = 100; game.players[0].x = 180; game.players[0].y = GROUND;
      game.players[0].vx = 0; game.players[0].hitstun = 0; game.players[0].state = 'idle';
      game.players[1].hp = 100; game.players[1].x = 620; game.players[1].y = GROUND;
      game.players[1].vx = 0; game.players[1].hitstun = 0; game.players[1].state = 'idle';
      game.timer = 99;
      game.over = false;
      game.round++;
      showMessage('FIGHT!', 900);
      animId = requestAnimationFrame(loop);
    }, 2000);
  }
}

// =====================================================
// RENDER
// =====================================================
function render() {
  const shakeX = game.shake ? (Math.random()-0.5)*game.shake : 0;
  const shakeY = game.shake ? (Math.random()-0.5)*game.shake : 0;

  ctx.save();
  ctx.translate(shakeX, shakeY);

  // Background
  const g = ctx.createLinearGradient(0, 0, 0, 450);
  g.addColorStop(0, '#0b0b1a');
  g.addColorStop(0.55, '#1a1450');
  g.addColorStop(1, '#0f0f25');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 800, 450);

  // Stars
  ctx.fillStyle = '#ffffff';
  for (let i = 0; i < 50; i++) {
    const sx = (i * 73 + frame * 0.02) % 800;
    const sy = (i * 41) % 220;
    ctx.globalAlpha = 0.3 + (i % 3) * 0.2;
    ctx.fillRect(sx, sy, 2, 2);
  }
  ctx.globalAlpha = 1;

  // Ground
  ctx.fillStyle = '#12122a';
  ctx.fillRect(0, 400, 800, 50);
  ctx.fillStyle = '#00ffc8';
  ctx.fillRect(0, 397, 800, 3);

  // Floor details
  ctx.fillStyle = '#1a1a35';
  for (let i = 0; i < 25; i++) {
    ctx.fillRect(i * 32, 410, 24, 6);
  }

  // Players
  game.players.forEach(p => {
    const ch = CHARACTERS[p.charId];
    drawCharacter(ctx, ch, p.x, p.y, p.facing, p.state, frame);
  });

  // Particles
  game.particles.forEach(pt => {
    ctx.globalAlpha = Math.min(1, pt.life / 15);
    ctx.fillStyle = pt.color;
    ctx.fillRect(pt.x, pt.y, pt.size, pt.size);
  });
  ctx.globalAlpha = 1;

  ctx.restore();

  // HUD update
  const p1 = game.players[0];
  const p2 = game.players[1];
  document.getElementById('hp1').style.width = p1.hp + '%';
  document.getElementById('hp2').style.width = p2.hp + '%';
  document.getElementById('hp1dmg').style.width = p1.hp + '%';
  document.getElementById('hp2dmg').style.width = p2.hp + '%';
}

// Start
showScreen('menu');
