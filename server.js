const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static(path.join(__dirname, 'public')));

const rooms = new Map(); // roomCode -> { players: [], state: {} }

function generateRoomCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

io.on('connection', (socket) => {
  console.log('Jogador conectado:', socket.id);

  socket.on('createRoom', (playerName) => {
    let code;
    do {
      code = generateRoomCode();
    } while (rooms.has(code));

    rooms.set(code, {
      players: [{
        id: socket.id,
        name: playerName || 'Player 1',
        character: null,
        ready: false
      }],
      state: 'waiting'
    });

    socket.join(code);
    socket.roomCode = code;
    socket.emit('roomCreated', { code, players: rooms.get(code).players });
    console.log(`Sala criada: ${code}`);
  });

  socket.on('joinRoom', ({ code, playerName }) => {
    code = code.toUpperCase();
    const room = rooms.get(code);

    if (!room) {
      socket.emit('error', 'Sala não encontrada');
      return;
    }
    if (room.players.length >= 2) {
      socket.emit('error', 'Sala cheia');
      return;
    }

    room.players.push({
      id: socket.id,
      name: playerName || 'Player 2',
      character: null,
      ready: false
    });

    socket.join(code);
    socket.roomCode = code;

    io.to(code).emit('playerJoined', { players: room.players });
    socket.emit('joinedRoom', { code, players: room.players });
  });

  socket.on('selectCharacter', (characterId) => {
    const room = rooms.get(socket.roomCode);
    if (!room) return;

    const player = room.players.find(p => p.id === socket.id);
    if (player) {
      player.character = characterId;
      io.to(socket.roomCode).emit('characterSelected', { players: room.players });
    }
  });

  socket.on('playerReady', () => {
    const room = rooms.get(socket.roomCode);
    if (!room) return;

    const player = room.players.find(p => p.id === socket.id);
    if (player) {
      player.ready = true;
      io.to(socket.roomCode).emit('playerReadyUpdate', { players: room.players });

      if (room.players.length === 2 && room.players.every(p => p.ready && p.character !== null)) {
        room.state = 'fighting';
        // Inicializa estado do jogo
        const gameState = {
          players: room.players.map((p, i) => ({
            id: p.id,
            name: p.name,
            character: p.character,
            x: i === 0 ? 150 : 650,
            y: 380,
            facing: i === 0 ? 1 : -1,
            hp: 100,
            state: 'idle',
            vx: 0,
            vy: 0,
            onGround: true,
            crouching: false,
            attacking: false,
            attackType: null,
            attackTimer: 0,
            hitstun: 0,
            blockStun: 0,
            invincible: 0,
            combo: 0
          })),
          timer: 99,
          round: 1,
          scores: [0, 0]
        };

        room.gameState = gameState;
        io.to(socket.roomCode).emit('startFight', gameState);
      }
    }
  });

  // Recebe input do jogador e retransmite + aplica no estado
  socket.on('playerInput', (input) => {
    const room = rooms.get(socket.roomCode);
    if (!room || room.state !== 'fighting' || !room.gameState) return;

    const player = room.gameState.players.find(p => p.id === socket.id);
    if (!player) return;

    // Atualiza input do jogador
    player.input = input;

    // Retransmite para o outro jogador (para previsão)
    socket.to(socket.roomCode).emit('opponentInput', {
      id: socket.id,
      input
    });
  });

  // Sincronização periódica do estado (servidor autoritativo simples)
  socket.on('syncState', (partial) => {
    const room = rooms.get(socket.roomCode);
    if (!room || !room.gameState) return;

    // Atualiza parcialmente (para reduzir lag)
    Object.assign(room.gameState, partial);
    socket.to(socket.roomCode).emit('stateUpdate', room.gameState);
  });

  socket.on('hitConfirm', (data) => {
    const room = rooms.get(socket.roomCode);
    if (!room || !room.gameState) return;

    io.to(socket.roomCode).emit('hitConfirmed', data);
  });

  socket.on('roundEnd', (winnerId) => {
    const room = rooms.get(socket.roomCode);
    if (!room) return;

    const winnerIndex = room.gameState.players.findIndex(p => p.id === winnerId);
    if (winnerIndex !== -1) {
      room.gameState.scores[winnerIndex]++;
    }

    io.to(socket.roomCode).emit('roundEnded', {
      winnerId,
      scores: room.gameState.scores
    });
  });

  socket.on('disconnect', () => {
    console.log('Jogador desconectou:', socket.id);
    if (socket.roomCode) {
      const room = rooms.get(socket.roomCode);
      if (room) {
        room.players = room.players.filter(p => p.id !== socket.id);
        if (room.players.length === 0) {
          rooms.delete(socket.roomCode);
        } else {
          io.to(socket.roomCode).emit('playerLeft', { players: room.players });
        }
      }
    }
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});
