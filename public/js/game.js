// ===== PIXEL FIGHTERS ONLINE - CLIENT =====
const socket = io();

// DOM Elements
const screens = {
  menu: document.getElementById('menu'),
  lobby: document.getElementById('lobby'),
  fight: document.getElementById('fight'),
  result: document.getElementById('result')
};

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

let myId = null;
let currentRoom = null;
let selectedChar = null;
let gameState = null;
let isFighting = false;
let localPlayer = null;
let opponent = null;

// Input state
const keys = {};
const input = {
  left: false,
  right: false,
  up: false,
  down: false,
  punch: false,
  heavyPunch: false,
  kick: false,
  heavyKick: false
};

// ===== UI HELPERS =====
function showScreen(name) {
  Object.values(screens).forEach(s => s.classList.remove('active'));
  screens[name].classList.add('active');
}

function showMessage(text, duration = 1500) {
  const el = document.getElementById('message');
  el.textContent = text;
  el.classList.add('show');
  setTimeout(() => el.classList.remove('show'), duration);
}

// ===== MENU =====
document.getElementById('btnCreate').addEventListener('click', () => {
  const name = document.getElementById('playerName').value.trim() || 'Fighter';
  socket.emit('createRoom', name);
});

document.getElementById('btnJoin').addEventListener('click', () => {
  const code = document.getElementById('roomCode').value.trim().toUpperCase();
  const name = document.getElementById('playerName').value.trim() || 'Fighter';
  if (code.length === 6) {
    socket.emit('joinRoom', { code, playerName: name });
  }
});

// ===== LOBBY / CHARACTER SELECT =====
function buildCharacterGrid() {
  const grid = document.getElementById('characterGrid');
  grid.innerHTML = '';

  CHARACTERS.forEach(char => {
    const card = document.createElement('div');
    card.className = 'char-card';
    card.dataset.id = char.id;

    // Mini canvas preview
    const preview = document.createElement('canvas');
    preview.width = 48;
    preview.height = 64;
    preview.className = 'char-preview';
    const pctx = preview.getContext('2d');
    drawCharacter(pctx, char, 24, 40, 1, 'idle', 0, 0.7);

    card.appendChild(preview);

    const nameEl = document.createElement('div');
    nameEl.className = 'char-name';
    nameEl.textContent = char.name;
    card.appendChild(nameEl);

    const stats = document.createElement('div');
    stats.className = 'char-stats';
    stats.textContent = `F${char.strength} V${char.speed} D${char.defense}`;
    card.appendChild(stats);

    card.addEventListener('click', () => {
      document.querySelectorAll('.char-card').forEach(c => c.classList.remove('selected'));
      card.classList.add('selected');
      selectedChar = char.id;
      socket.emit('selectCharacter', char.id);
      document.getElementById('btnReady').disabled = false;
      document.getElementById('lobbyStatus').textContent = `Selecionado: ${char.name}`;
    });

    grid.appendChild(card);
  });
}

document.getElementById('btnReady').addEventListener('click', () => {
  if (selectedChar !== null) {
    socket.emit('playerReady');
    document.getElementById('btnReady').disabled = true;
    document.getElementById('lobbyStatus').textContent = 'Aguardando oponente...';
  }
});

// ===== SOCKET EVENTS =====
socket.on('connect', () => {
  myId = socket.id;
  console.log('Conectado:', myId);
});

socket.on('roomCreated', ({ code, players }) => {
  currentRoom = code;
  document.getElementById('currentCode').textContent = code;
  updateLobbyPlayers(players);
  buildCharacterGrid();
  showScreen('lobby');
});

socket.on('joinedRoom', ({ code, players }) => {
  currentRoom = code;
  document.getElementById('currentCode').textContent = code;
  updateLobbyPlayers(players);
  buildCharacterGrid();
  showScreen('lobby');
});

socket.on('playerJoined', ({ players }) => {
  updateLobbyPlayers(players);
});

socket.on('characterSelected', ({ players }) => {
  updateLobbyPlayers(players);
});

socket.on('playerReadyUpdate', ({ players }) => {
  updateLobbyPlayers(players);
});

socket.on('startFight', (state) => {
  gameState = state;
  isFighting = true;
  localPlayer = gameState.players.find(p => p.id === myId);
  opponent = gameState.players.find(p => p.id !== myId);

  document.getElementById('name1').textContent = gameState.players[0].name;
  document.getElementById('name2').textContent = gameState.players[1].name;

  showScreen('fight');
  showMessage('FIGHT!', 1200);
  requestAnimationFrame(gameLoop);
});

socket.on('opponentInput', ({ id, input: oppInput }) => {
  if (opponent && opponent.id === id) {
    opponent.input = oppInput;
  }
});

socket.on('stateUpdate', (state) => {
  // Sincronização leve
  if (gameState) {
    gameState.timer = state.timer;
  }
});

socket.on('hitConfirmed', (data) => {
  // Feedback visual de hit
  showMessage(data.perfect ? 'PERFECT BLOCK!' : 'HIT!', 600);
});

socket.on('roundEnded', ({ winnerId, scores }) => {
  isFighting = false;
  const won = winnerId === myId;
  showMessage(won ? 'VOCÊ VENCEU O ROUND!' : 'ROUND PERDIDO', 2000);

  setTimeout(() => {
    if (scores[0] >= 2 || scores[1] >= 2) {
      document.getElementById('resultText').textContent = won ? 'VITÓRIA!' : 'DERROTA';
      showScreen('result');
    } else {
      // Próximo round (simplificado - reinicia)
      location.reload(); // Por enquanto
    }
  }, 2200);
});

socket.on('error', (msg) => {
  alert(msg);
});

socket.on('playerLeft', () => {
  alert('Oponente saiu da sala');
  location.reload();
});

function updateLobbyPlayers(players) {
  const p1 = players[0];
  const p2 = players[1];

  const el1 = document.getElementById('player1Info');
  const el2 = document.getElementById('player2Info');

  el1.textContent = p1 ? `${p1.name}${p1.character !== null ? ' - ' + CHARACTERS[p1.character].name : ''}${p1.ready ? ' ✓' : ''}` : 'Aguardando...';
  el1.className = 'player-slot' + (p1?.ready ? ' ready' : '');

  el2.textContent = p2 ? `${p2.name}${p2.character !== null ? ' - ' + CHARACTERS[p2.character].name : ''}${p2.ready ? ' ✓' : ''}` : 'Aguardando...';
  el2.className = 'player-slot' + (p2?.ready ? ' ready' : '');
}

// ===== INPUT =====
window.addEventListener('keydown', (e) => {
  keys[e.key.toLowerCase()] = true;
  updateInput();
  e.preventDefault();
});

window.addEventListener('keyup', (e) => {
  keys[e.key.toLowerCase()] = false;
  updateInput();
});

function updateInput() {
  input.left = keys['a'] || false;
  input.right = keys['d'] || false;
  input.up = keys['w'] || false;
  input.down = keys['s'] || false;
  input.punch = keys['h'] || false;
  input.heavyPunch = keys['j'] || false;
  input.kick = keys['k'] || false;
  input.heavyKick = keys['l'] || false;

  if (isFighting && localPlayer) {
    socket.emit('playerInput', { ...input });
  }
}

// ===== GAME LOGIC =====
const GROUND_Y = 380;
const GRAVITY = 0.7;
const MOVE_SPEED = 4.2;
const JUMP_FORCE = -13;

function applyPhysics(player, dt) {
  const char = CHARACTERS[player.character];
  const speedMult = 0.7 + (char.speed / 10) * 0.6;

  // Hitstun / Blockstun
  if (player.hitstun > 0) {
    player.hitstun -= dt;
    player.state = 'hit';
    return;
  }
  if (player.blockStun > 0) {
    player.blockStun -= dt;
    player.state = 'block';
    return;
  }

  // Ataque em andamento
  if (player.attackTimer > 0) {
    player.attackTimer -= dt;
    if (player.attackTimer <= 0) {
      player.attacking = false;
      player.attackType = null;
      player.state = player.crouching ? 'crouch' : 'idle';
    }
    return; // não move enquanto ataca (exceto recovery)
  }

  // Input
  const inp = player.input || {};
  player.crouching = inp.down && player.onGround;

  // Movimento horizontal
  if (!player.crouching) {
    if (inp.left) {
      player.vx = -MOVE_SPEED * speedMult;
      player.facing = -1;
      if (player.onGround) player.state = 'walk';
    } else if (inp.right) {
      player.vx = MOVE_SPEED * speedMult;
      player.facing = 1;
      if (player.onGround) player.state = 'walk';
    } else {
      player.vx *= 0.7;
      if (Math.abs(player.vx) < 0.3) player.vx = 0;
      if (player.onGround && !player.attacking) player.state = 'idle';
    }
  } else {
    player.vx = 0;
    player.state = 'crouch';
  }

  // Pulo
  if (inp.up && player.onGround && !player.crouching) {
    player.vy = JUMP_FORCE;
    player.onGround = false;
    player.state = 'jump';
  }

  // Ataques
  if (!player.attacking && player.onGround) {
    if (inp.punch) {
      startAttack(player, player.crouching ? 'lowPunch' : 'punch', 12, 8);
    } else if (inp.heavyPunch) {
      startAttack(player, player.crouching ? 'lowHeavy' : 'heavyPunch', 22, 16);
    } else if (inp.kick) {
      startAttack(player, player.crouching ? 'sweep' : 'kick', 14, 10);
    } else if (inp.heavyKick) {
      startAttack(player, player.crouching ? 'lowHeavyKick' : 'heavyKick', 26, 18);
    }
  }

  // Física
  player.vy += GRAVITY;
  player.x += player.vx;
  player.y += player.vy;

  // Chão
  if (player.y >= GROUND_Y) {
    player.y = GROUND_Y;
    player.vy = 0;
    player.onGround = true;
  }

  // Limites da tela
  player.x = Math.max(40, Math.min(760, player.x));
}

function startAttack(player, type, duration, damage) {
  player.attacking = true;
  player.attackType = type;
  player.attackTimer = duration;
  player.damage = damage;
  player.state = type.includes('Punch') || type === 'punch' || type === 'lowPunch' || type === 'lowHeavy'
    ? (type.includes('heavy') || type === 'lowHeavy' ? 'heavyPunch' : 'punch')
    : (type.includes('heavy') || type === 'lowHeavyKick' ? 'heavyKick' : 'kick');

  // Aplica multiplicador de força do personagem
  const char = CHARACTERS[player.character];
  player.damage = Math.round(damage * (0.8 + char.strength * 0.04));
}

function checkHits() {
  if (!localPlayer || !opponent) return;

  const attacker = localPlayer.attacking ? localPlayer : (opponent.attacking ? opponent : null);
  const defender = attacker === localPlayer ? opponent : localPlayer;

  if (!attacker || attacker.attackTimer > (attacker.attackType?.includes('heavy') ? 12 : 6)) return; // só no active frames

  // Hitbox simples
  const reach = attacker.attackType?.includes('heavy') ? 55 : 42;
  const atkX = attacker.x + (attacker.facing * 20);
  const defX = defender.x;

  const dist = Math.abs(atkX - defX);
  const verticalOk = Math.abs(attacker.y - defender.y) < 50;

  if (dist < reach && verticalOk && defender.hitstun <= 0 && defender.invincible <= 0) {
    // Perfect Block check: defender moving backwards at the exact moment
    const defInput = defender.input || {};
    const movingBack = (defender.facing === 1 && defInput.left) || (defender.facing === -1 && defInput.right);

    if (movingBack && !defender.crouching) {
      // PERFECT BLOCK
      defender.blockStun = 18;
      defender.state = 'perfectBlock';
      attacker.attackTimer = 8; // recovery longer
      defender.hp -= Math.max(1, Math.floor(attacker.damage * 0.15)); // quase zero dano

      socket.emit('hitConfirm', { perfect: true, attacker: attacker.id });
      showMessage('PERFECT BLOCK!', 700);
    } else if (defender.crouching && (attacker.attackType === 'punch' || attacker.attackType === 'heavyPunch')) {
      // Low profile - high attacks miss crouching
      return;
    } else {
      // Hit normal
      const dmg = attacker.damage;
      defender.hp = Math.max(0, defender.hp - dmg);
      defender.hitstun = 14 + (attacker.attackType?.includes('heavy') ? 8 : 0);
      defender.vx = attacker.facing * (6 + dmg * 0.15);
      defender.vy = -3;
      defender.onGround = false;
      defender.state = 'hit';

      socket.emit('hitConfirm', { perfect: false, attacker: attacker.id, damage: dmg });
    }

    // Evita multi-hit no mesmo ataque
    attacker.attackTimer = Math.min(attacker.attackTimer, 4);
  }
}

// ===== RENDER =====
let frameCount = 0;

function drawBackground() {
  // Céu
  const grad = ctx.createLinearGradient(0, 0, 0, 450);
  grad.addColorStop(0, '#0f0c29');
  grad.addColorStop(0.5, '#302b63');
  grad.addColorStop(1, '#24243e');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 800, 450);

  // Estrelas
  ctx.fillStyle = '#fff';
  for (let i = 0; i < 40; i++) {
    const sx = (i * 97) % 800;
    const sy = (i * 53) % 200;
    ctx.fillRect(sx, sy, 2, 2);
  }

  // Chão
  ctx.fillStyle = '#1a1a2e';
  ctx.fillRect(0, 400, 800, 50);

  // Linha do chão
  ctx.fillStyle = '#00ffc8';
  ctx.fillRect(0, 398, 800, 3);

  // Plataforma detalhe
  ctx.fillStyle = '#16213e';
  for (let i = 0; i < 20; i++) {
    ctx.fillRect(i * 40, 410, 30, 8);
  }
}

function gameLoop() {
  if (!isFighting || !gameState) return;

  frameCount++;

  // Aplica física localmente (client-side prediction)
  applyPhysics(localPlayer, 1);
  if (opponent) applyPhysics(opponent, 1);

  // Checa hits (principalmente do local)
  checkHits();

  // Atualiza HUD
  const p1 = gameState.players[0];
  const p2 = gameState.players[1];
  document.getElementById('hp1').style.width = Math.max(0, p1.hp) + '%';
  document.getElementById('hp2').style.width = Math.max(0, p2.hp) + '%';

  // Timer
  if (frameCount % 60 === 0 && gameState.timer > 0) {
    gameState.timer--;
    document.getElementById('timer').textContent = gameState.timer;
  }

  // Vitória por KO ou tempo
  if (p1.hp <= 0 || p2.hp <= 0 || gameState.timer <= 0) {
    const winner = p1.hp > p2.hp ? p1.id : (p2.hp > p1.hp ? p2.id : null);
    if (winner) {
      socket.emit('roundEnd', winner);
      isFighting = false;
    }
  }

  // Render
  drawBackground();

  // Desenha personagens
  gameState.players.forEach(p => {
    const char = CHARACTERS[p.character];
    drawCharacter(ctx, char, p.x, p.y, p.facing, p.state, frameCount);
  });

  // Debug hitboxes (opcional)
  // ctx.strokeStyle = 'red';
  // ...

  requestAnimationFrame(gameLoop);
}

// ===== RESULT BUTTONS =====
document.getElementById('btnMenu').addEventListener('click', () => {
  location.reload();
});

document.getElementById('btnRematch').addEventListener('click', () => {
  location.reload();
});

// Inicia na tela de menu
showScreen('menu');
