// 10 personagens com cores e stats diferentes
const CHARACTERS = [
  {
    id: 0,
    name: "Blade",
    gender: "M",
    color: "#4a90d9",
    accent: "#1a4a8a",
    strength: 8,
    speed: 7,
    defense: 6,
    description: "Espadachim ágil"
  },
  {
    id: 1,
    name: "Raven",
    gender: "F",
    color: "#9b59b6",
    accent: "#5e2a7a",
    strength: 7,
    speed: 9,
    defense: 5,
    description: "Assassina veloz"
  },
  {
    id: 2,
    name: "Titan",
    gender: "M",
    color: "#e74c3c",
    accent: "#8b1a1a",
    strength: 10,
    speed: 4,
    defense: 9,
    description: "Tanque poderoso"
  },
  {
    id: 3,
    name: "Luna",
    gender: "F",
    color: "#f1c40f",
    accent: "#b7950b",
    strength: 6,
    speed: 8,
    defense: 7,
    description: "Guerreira lunar"
  },
  {
    id: 4,
    name: "Shadow",
    gender: "M",
    color: "#2c3e50",
    accent: "#1a252f",
    strength: 7,
    speed: 8,
    defense: 6,
    description: "Ninja das sombras"
  },
  {
    id: 5,
    name: "Nova",
    gender: "F",
    color: "#e91e63",
    accent: "#ad1457",
    strength: 8,
    speed: 7,
    defense: 6,
    description: "Lutadora explosiva"
  },
  {
    id: 6,
    name: "Iron",
    gender: "M",
    color: "#7f8c8d",
    accent: "#4a5556",
    strength: 9,
    speed: 5,
    defense: 8,
    description: "Guerreiro de aço"
  },
  {
    id: 7,
    name: "Vixen",
    gender: "F",
    color: "#ff6b35",
    accent: "#c4451a",
    strength: 7,
    speed: 8,
    defense: 6,
    description: "Caçadora feroz"
  },
  {
    id: 8,
    name: "Rex",
    gender: "M",
    color: "#27ae60",
    accent: "#1e8449",
    strength: 8,
    speed: 6,
    defense: 7,
    description: "Soldado veterano"
  },
  {
    id: 9,
    name: "Aurora",
    gender: "F",
    color: "#00bcd4",
    accent: "#00838f",
    strength: 6,
    speed: 9,
    defense: 5,
    description: "Velocista cósmica"
  }
];

// Função para desenhar personagem em pixel art simples (canvas)
function drawCharacter(ctx, char, x, y, facing = 1, state = "idle", frame = 0, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing * scale, scale);

  const bodyColor = char.color;
  const accent = char.accent;

  // Sombra
  ctx.fillStyle = "rgba(0,0,0,0.3)";
  ctx.fillRect(-18, 58, 36, 8);

  // Pernas
  ctx.fillStyle = accent;
  if (state === "crouch") {
    ctx.fillRect(-12, 30, 10, 28);
    ctx.fillRect(2, 30, 10, 28);
  } else if (state === "walk") {
    const legOffset = Math.sin(frame * 0.4) * 6;
    ctx.fillRect(-12, 28 + legOffset, 10, 32 - legOffset);
    ctx.fillRect(2, 28 - legOffset, 10, 32 + legOffset);
  } else {
    ctx.fillRect(-12, 28, 10, 32);
    ctx.fillRect(2, 28, 10, 32);
  }

  // Corpo
  ctx.fillStyle = bodyColor;
  if (state === "crouch") {
    ctx.fillRect(-16, 8, 32, 28);
  } else {
    ctx.fillRect(-16, 0, 32, 36);
  }

  // Cabeça
  ctx.fillStyle = "#f5d0a9";
  const headY = state === "crouch" ? -8 : -20;
  ctx.fillRect(-12, headY, 24, 22);

  // Cabelo / detalhes por gênero
  ctx.fillStyle = accent;
  if (char.gender === "F") {
    // Cabelo longo
    ctx.fillRect(-14, headY - 4, 28, 10);
    ctx.fillRect(-16, headY + 6, 6, 18);
    ctx.fillRect(10, headY + 6, 6, 18);
  } else {
    // Cabelo curto
    ctx.fillRect(-12, headY - 6, 24, 10);
  }

  // Olhos
  ctx.fillStyle = "#111";
  ctx.fillRect(-6, headY + 8, 4, 4);
  ctx.fillRect(4, headY + 8, 4, 4);

  // Braços / ataques
  ctx.fillStyle = bodyColor;
  if (state === "punch" || state === "heavyPunch") {
    const reach = state === "heavyPunch" ? 42 : 34;
    ctx.fillRect(10, 8, reach, 10);
    // Punho
    ctx.fillStyle = accent;
    ctx.fillRect(10 + reach - 8, 4, 12, 18);
  } else if (state === "kick" || state === "heavyKick") {
    const reach = state === "heavyKick" ? 38 : 30;
    ctx.fillRect(8, 30, reach, 12);
    ctx.fillStyle = accent;
    ctx.fillRect(8 + reach - 6, 26, 14, 20);
  } else if (state === "crouch") {
    ctx.fillRect(-22, 14, 12, 16);
    ctx.fillRect(10, 14, 12, 16);
  } else {
    // Braços normais
    ctx.fillRect(-22, 6, 10, 24);
    ctx.fillRect(12, 6, 10, 24);
  }

  // Perfect Block visual
  if (state === "perfectBlock") {
    ctx.strokeStyle = "#00ffc8";
    ctx.lineWidth = 3;
    ctx.strokeRect(-20, -25, 40, 90);
  }

  ctx.restore();
}
