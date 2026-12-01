# Pixel Fighters Online

Jogo de luta 2D em **pixel art** que roda **direto no navegador** (GitHub Pages).

## Jogar agora

1. Vá em **Settings → Pages** do repositório
2. Em **Source** escolha **Deploy from a branch**
3. Branch: `main` / folder: `/ (root)`
4. Salve e aguarde 1 minuto
5. Abra: `https://johnmaiconribeiro.github.io/pixel-fighters-online/`

Ou teste localmente abrindo o `index.html` (alguns recursos de online precisam de servidor local simples).

## Modos de jogo

| Modo | Descrição |
|------|-----------|
| **1 Jogador** | Você vs CPU |
| **2 Jogadores (mesmo PC)** | Dois controles no mesmo teclado |
| **Online** | Peer-to-peer com PeerJS (experimental) |

### Controles Player 1
- **W A S D** → mover / pular / agachar
- **H** Soco leve
- **J** Soco pesado
- **K** Chute leve
- **L** Chute pesado

### Controles Player 2 (modo local)
- **Setas** → mover
- **U I O P** → ataques

### Mecânicas
- **S (agachar)** muda os ataques para versões baixas (sweep etc.)
- **Andar para trás** no momento do golpe = **Perfect Block** (quase zero dano)
- Hitstun, knockback, screen shake, partículas, combo counter
- Melhor de 3 rounds

## 10 Personagens

Blade, Raven, Titan, Luna, Shadow, Nova, Iron, Vixen, Rex, Aurora  
(cada um com stats de Força / Velocidade / Defesa diferentes)

## Como rodar com servidor (opcional - multiplayer mais estável)

```bash
npm install
node server.js
```
Abra `http://localhost:3000`

## Tecnologias

- HTML5 Canvas
- Vanilla JavaScript
- PeerJS (WebRTC) para online
- Sem build step – abre e joga

---

Feito para rodar direto no GitHub Pages.
