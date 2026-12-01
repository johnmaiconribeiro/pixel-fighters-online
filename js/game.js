// =====================================================
// PIXEL FIGHTERS — Street Fighter / Tekken Style Engine
// =====================================================
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
ctx.imageSmoothingEnabled = false;

const screens = { menu: document.getElementById('menu'), lobby: document.getElementById('lobby'), fight: document.getElementById('fight'), result: document.getElementById('result') };
function showScreen(n){ Object.values(screens).forEach(s=>s.classList.remove('active')); screens[n].classList.add('active'); }
function showMessage(t,ms=1200){ const el=document.getElementById('message'); el.textContent=t; el.classList.add('show'); clearTimeout(el._t); el._t=setTimeout(()=>el.classList.remove('show'),ms); }

let mode=null,myCharId=null,oppCharId=null,isHost=false,peer=null,conn=null,roomCode=null;
let game=null,animId=null,keys={},frame=0,lastTime=0;

window.addEventListener('keydown',e=>{ const k=e.key.toLowerCase(); keys[k]=true; if(['w','a','s','d','h','j','k','l','arrowup','arrowdown','arrowleft','arrowright','u','i','o','p',' '].includes(k)) e.preventDefault(); });
window.addEventListener('keyup',e=>{ keys[e.key.toLowerCase()]=false; });

function getInput(i){
  if(mode==='local2p'){
    if(i===0) return {left:!!keys['a'],right:!!keys['d'],up:!!keys['w'],down:!!keys['s'],punch:!!keys['h'],heavy:!!keys['j'],kick:!!keys['k'],heavyKick:!!keys['l'],dash:!!keys[' '],fireball:!!keys['h']&&!!keys['j'],dp:!!keys['w']&&!!keys['j'],super:!!keys['j']&&!!keys['l']};
    return {left:!!keys['arrowleft'],right:!!keys['arrowright'],up:!!keys['arrowup'],down:!!keys['arrowdown'],punch:!!keys['u'],heavy:!!keys['i'],kick:!!keys['o'],heavyKick:!!keys['p'],dash:false,fireball:!!keys['u']&&!!keys['i'],dp:!!keys['arrowup']&&!!keys['i'],super:!!keys['i']&&!!keys['p']};
  }
  return {left:!!keys['a'],right:!!keys['d'],up:!!keys['w'],down:!!keys['s'],punch:!!keys['h'],heavy:!!keys['j'],kick:!!keys['k'],heavyKick:!!keys['l'],dash:!!keys[' '],fireball:!!keys['h']&&!!keys['j'],dp:!!keys['w']&&!!keys['j'],super:!!keys['j']&&!!keys['l']};
}

document.getElementById('btnLocal').onclick=()=>startMode('cpu');
document.getElementById('btnLocal2P').onclick=()=>startMode('local2p');
document.getElementById('btnCreate').onclick=()=>startOnline(true);
document.getElementById('btnJoin').onclick=()=>{ const c=document.getElementById('roomCode').value.trim().toUpperCase(); if(c.length>=4) startOnline(false,c); };
document.getElementById('btnReady').onclick=()=>{
  if(myCharId===null) return;
  document.getElementById('btnReady').disabled=true;
  document.getElementById('lobbyStatus').textContent='Aguardando...';
  if(mode==='cpu'||mode==='local2p'){ if(mode==='cpu') oppCharId=(myCharId+3)%10; if(mode==='local2p'&&oppCharId===null) oppCharId=(myCharId+1)%10; startFight(); }
  else if(mode==='online'&&conn&&conn.open){ conn.send({type:'ready',charId:myCharId}); if(isHost&&oppCharId!==null) startFight(); }
};
document.getElementById('btnRematch').onclick=()=>location.reload();
document.getElementById('btnMenu').onclick=()=>location.reload();

function startMode(m){ mode=m; document.getElementById('lobbyMode').textContent=m==='cpu'?'1 Jogador vs CPU':m==='local2p'?'2 Jogadores':'Online'; document.getElementById('currentCode').textContent='LOCAL'; buildCharGrid(); showScreen('lobby'); updateLobbyUI(); }

function startOnline(host, joinCode){
  mode='online'; isHost=host;
  peer=new Peer({debug:0,config:{iceServers:[{urls:'stun:stun.l.google.com:19302'}]}});
  peer.on('open',id=>{ if(host){ roomCode=id.slice(0,6).toUpperCase(); document.getElementById('currentCode').textContent=roomCode; document.getElementById('lobbyMode').textContent='Online (Host)'; buildCharGrid(); showScreen('lobby'); updateLobbyUI(); } else { conn=peer.connect(joinCode,{reliable:true}); setupConnection(conn); roomCode=joinCode; document.getElementById('currentCode').textContent=joinCode; document.getElementById('lobbyMode').textContent='Conectando...'; buildCharGrid(); showScreen('lobby'); } });
  peer.on('connection',c=>{ conn=c; setupConnection(conn); document.getElementById('lobbyStatus').textContent='Oponente conectou!'; updateLobbyUI(); });
  peer.on('error',err=>{ console.error(err); alert('Erro PeerJS. Use modos locais.'); });
}
function setupConnection(c){
  c.on('open',()=>document.getElementById('lobbyStatus').textContent='Conectado!');
  c.on('data',d=>{ if(d.type==='char'){oppCharId=d.charId;updateLobbyUI();} if(d.type==='ready'){oppCharId=d.charId;updateLobbyUI();if(isHost||myCharId!==null)startFight();} if(d.type==='input'&&game) game.players[1].netInput=d.input; if(d.type==='state'&&game){ const p=game.players[1]; p.x=d.x;p.y=d.y;p.hp=d.hp;p.facing=d.facing;p.state=d.state; } });
}

function buildCharGrid(){
  const grid=document.getElementById('characterGrid'); grid.innerHTML='';
  CHARACTERS.forEach(ch=>{
    const card=document.createElement('div'); card.className='char-card';
    card.innerHTML=`<span class="char-gender">${ch.gender}</span><canvas class="char-preview" width="56" height="72"></canvas><div class="char-name">${ch.name}</div><div class="char-stats">F${ch.strength} V${ch.speed} D${ch.defense}</div>`;
    const pctx=card.querySelector('canvas').getContext('2d'); pctx.imageSmoothingEnabled=false; drawCharacter(pctx,ch,28,50,1,'idle',0,0.78);
    card.onclick=()=>{ document.querySelectorAll('.char-card').forEach(c=>c.classList.remove('selected')); card.classList.add('selected'); myCharId=ch.id; document.getElementById('btnReady').disabled=false; document.getElementById('lobbyStatus').textContent=`Selecionado: ${ch.name}`; updateLobbyUI(); if(mode==='online'&&conn&&conn.open) conn.send({type:'char',charId:myCharId}); if(mode==='local2p') oppCharId=(myCharId+1)%10; };
    grid.appendChild(card);
  });
}
function updateLobbyUI(){
  const p1=document.getElementById('player1Info'), p2=document.getElementById('player2Info'), name=document.getElementById('playerName').value||'Você';
  p1.textContent=myCharId!==null?`${name} · ${CHARACTERS[myCharId].name}`:name; p1.className='player-slot me'+(myCharId!==null?' ready':'');
  if(mode==='cpu') p2.textContent=oppCharId!==null?`CPU · ${CHARACTERS[oppCharId].name}`:'CPU';
  else if(mode==='local2p') p2.textContent=oppCharId!==null?`P2 · ${CHARACTERS[oppCharId].name}`:'Player 2';
  else p2.textContent=oppCharId!==null?`Oponente · ${CHARACTERS[oppCharId].name}`:'Aguardando...';
  p2.className='player-slot'+(oppCharId!==null?' ready':'');
}

// ===================== SF / TEKKEN COMBAT =====================
const GROUND=382, GRAVITY=0.58, FRICTION=0.82, AIR_FRIC=0.94;

const ATTACKS = {
  punch:      {dur:13,dmg:6, active:[4,9],  push:2.8, reach:44, meter:4, cancel:true},
  heavyPunch: {dur:20,dmg:12,active:[7,14], push:4.8, reach:52, meter:7, cancel:false},
  kick:       {dur:15,dmg:8, active:[5,11], push:3.5, reach:48, meter:5, cancel:true},
  heavyKick:  {dur:22,dmg:15,active:[9,16], push:5.8, reach:56, meter:8, cancel:false},
  lowPunch:   {dur:11,dmg:5, active:[3,8],  push:2.2, reach:40, meter:3, cancel:true},
  sweep:      {dur:18,dmg:10,active:[6,13], push:4.2, reach:54, meter:6, cancel:false, knockdown:true},
  lowHeavy:   {dur:18,dmg:11,active:[7,13], push:4.5, reach:48, meter:6, cancel:false},
  slide:      {dur:18,dmg:9, active:[4,13], push:5.0, reach:50, meter:5, cancel:false, knockdown:true},
  uppercut:   {dur:18,dmg:14,active:[5,11], push:1.5, reach:38, meter:8, cancel:false, launch:true},
  spinKick:   {dur:24,dmg:13,active:[8,17], push:5.5, reach:60, meter:7, cancel:false},
  diveKick:   {dur:999,dmg:11,active:[0,999],push:3.5, reach:42, meter:6, cancel:false},
  // SF specials
  fireball:   {dur:28,dmg:10, active:[10,14], push:3.0, reach:0,  meter:0, special:true, projectile:true},
  dp:         {dur:26,dmg:16, active:[4,14],  push:2.0, reach:42, meter:0, special:true, launch:true, invuln:true},
  super:      {dur:40,dmg:28, active:[14,28], push:8.0, reach:72, meter:0, special:true, launch:true}
};

function createPlayer(charId,x,facing,isCPU=false){
  return {
    charId, name:CHARACTERS[charId].name, x,y:GROUND, vx:0,vy:0, facing,
    hp:100, meter:0, maxMeter:100,
    state:'idle', onGround:true, crouching:false,
    attackTimer:0, attackType:null, damage:0, reach:44, pushForce:3,
    hitstun:0, blockStun:0, invincible:0, dashTimer:0,
    coyote:0, jumpBuffer:0, juggle:0, knockdown:0,
    combo:0, isCPU, netInput:null, lastAttackFrame:-99,
    activeWindow:[0,0], renderX:x, renderY:GROUND,
    canCancel:false, counterHit:false, specialCooldown:0
  };
}

function startFight(){
  game={
    players:[
      createPlayer(myCharId,170,1,false),
      createPlayer(oppCharId!==null?oppCharId:(myCharId+2)%10,630,-1,mode==='cpu')
    ],
    projectiles:[], particles:[],
    timer:99, scores:[0,0], round:1, over:false, shake:0, hitStop:0, intro:90
  };
  document.getElementById('name1').textContent=game.players[0].name;
  document.getElementById('name2').textContent=game.players[1].name;
  document.getElementById('roundScore').textContent='0 - 0';
  document.getElementById('timer').textContent='99';
  showScreen('fight');
  showMessage('ROUND '+game.round,900);
  setTimeout(()=>showMessage('FIGHT!',800),950);
  frame=0; lastTime=performance.now();
  if(animId) cancelAnimationFrame(animId);
  animId=requestAnimationFrame(loop);
}

function addMeter(p, amount){
  p.meter = Math.min(p.maxMeter, p.meter + amount);
}

function startAttack(p, type){
  if(p.hitstun>0||p.blockStun>0||p.dashTimer>0||p.knockdown>0) return;
  // cancel only from cancelable normals into specials
  if(p.attackTimer>0){
    if(!(p.canCancel && ATTACKS[type]?.special)) return;
  }

  const atk = ATTACKS[type];
  if(!atk) return;

  // super needs full meter
  if(type==='super' && p.meter < 100) return;
  if((type==='fireball'||type==='dp') && p.specialCooldown>0) return;

  const ch = CHARACTERS[p.charId];
  p.attackType = type;
  p.attackTimer = atk.dur;
  p.damage = Math.round(atk.dmg * (0.72 + ch.strength*0.055));
  p.state = type;
  p.lastAttackFrame = frame;
  p.activeWindow = atk.active;
  p.pushForce = atk.push;
  p.reach = atk.reach;
  p.launch = !!atk.launch;
  p.knockdownMove = !!atk.knockdown;
  p.canCancel = !!atk.cancel;
  p.counterHit = false;

  if(atk.invuln) p.invincible = 12;

  if(type==='super'){
    p.meter = 0;
    showMessage('SUPER ART!',900);
    spawnParticles(p.x, p.y-30, '#fbbf24', 20);
  }
  if(type==='fireball'||type==='dp') p.specialCooldown = 45;

  if(type==='uppercut'||type==='dp'){ p.vy=-5; p.onGround=false; }
  if(type==='slide') p.vx = p.facing*7.5;
  if(type==='diveKick'){ p.vx=p.facing*3.2; p.vy=6.5; }

  // spawn projectile
  if(atk.projectile){
    game.projectiles.push({
      x: p.x + p.facing*30,
      y: p.y - 25,
      vx: p.facing * 5.5,
      owner: p,
      dmg: p.damage,
      life: 90,
      color: CHARACTERS[p.charId].color
    });
  }
}

function approach(c,t,a){ if(c<t) return Math.min(c+a,t); if(c>t) return Math.max(c-a,t); return c; }

function applyInput(p, inp){
  if(p.hitstun>0||p.blockStun>0||p.knockdown>0) return;
  if(game.intro>0) return;

  const ch=CHARACTERS[p.charId];
  const spd=3.3+ch.speed*0.33;
  const accel=p.onGround?0.95:0.42;

  if(p.onGround) p.coyote=8; else if(p.coyote>0) p.coyote--;
  if(inp.up) p.jumpBuffer=7; else if(p.jumpBuffer>0) p.jumpBuffer--;
  if(p.specialCooldown>0) p.specialCooldown--;

  p.crouching=!!(inp.down&&p.onGround&&p.dashTimer<=0&&p.attackTimer<=0);

  if(inp.dash&&p.onGround&&p.dashTimer<=0&&p.attackTimer<=0){
    p.dashTimer=11; p.vx=p.facing*(spd*2.5); p.state='dash';
    spawnParticles(p.x-p.facing*18,p.y+22,'#00ffc8',5);
  }
  if(p.dashTimer>0){ p.dashTimer--; p.state='dash'; return; }
  if(p.attackType==='diveKick'&&p.attackTimer>0) return;
  if(p.attackTimer>0 && !p.canCancel) return;

  // movement
  if(!p.crouching && p.attackTimer<=0){
    if(inp.left){ p.vx=approach(p.vx,-spd,accel); p.facing=-1; if(p.onGround) p.state='walk'; }
    else if(inp.right){ p.vx=approach(p.vx,spd,accel); p.facing=1; if(p.onGround) p.state='walk'; }
    else { p.vx=approach(p.vx,0,p.onGround?0.75:0.14); if(p.onGround&&Math.abs(p.vx)<0.35){ p.vx=0; p.state='idle'; } }
  } else if(p.crouching){ p.vx=approach(p.vx,0,0.9); p.state='crouch'; }

  if(p.jumpBuffer>0&&p.coyote>0&&!p.crouching&&p.attackTimer<=0){
    p.vy=-12.8; p.onGround=false; p.coyote=0; p.jumpBuffer=0; p.state='jump';
    spawnParticles(p.x,p.y+50,'#fff',4);
  }
  if(!inp.up&&p.vy<-4) p.vy*=0.84;

  // ---- SPECIALS (SF style) ----
  if(inp.super){ startAttack(p,'super'); return; }
  if(inp.fireball && p.onGround){ startAttack(p,'fireball'); return; }
  if(inp.dp){ startAttack(p,'dp'); return; }

  // air
  if(!p.onGround){
    if(inp.kick||inp.heavyKick){ startAttack(p,'diveKick'); return; }
    if(inp.punch||inp.heavy){ startAttack(p,'punch'); return; }
  }

  // ground
  if(p.onGround||p.coyote>3){
    if(inp.heavy&&inp.up){ startAttack(p,'uppercut'); return; }
    if((inp.kick&&inp.heavyKick)||(inp.up&&inp.heavyKick)){ startAttack(p,'spinKick'); return; }
    if(p.crouching&&(inp.kick||inp.heavyKick)){ startAttack(p,'slide'); return; }
    if(inp.punch) startAttack(p, p.crouching?'lowPunch':'punch');
    else if(inp.heavy) startAttack(p, p.crouching?'lowHeavy':'heavyPunch');
    else if(inp.kick) startAttack(p, p.crouching?'sweep':'kick');
    else if(inp.heavyKick) startAttack(p, p.crouching?'sweep':'heavyKick');
  }
}

function physics(p){
  if(!p.onGround) p.vy+=GRAVITY;
  if(p.onGround) p.vx*=FRICTION; else p.vx*=AIR_FRIC;
  p.x+=p.vx; p.y+=p.vy;

  // wall splat (Tekken-ish)
  if(p.x<=50 || p.x>=750){
    if(Math.abs(p.vx)>4 && p.hitstun>0){
      p.vx*=-0.4; p.vy=-3; p.hitstun+=6;
      game.shake=10; spawnParticles(p.x,p.y-20,'#fbbf24',8);
    }
    p.x=Math.max(50,Math.min(750,p.x));
  }

  if(p.y>=GROUND){
    if(!p.onGround&&p.vy>3) spawnParticles(p.x,GROUND+4,'#94a3b8',5);
    p.y=GROUND; p.vy=0; p.onGround=true; p.juggle=0;
    if(p.attackType==='diveKick'){ p.attackTimer=0; p.attackType=null; }
    if(['jump','fall'].includes(p.state)) p.state='idle';
    if(p.knockdown>0){ p.knockdown--; p.state='hit'; if(p.knockdown<=0) p.state='idle'; }
  } else {
    p.onGround=false;
    if(p.vy>0&&p.state==='jump') p.state='fall';
  }

  if(p.attackTimer>0){
    p.attackTimer--;
    if(p.attackType==='diveKick'&&!p.onGround) p.attackTimer=8;
    if(p.attackTimer<=0){ p.attackType=null; p.canCancel=false; p.state=p.crouching?'crouch':'idle'; }
  }
  if(p.hitstun>0){ p.hitstun--; p.state='hit'; if(p.hitstun<=0){ p.state='idle'; p.combo=0; } }
  if(p.blockStun>0){ p.blockStun--; if(p.blockStun<=0) p.state='idle'; }
  if(p.invincible>0) p.invincible--;

  p.renderX+=(p.x-p.renderX)*0.48;
  p.renderY+=(p.y-p.renderY)*0.48;
}

function checkHit(attacker, defender){
  if(!attacker.attackType||attacker.attackTimer<=0) return;
  if(defender.hitstun>0&&!defender.juggle) return;
  if(defender.invincible>0) return;
  // juggle limit
  if(defender.juggle>3) return;

  const atk=ATTACKS[attacker.attackType];
  if(!atk||atk.projectile) return;

  if(attacker.attackType!=='diveKick'){
    const progress=atk.dur-attacker.attackTimer;
    const [a0,a1]=attacker.activeWindow||atk.active;
    if(progress<a0||progress>a1) return;
  }

  const reach=attacker.reach||atk.reach||46;
  const atkX=attacker.x+attacker.facing*28;
  if(Math.abs(atkX-defender.x)>reach||Math.abs(attacker.y-defender.y)>64) return;

  const lows=['lowPunch','sweep','lowHeavy','slide','diveKick'];
  if(defender.crouching && !lows.includes(attacker.attackType) && !['uppercut','dp','spinKick','super'].includes(attacker.attackType)){
    if(['punch','heavyPunch','kick','heavyKick'].includes(attacker.attackType)) return;
  }

  const defInp=defender.isCPU?cpuThink(defender):(mode==='local2p'?getInput(1):(defender.netInput||getInput(0)));
  const movingBack=(defender.facing===1&&defInp.left)||(defender.facing===-1&&defInp.right);
  const isBlocking=movingBack&&defender.onGround&&!defender.crouching;

  // CHIP DAMAGE on block (SF style)
  if(isBlocking && attacker.attackType!=='super'){
    const chip=Math.max(1, Math.floor(attacker.damage*0.12));
    defender.hp=Math.max(0,defender.hp-chip);
    defender.blockStun=atk.special?14:10;
    defender.state=movingBack?'perfectBlock':'block';
    attacker.attackTimer=Math.min(attacker.attackTimer,6);
    addMeter(defender,3); addMeter(attacker,2);
    if(movingBack){ showMessage('PERFECT BLOCK!',500); spawnParticles(defender.x,defender.y-18,'#00ffc8',8); }
    else spawnParticles(defender.x,defender.y-18,'#94a3b8',5);
    game.shake=3; return;
  }

  // COUNTER HIT — opponent was attacking
  const isCounter = defender.attackTimer>0;
  let dmg=attacker.damage;
  if(isCounter){ dmg=Math.round(dmg*1.35); showMessage('COUNTER!',500); }

  const def=CHARACTERS[defender.charId].defense;
  const finalDmg=Math.max(3, Math.round(dmg*(1-def*0.03)));

  defender.hp=Math.max(0,defender.hp-finalDmg);
  defender.hitstun=10+(atk.special||isCounter?8:0)+(attacker.launch?4:0);
  defender.vx=attacker.facing*(attacker.pushForce||4)*(isCounter?1.3:1);
  defender.vy=attacker.launch?-9.5:(isCounter?-4:-2.5);
  defender.onGround=false;
  defender.state='hit';
  defender.combo=(defender.combo||0)+1;
  defender.invincible=2;
  defender.attackTimer=0; defender.attackType=null;

  if(attacker.launch||isCounter) defender.juggle=(defender.juggle||0)+1;
  if(attacker.knockdownMove) defender.knockdown=28;

  attacker.attackTimer=Math.min(attacker.attackTimer,5);
  attacker.canCancel=!!atk.cancel; // allow special cancel on hit

  addMeter(attacker, atk.meter||5);
  addMeter(defender, 2);

  game.shake=7+finalDmg*0.35;
  game.hitStop=4+(atk.special||isCounter?5:0);
  spawnParticles(defender.x,defender.y-22,'#ff4466',12);
  if(atk.special) spawnParticles(defender.x,defender.y-10,CHARACTERS[attacker.charId].color,16);

  if(defender.combo>1){
    const ct=document.getElementById('comboText');
    ct.textContent=defender.combo+' HIT'+(defender.combo>1?'S':'')+'!';
    ct.classList.add('show'); clearTimeout(ct._t); ct._t=setTimeout(()=>ct.classList.remove('show'),800);
  }
}

function updateProjectiles(){
  game.projectiles=game.projectiles.filter(pr=>{
    pr.x+=pr.vx; pr.life--;
    // hit check
    for(const p of game.players){
      if(p===pr.owner) continue;
      if(p.invincible>0) continue;
      if(Math.abs(pr.x-p.x)<28 && Math.abs(pr.y-(p.y-20))<35){
        // block?
        const inp=p.isCPU?cpuThink(p):(mode==='local2p'?getInput(1):(p.netInput||getInput(0)));
        const back=(p.facing===1&&inp.left)||(p.facing===-1&&inp.right);
        if(back&&p.onGround){
          p.hp=Math.max(0,p.hp-Math.max(1,Math.floor(pr.dmg*0.15)));
          p.blockStun=12; p.state='block';
          addMeter(p,2); spawnParticles(pr.x,pr.y,'#94a3b8',6);
        } else {
          p.hp=Math.max(0,p.hp-pr.dmg);
          p.hitstun=14; p.vx=Math.sign(pr.vx)*4; p.vy=-3; p.onGround=false; p.state='hit';
          p.combo=(p.combo||0)+1; p.attackTimer=0;
          addMeter(pr.owner,6); game.shake=8; game.hitStop=4;
          spawnParticles(pr.x,pr.y,'#ff4466',10);
        }
        return false; // destroy projectile
      }
    }
    // projectile clash
    for(const other of game.projectiles){
      if(other===pr||other.owner===pr.owner) continue;
      if(Math.abs(pr.x-other.x)<20){ other.life=0; spawnParticles(pr.x,pr.y,'#fff',8); return false; }
    }
    return pr.life>0 && pr.x>-20 && pr.x<820;
  });
}

function cpuThink(p){
  const me=game.players[0], dx=me.x-p.x, dist=Math.abs(dx);
  const inp={left:false,right:false,up:false,down:false,punch:false,heavy:false,kick:false,heavyKick:false,dash:false,fireball:false,dp:false,super:false};
  if(p.hitstun>0||p.attackTimer>0||p.knockdown>0) return inp;
  if(dist>120){ if(dx>0)inp.right=true; else inp.left=true; if(Math.random()<0.02)inp.dash=true; if(Math.random()<0.03)inp.fireball=true; }
  else if(dist<55&&Math.random()<0.28){ if(dx>0)inp.left=true; else inp.right=true; }
  if(dist<100&&Math.random()<0.09){
    const r=Math.random();
    if(r<0.2)inp.punch=true; else if(r<0.35)inp.kick=true; else if(r<0.48)inp.heavy=true;
    else if(r<0.6)inp.heavyKick=true; else if(r<0.72){inp.up=true;inp.heavy=true;}
    else if(r<0.82)inp.fireball=true; else if(r<0.9)inp.dp=true;
    else if(p.meter>=100)inp.super=true; else inp.spinKick=true;
  }
  if(!p.onGround&&Math.random()<0.12)inp.kick=true;
  if(Math.random()<0.008)inp.up=true; if(Math.random()<0.01)inp.down=true;
  if(me.attackTimer>0&&dist<90&&Math.random()<0.5){ if(dx>0)inp.left=true; else inp.right=true; }
  return inp;
}

function spawnParticles(x,y,color,n){
  for(let i=0;i<n;i++) game.particles.push({x,y,vx:(Math.random()-0.5)*10,vy:(Math.random()-0.5)*10-3,life:16+Math.random()*14,color,size:2+Math.random()*3.5});
}

function loop(ts){
  if(!game||game.over) return;
  lastTime=ts; frame++;
  if(game.intro>0) game.intro--;

  if(game.hitStop>0){ game.hitStop--; render(); animId=requestAnimationFrame(loop); return; }

  const p1=game.players[0], p2=game.players[1];
  if(game.intro<=0){
    const inp1=getInput(0);
    const inp2=mode==='local2p'?getInput(1):mode==='cpu'?cpuThink(p2):(p2.netInput||{left:0,right:0,up:0,down:0,punch:0,heavy:0,kick:0,heavyKick:0,dash:0,fireball:0,dp:0,super:0});
    applyInput(p1,inp1); applyInput(p2,inp2);
  }
  physics(p1); physics(p2);
  checkHit(p1,p2); checkHit(p2,p1);
  updateProjectiles();

  if(mode==='online'&&conn&&conn.open&&frame%2===0){
    conn.send({type:'input',input:getInput(0)});
    conn.send({type:'state',x:p1.x,y:p1.y,hp:p1.hp,facing:p1.facing,state:p1.state});
  }

  if(game.intro<=0 && frame%60===0 && game.timer>0){ game.timer--; document.getElementById('timer').textContent=game.timer; }

  if(p1.hp<=0||p2.hp<=0||game.timer<=0){
    game.over=true;
    const winner=p1.hp>p2.hp?0:(p2.hp>p1.hp?1:-1);
    setTimeout(()=>endRound(winner),600);
  }

  game.particles=game.particles.filter(pt=>{ pt.x+=pt.vx; pt.y+=pt.vy; pt.vy+=0.18; pt.life--; return pt.life>0; });
  if(game.shake>0) game.shake*=0.78;

  // HUD meters
  document.getElementById('meter1').style.width=p1.meter+'%';
  document.getElementById('meter2').style.width=p2.meter+'%';

  render();
  animId=requestAnimationFrame(loop);
}

function endRound(winner){
  if(winner===0) game.scores[0]++; else if(winner===1) game.scores[1]++;
  document.getElementById('roundScore').textContent=`${game.scores[0]} - ${game.scores[1]}`;
  if(game.scores[0]>=2||game.scores[1]>=2){
    const won=game.scores[0]>game.scores[1];
    document.getElementById('resultText').textContent=won?'K.O. WIN':'K.O. LOSE';
    document.getElementById('resultSub').textContent=`${game.scores[0]} - ${game.scores[1]}`;
    showScreen('result');
  } else {
    showMessage(winner===0?'YOU WIN':'YOU LOSE',1500);
    setTimeout(()=>{
      game.players.forEach((p,i)=>{ p.hp=100; p.meter=Math.min(50,p.meter); p.x=i===0?170:630; p.y=GROUND; p.vx=0; p.vy=0; p.hitstun=0; p.blockStun=0; p.attackTimer=0; p.state='idle'; p.renderX=p.x; p.renderY=p.y; p.facing=i===0?1:-1; p.knockdown=0; p.juggle=0; p.combo=0; });
      game.projectiles=[]; game.timer=99; game.over=false; game.round++; game.intro=70;
      document.getElementById('timer').textContent='99';
      showMessage('ROUND '+game.round,800);
      setTimeout(()=>showMessage('FIGHT!',700),850);
      lastTime=performance.now(); animId=requestAnimationFrame(loop);
    },1800);
  }
}

function render(){
  const sk=game.shake, sx=sk?(Math.random()-0.5)*sk:0, sy=sk?(Math.random()-0.5)*sk:0;
  ctx.save(); ctx.translate(sx,sy);

  const g=ctx.createLinearGradient(0,0,0,450);
  g.addColorStop(0,'#05051a'); g.addColorStop(0.4,'#0f0c2e'); g.addColorStop(0.75,'#1a1040'); g.addColorStop(1,'#0d0d22');
  ctx.fillStyle=g; ctx.fillRect(-10,-10,820,470);

  ctx.fillStyle='#e2e8f0'; ctx.beginPath(); ctx.arc(680,70,28,0,Math.PI*2); ctx.fill();
  ctx.fillStyle='#05051a'; ctx.beginPath(); ctx.arc(692,62,22,0,Math.PI*2); ctx.fill();

  ctx.fillStyle='#e2e8f0';
  for(let i=0;i<55;i++){ const x=((i*97)+frame*0.01)%820-10,y=(i*37)%230; ctx.globalAlpha=0.2+(i%5)*0.12; ctx.fillRect(x,y,i%7===0?2.5:1.5,i%7===0?2.5:1.5); }
  ctx.globalAlpha=1;

  ctx.fillStyle='#08081a';
  for(let i=0;i<14;i++){ const bx=i*62-30,bh=50+((i*41)%90); ctx.fillRect(bx,400-bh,48,bh); }
  ctx.fillStyle='#0c0c20';
  for(let i=0;i<10;i++){ const bx=i*85-20,bh=30+((i*53)%55); ctx.fillRect(bx,400-bh,70,bh); }

  ctx.fillStyle='#0f0f24'; ctx.fillRect(0,400,800,50);
  ctx.fillStyle='#00ffc8'; ctx.shadowColor='#00ffc8'; ctx.shadowBlur=12; ctx.fillRect(0,397,800,3); ctx.shadowBlur=0;
  ctx.fillStyle='#16162e'; for(let i=0;i<28;i++) ctx.fillRect(i*30,412,22,5);

  // projectiles (hadoken style)
  game.projectiles.forEach(pr=>{
    ctx.fillStyle=pr.color;
    ctx.shadowColor=pr.color; ctx.shadowBlur=12;
    ctx.beginPath(); ctx.arc(pr.x, pr.y, 12, 0, Math.PI*2); ctx.fill();
    ctx.fillStyle='#fff'; ctx.beginPath(); ctx.arc(pr.x-pr.vx*0.3, pr.y, 5, 0, Math.PI*2); ctx.fill();
    ctx.shadowBlur=0;
  });

  game.players.forEach(p=> drawCharacter(ctx, CHARACTERS[p.charId], p.renderX, p.renderY, p.facing, p.state, frame));

  game.particles.forEach(pt=>{ ctx.globalAlpha=Math.min(1,pt.life/12); ctx.fillStyle=pt.color; ctx.fillRect(pt.x,pt.y,pt.size,pt.size); });
  ctx.globalAlpha=1; ctx.restore();

  const p1=game.players[0],p2=game.players[1];
  document.getElementById('hp1').style.width=p1.hp+'%';
  document.getElementById('hp2').style.width=p2.hp+'%';
  document.getElementById('hp1dmg').style.width=p1.hp+'%';
  document.getElementById('hp2dmg').style.width=p2.hp+'%';
}

showScreen('menu');
