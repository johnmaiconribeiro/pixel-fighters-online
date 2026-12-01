# Pixel Fighters Online

Jogo de luta 2D online em estilo **pixel art** com salas, 10 personagens, controles completos e mecânicas clássicas de luta.

## Como jogar

### Controles
- **W A S D** → Movimentação (W = pular, S = agachar)
- **H** = Soco leve
- **J** = Soco pesado (mais lento, mais dano)
- **K** = Chute leve
- **L** = Chute pesado (mais lento)
- **S (agachado)** muda os ataques para versões baixas
- **Andar para trás** no momento exato do golpe do adversário = **Perfect Block** (reduz muito o dano + janela de counter)

### Como rodar localmente

1. Instale as dependências:
```bash
npm install
```

2. Inicie o servidor:
```bash
node server.js
```

3. Abra no navegador:
```
http://localhost:3000
```

4. Crie uma sala ou entre com o código de 6 dígitos.

### Deploy
Você pode hospedar o servidor no Render, Railway, Fly.io ou qualquer serviço Node.js.

## Personagens

10 personagens únicos (5 masculinos + 5 femininos) com stats diferentes:

| Nome          | Tipo     | Força | Velocidade | Defesa |
|---------------|----------|-------|------------|--------|
| Blade         | Masculino| 8     | 7          | 6      |
| Raven         | Feminino | 7     | 9          | 5      |
| Titan         | Masculino| 10    | 4          | 9      |
| Luna          | Feminino | 6     | 8          | 7      |
| Shadow        | Masculino| 7     | 8          | 6      |
| Nova          | Feminino | 8     | 7          | 6      |
| Iron          | Masculino| 9     | 5          | 8      |
| Vixen         | Feminino | 7     | 8          | 6      |
| Rex           | Masculino| 8     | 6          | 7      |
| Aurora        | Feminino | 6     | 9          | 5      |

## Mecânicas

- Sistema de salas com código
- 1v1 em tempo real
- Hitstun + Knockback
- Perfect Block
- Ataques baixos ao agachar
- Barras de vida + Timer
- Round system (melhor de 3)

## Tecnologias

- HTML5 Canvas
- Socket.io (multiplayer)
- Node.js + Express
- Vanilla JS

---
Feito com ❤️ para a comunidade de jogos indie.
