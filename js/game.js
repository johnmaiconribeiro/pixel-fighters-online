// =====================================================
// PIXEL FIGHTERS 3D — Three.js + SF/Tekken combat
// =====================================================

const screens = {
  menu: document.getElementById('menu'),
  lobby: document.getElementById('lobby'),
  fight: document.getElementById('fight'),
  result: document.getElementById('result')
};
function showScreen(n){ Object.values(screens).forEach(s=>s.classList.remove('active')); screens[n].classList.add('active'); }
function showMessage(t,ms=1200){ const el=document.getElementById('message'); el.textContent=t; el.classList.add('show'); clearTimeout(el._t); el._t=setTimeout(()=>el.classList.remove('show'),ms); }

let mode=null,myCharId=null,oppCharId=null,isHost=false,peer=null,conn=null;
let game=null,animId=null,keys={},frame=0;

// Three.js
let renderer, scene, camera, fighters3d=[], projectiles3d=[], particles3d=[];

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
  peer.on('open',id=>{ if(host){ document.getElementById('currentCode').textContent=id.slice(0,6).toUpperCase(); document.getElementById('lobbyMode').textContent='Online (Host)'; buildCharGrid(); showScreen('lobby'); updateLobbyUI(); } else { conn=peer.connect(joinCode,{reliable:true}); setupConnection(conn); document.getElementById('currentCode').textContent=joinCode; buildCharGrid(); showScreen('lobby'); } });
  peer.on('connection',c=>{ conn=c; setupConnection(conn); document.getElementById('lobbyStatus').textContent='Oponente conectou!'; updateLobbyUI(); });
  peer.on('error',()=>alert('Erro PeerJS. Use modos locais.'));
}
function setupConnection(c){
  c.on('open',()=>document.getElementById('lobbyStatus').textContent='Conectado!');
  c.on('data',d=>{ if(d.type==='char'){oppCharId=d.charId;updateLobbyUI();} if(d.type==='ready'){oppCharId=d.charId;updateLobbyUI();if(isHost||myCharId!==null)startFight();} if(d.type==='input'&&game) game.players[1].netInput=d.input; });
}

function buildCharGrid(){
  const grid=document.getElementById('characterGrid'); grid.innerHTML='';
  CHARACTERS.forEach(ch=>{
    const card=document.createElement('div'); card.className='char-card';
    card.innerHTML=`<span class="char-gender">${ch.gender}</span><div class="char-swatch" style="background:${ch.color};box-shadow:0 0 12px ${ch.aura}"></div><div class="char-name">${ch.name}</div><div class="char-stats">F${ch.strength} V${ch.speed} D${ch.defense}</div>`;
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

// ===================== 3D SCENE =====================
function init3D(){
  const container=document.getElementById('game3d');
  container.innerHTML='';

  renderer=new THREE.WebGLRenderer({antialias:true});
  renderer.setSize(800,450);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio,2));
  renderer.shadowMap.enabled=true;
  container.appendChild(renderer.domElement);

  scene=new THREE.Scene();
  scene.background=new THREE.Color(0x0a0a1e);
  scene.fog=new THREE.Fog(0x0a0a1e, 12, 28);

  camera=new THREE.PerspectiveCamera(40, 800/450, 0.1, 100);
  camera.position.set(0, 2.2, 8.5);
  camera.lookAt(0, 1.2, 0);

  // Lights
  const amb=new THREE.AmbientLight(0x4466aa, 0.45);
  scene.add(amb);
  const dir=new THREE.DirectionalLight(0xffffff, 0.9);
  dir.position.set(3, 8, 5);
  dir.castShadow=true;
  scene.add(dir);
  const back=new THREE.DirectionalLight(0x6688ff, 0.3);
  back.position.set(-4, 3, -5);
  scene.add(back);
  const point=new THREE.PointLight(0x00ffc8, 0.4, 15);
  point.position.set(0, 0.5, 2);
  scene.add(point);

  // Ground
  const groundMat=new THREE.MeshStandardMaterial({color:0x12122a, roughness:0.9});
  const ground=new THREE.Mesh(new THREE.BoxGeometry(16, 0.15, 6), groundMat);
  ground.position.y=-0.08;
  ground.receiveShadow=true;
  scene.add(ground);

  // Neon edge
  const neonMat=new THREE.MeshBasicMaterial({color:0x00ffc8});
  const neon=new THREE.Mesh(new THREE.BoxGeometry(16, 0.04, 0.08), neonMat);
  neon.position.set(0, 0.02, 2.9);
  scene.add(neon);
  const neon2=neon.clone(); neon2.position.z=-2.9; scene.add(neon2);

  // Back wall / buildings
  for(let i=-4;i<=4;i++){
    const h=2+Math.abs(i%3)*1.2+Math.random()*1.5;
    const b=new THREE.Mesh(
      new THREE.BoxGeometry(1.4, h, 1.2),
      new THREE.MeshLambertMaterial({color:0x0c0c20})
    );
    b.position.set(i*1.7, h/2, -4.5);
    scene.add(b);
    // windows
    for(let wy=0;wy<Math.floor(h/0.6);wy++){
      if(Math.random()>0.4){
        const w=new THREE.Mesh(
          new THREE.BoxGeometry(0.25,0.3,0.05),
          new THREE.MeshBasicMaterial({color: Math.random()>0.5?0xfbbf24:0x334466})
        );
        w.position.set(i*1.7-0.3, 0.4+wy*0.55, -3.88);
        scene.add(w);
      }
    }
  }

  // Floor tiles detail
  for(let i=-7;i<=7;i++){
    const tile=new THREE.Mesh(
      new THREE.BoxGeometry(0.9, 0.02, 4.5),
      new THREE.MeshLambertMaterial({color: i%2===0?0x16162e:0x1a1a35})
    );
    tile.position.set(i*1.05, 0.01, 0);
    scene.add(tile);
  }
}

// Combat constants
const GROUND_Y=0, GRAVITY=0.018, FRICTION=0.82, AIR_FRIC=0.94;
const X_SCALE=0.018; // map 2d x (0-800) to 3d (-7 to 7)

const ATTACKS={
  punch:{dur:13,dmg:6,active:[4,9],push:0.08,reach:1.1,meter:4,cancel:true},
  heavyPunch:{dur:20,dmg:12,active:[7,14],push:0.14,reach:1.35,meter:7},
  kick:{dur:15,dmg:8,active:[5,11],push:0.1,reach:1.25,meter:5,cancel:true},
  heavyKick:{dur:22,dmg:15,active:[9,16],push:0.16,reach:1.45,meter:8},
  lowPunch:{dur:11,dmg:5,active:[3,8],push:0.06,reach:1.0,meter:3,cancel:true},
  sweep:{dur:18,dmg:10,active:[6,13],push:0.12,reach:1.4,meter:6,knockdown:true},
  lowHeavy:{dur:18,dmg:11,active:[7,13],push:0.12,reach:1.2,meter:6},
  slide:{dur:18,dmg:9,active:[4,13],push:0.15,reach:1.3,meter:5,knockdown:true},
  uppercut:{dur:18,dmg:14,active:[5,11],push:0.04,reach:1.0,meter:8,launch:true},
  spinKick:{dur:24,dmg:13,active:[8,17],push:0.15,reach:1.5,meter:7},
  diveKick:{dur:999,dmg:11,active:[0,999],push:0.1,reach:1.1,meter:6},
  fireball:{dur:28,dmg:10,active:[10,14],push:0.08,reach:0,special:true,projectile:true},
  dp:{dur:26,dmg:16,active:[4,14],push:0.05,reach:1.1,special:true,launch:true,invuln:true},
  super:{dur:40,dmg:28,active:[14,28],push:0.22,reach:1.8,special:true,launch:true}
};

function createPlayer(charId,x,facing,isCPU=false){
  return {
    charId,name:CHARACTERS[charId].name,x,y:0,vx:0,vy:0,facing,
    hp:100,meter:0,maxMeter:100,state:'idle',onGround:true,crouching:false,
    attackTimer:0,attackType:null,damage:0,reach:1.1,pushForce:0.1,
    hitstun:0,blockStun:0,invincible:0,dashTimer:0,coyote:0,jumpBuffer:0,
    juggle:0,knockdown:0,combo:0,isCPU,netInput:null,canCancel:false,specialCooldown:0
  };
}

function worldX(px){ return (px-400)*X_SCALE; }

function startFight(){
  init3D();

  const p1c=myCharId, p2c=oppCharId!==null?oppCharId:(myCharId+2)%10;
  game={
    players:[
      createPlayer(p1c,170,1,false),
      createPlayer(p2c,630,-1,mode==='cpu')
    ],
    projectiles:[], particles:[],
    timer:99,scores:[0,0],round:1,over:false,shake:0,hitStop:0,intro:80
  };

  // 3D meshes
  fighters3d.forEach(m=>scene.remove(m));
  fighters3d=[];
  game.players.forEach((p,i)=>{
    const mesh=createFighterMesh(CHARACTERS[p.charId]);
    mesh.position.set(worldX(p.x), 0, 0);
    mesh.castShadow=true;
    scene.add(mesh);
    fighters3d.push(mesh);
  });

  document.getElementById('name1').textContent=game.players[0].name;
  document.getElementById('name2').textContent=game.players[1].name;
  document.getElementById('roundScore').textContent='0 - 0';
  document.getElementById('timer').textContent='99';
  showScreen('fight');
  showMessage('ROUND '+game.round,800);
  setTimeout(()=>showMessage('FIGHT!',700),900);
  frame=0;
  if(animId) cancelAnimationFrame(animId);
  animId=requestAnimationFrame(loop);
}

function addMeter(p,a){ p.meter=Math.min(100,p.meter+a); }

function startAttack(p,type){
  if(p.hitstun>0||p.blockStun>0||p.dashTimer>0||p.knockdown>0) return;
  if(p.attackTimer>0 && !(p.canCancel && ATTACKS[type]?.special)) return;
  const atk=ATTACKS[type]; if(!atk) return;
  if(type==='super'&&p.meter<100) return;
  if((type==='fireball'||type==='dp')&&p.specialCooldown>0) return;

  const ch=CHARACTERS[p.charId];
  p.attackType=type; p.attackTimer=atk.dur;
  p.damage=Math.round(atk.dmg*(0.72+ch.strength*0.055));
  p.state=type; p.pushForce=atk.push; p.reach=atk.reach;
  p.launch=!!atk.launch; p.knockdownMove=!!atk.knockdown; p.canCancel=!!atk.cancel;
  if(atk.invuln) p.invincible=12;
  if(type==='super'){ p.meter=0; showMessage('SUPER ART!',800); }
  if(type==='fireball'||type==='dp') p.specialCooldown=45;
  if(type==='uppercut'||type==='dp'){ p.vy=0.22; p.onGround=false; }
  if(type==='slide') p.vx=p.facing*0.22;
  if(type==='diveKick'){ p.vx=p.facing*0.1; p.vy=-0.05; }

  if(atk.projectile){
    const pr={x:p.x+p.facing*40, y:1.2, vx:p.facing*5.5, owner:p, dmg:p.damage, life:90, color:CHARACTERS[p.charId].aura};
    game.projectiles.push(pr);
    // 3d ball
    const ball=new THREE.Mesh(
      new THREE.SphereGeometry(0.25, 10, 10),
      new THREE.MeshBasicMaterial({color: new THREE.Color(pr.color)})
    );
    ball.position.set(worldX(pr.x), pr.y, 0);
    scene.add(ball);
    projectiles3d.push(ball);
  }
}

function approach(c,t,a){ if(c<t)return Math.min(c+a,t); if(c>t)return Math.max(c-a,t); return c; }

function applyInput(p,inp){
  if(p.hitstun>0||p.blockStun>0||p.knockdown>0||game.intro>0) return;
  const ch=CHARACTERS[p.charId];
  const spd=0.11+ch.speed*0.012;
  const accel=p.onGround?0.03:0.012;

  if(p.onGround) p.coyote=8; else if(p.coyote>0) p.coyote--;
  if(inp.up) p.jumpBuffer=7; else if(p.jumpBuffer>0) p.jumpBuffer--;
  if(p.specialCooldown>0) p.specialCooldown--;
  p.crouching=!!(inp.down&&p.onGround&&p.dashTimer<=0&&p.attackTimer<=0);

  if(inp.dash&&p.onGround&&p.dashTimer<=0&&p.attackTimer<=0){
    p.dashTimer=11; p.vx=p.facing*spd*2.6; p.state='dash';
  }
  if(p.dashTimer>0){ p.dashTimer--; p.state='dash'; return; }
  if(p.attackType==='diveKick'&&p.attackTimer>0) return;
  if(p.attackTimer>0&&!p.canCancel) return;

  if(!p.crouching&&p.attackTimer<=0){
    if(inp.left){ p.vx=approach(p.vx,-spd,accel); p.facing=-1; if(p.onGround)p.state='walk'; }
    else if(inp.right){ p.vx=approach(p.vx,spd,accel); p.facing=1; if(p.onGround)p.state='walk'; }
    else { p.vx=approach(p.vx,0,p.onGround?0.025:0.005); if(p.onGround&&Math.abs(p.vx)<0.01){p.vx=0;p.state='idle';} }
  } else if(p.crouching){ p.vx=approach(p.vx,0,0.03); p.state='crouch'; }

  if(p.jumpBuffer>0&&p.coyote>0&&!p.crouching&&p.attackTimer<=0){
    p.vy=0.32; p.onGround=false; p.coyote=0; p.jumpBuffer=0; p.state='jump';
  }
  if(!inp.up&&p.vy>0.1) p.vy*=0.85;

  if(inp.super){ startAttack(p,'super'); return; }
  if(inp.fireball&&p.onGround){ startAttack(p,'fireball'); return; }
  if(inp.dp){ startAttack(p,'dp'); return; }

  if(!p.onGround){
    if(inp.kick||inp.heavyKick){ startAttack(p,'diveKick'); return; }
    if(inp.punch||inp.heavy){ startAttack(p,'punch'); return; }
  }
  if(p.onGround||p.coyote>3){
    if(inp.heavy&&inp.up){ startAttack(p,'uppercut'); return; }
    if((inp.kick&&inp.heavyKick)||(inp.up&&inp.heavyKick)){ startAttack(p,'spinKick'); return; }
    if(p.crouching&&(inp.kick||inp.heavyKick)){ startAttack(p,'slide'); return; }
    if(inp.punch) startAttack(p,p.crouching?'lowPunch':'punch');
    else if(inp.heavy) startAttack(p,p.crouching?'lowHeavy':'heavyPunch');
    else if(inp.kick) startAttack(p,p.crouching?'sweep':'kick');
    else if(inp.heavyKick) startAttack(p,p.crouching?'sweep':'heavyKick');
  }
}

function physics(p){
  if(!p.onGround) p.vy-=GRAVITY;
  if(p.onGround) p.vx*=FRICTION; else p.vx*=AIR_FRIC;
  p.x+=p.vx*55; // scale to pixel-ish coords
  p.y+=p.vy;

  if(p.x<60||p.x>740){
    if(Math.abs(p.vx)>0.12&&p.hitstun>0){ p.vx*=-0.4; p.vy=0.12; p.hitstun+=6; game.shake=8; }
    p.x=Math.max(60,Math.min(740,p.x));
  }

  if(p.y<=0){
    p.y=0; p.vy=0; p.onGround=true; p.juggle=0;
    if(p.attackType==='diveKick'){ p.attackTimer=0; p.attackType=null; }
    if(['jump','fall'].includes(p.state)) p.state='idle';
    if(p.knockdown>0){ p.knockdown--; p.state='hit'; if(p.knockdown<=0)p.state='idle'; }
  } else {
    p.onGround=false;
    if(p.vy<0&&p.state==='jump') p.state='fall';
  }

  if(p.attackTimer>0){
    p.attackTimer--;
    if(p.attackType==='diveKick'&&!p.onGround) p.attackTimer=8;
    if(p.attackTimer<=0){ p.attackType=null; p.canCancel=false; p.state=p.crouching?'crouch':'idle'; }
  }
  if(p.hitstun>0){ p.hitstun--; p.state='hit'; if(p.hitstun<=0){p.state='idle';p.combo=0;} }
  if(p.blockStun>0){ p.blockStun--; if(p.blockStun<=0)p.state='idle'; }
  if(p.invincible>0) p.invincible--;
}

function checkHit(attacker,defender){
  if(!attacker.attackType||attacker.attackTimer<=0) return;
  if(defender.invincible>0) return;
  if(defender.hitstun>0&&!defender.juggle) return;
  if(defender.juggle>3) return;
  const atk=ATTACKS[attacker.attackType]; if(!atk||atk.projectile) return;

  if(attacker.attackType!=='diveKick'){
    const progress=atk.dur-attacker.attackTimer;
    const [a0,a1]=atk.active;
    if(progress<a0||progress>a1) return;
  }

  const reach=atk.reach*55;
  const atkX=attacker.x+attacker.facing*30;
  if(Math.abs(atkX-defender.x)>reach||Math.abs(attacker.y-defender.y)>0.8) return;

  const lows=['lowPunch','sweep','lowHeavy','slide','diveKick'];
  if(defender.crouching&&!lows.includes(attacker.attackType)&&!['uppercut','dp','spinKick','super'].includes(attacker.attackType)){
    if(['punch','heavyPunch','kick','heavyKick'].includes(attacker.attackType)) return;
  }

  const defInp=defender.isCPU?cpuThink(defender):(mode==='local2p'?getInput(1):(defender.netInput||getInput(0)));
  const movingBack=(defender.facing===1&&defInp.left)||(defender.facing===-1&&defInp.right);

  if(movingBack&&defender.onGround&&!defender.crouching&&attacker.attackType!=='super'){
    const chip=Math.max(1,Math.floor(attacker.damage*0.12));
    defender.hp=Math.max(0,defender.hp-chip);
    defender.blockStun=atk.special?14:10;
    defender.state=movingBack?'perfectBlock':'block';
    attacker.attackTimer=Math.min(attacker.attackTimer,6);
    addMeter(defender,3); addMeter(attacker,2);
    if(movingBack) showMessage('PERFECT BLOCK!',500);
    game.shake=3; return;
  }

  const isCounter=defender.attackTimer>0;
  let dmg=attacker.damage;
  if(isCounter){ dmg=Math.round(dmg*1.35); showMessage('COUNTER!',500); }
  const def=CHARACTERS[defender.charId].defense;
  const finalDmg=Math.max(3,Math.round(dmg*(1-def*0.03)));

  defender.hp=Math.max(0,defender.hp-finalDmg);
  defender.hitstun=10+(atk.special||isCounter?8:0)+(attacker.launch?4:0);
  defender.vx=attacker.facing*(attacker.pushForce||0.1)*(isCounter?1.3:1);
  defender.vy=attacker.launch?0.28:(isCounter?0.14:0.08);
  defender.onGround=false; defender.state='hit';
  defender.combo=(defender.combo||0)+1; defender.invincible=2;
  defender.attackTimer=0; defender.attackType=null;
  if(attacker.launch||isCounter) defender.juggle=(defender.juggle||0)+1;
  if(attacker.knockdownMove) defender.knockdown=28;

  attacker.attackTimer=Math.min(attacker.attackTimer,5);
  attacker.canCancel=!!atk.cancel;
  addMeter(attacker,atk.meter||5); addMeter(defender,2);
  game.shake=6+finalDmg*0.3; game.hitStop=4+(atk.special||isCounter?4:0);

  if(defender.combo>1){
    const ct=document.getElementById('comboText');
    ct.textContent=defender.combo+' HITS!'; ct.classList.add('show');
    clearTimeout(ct._t); ct._t=setTimeout(()=>ct.classList.remove('show'),700);
  }
}

function updateProjectiles(){
  // sync remove dead
  while(projectiles3d.length>game.projectiles.length){
    const m=projectiles3d.pop(); scene.remove(m);
  }
  game.projectiles=game.projectiles.filter((pr,i)=>{
    pr.x+=pr.vx; pr.life--;
    if(projectiles3d[i]) projectiles3d[i].position.set(worldX(pr.x), pr.y, 0);

    for(const p of game.players){
      if(p===pr.owner||p.invincible>0) continue;
      if(Math.abs(pr.x-p.x)<35&&Math.abs(pr.y-(p.y+1.2))<1.2){
        const inp=p.isCPU?cpuThink(p):(mode==='local2p'?getInput(1):(p.netInput||getInput(0)));
        const back=(p.facing===1&&inp.left)||(p.facing===-1&&inp.right);
        if(back&&p.onGround){ p.hp=Math.max(0,p.hp-Math.max(1,Math.floor(pr.dmg*0.15))); p.blockStun=12; p.state='block'; }
        else { p.hp=Math.max(0,p.hp-pr.dmg); p.hitstun=14; p.vx=Math.sign(pr.vx)*0.12; p.vy=0.1; p.onGround=false; p.state='hit'; p.combo=(p.combo||0)+1; p.attackTimer=0; addMeter(pr.owner,6); game.shake=7; game.hitStop=4; }
        return false;
      }
    }
    return pr.life>0&&pr.x>-50&&pr.x<850;
  });
}

function cpuThink(p){
  const me=game.players[0], dx=me.x-p.x, dist=Math.abs(dx);
  const inp={left:0,right:0,up:0,down:0,punch:0,heavy:0,kick:0,heavyKick:0,dash:0,fireball:0,dp:0,super:0};
  if(p.hitstun>0||p.attackTimer>0||p.knockdown>0) return inp;
  if(dist>140){ if(dx>0)inp.right=1; else inp.left=1; if(Math.random()<0.02)inp.dash=1; if(Math.random()<0.025)inp.fireball=1; }
  else if(dist<55&&Math.random()<0.25){ if(dx>0)inp.left=1; else inp.right=1; }
  if(dist<110&&Math.random()<0.08){
    const r=Math.random();
    if(r<0.2)inp.punch=1; else if(r<0.35)inp.kick=1; else if(r<0.5)inp.heavy=1;
    else if(r<0.62)inp.heavyKick=1; else if(r<0.74){inp.up=1;inp.heavy=1;}
    else if(r<0.85)inp.fireball=1; else if(r<0.93)inp.dp=1; else if(p.meter>=100)inp.super=1;
  }
  if(!p.onGround&&Math.random()<0.12)inp.kick=1;
  if(me.attackTimer>0&&dist<100&&Math.random()<0.45){ if(dx>0)inp.left=1; else inp.right=1; }
  return inp;
}

function loop(){
  if(!game||game.over) return;
  frame++;
  if(game.intro>0) game.intro--;

  if(game.hitStop>0){ game.hitStop--; render3D(); animId=requestAnimationFrame(loop); return; }

  const p1=game.players[0], p2=game.players[1];
  if(game.intro<=0){
    applyInput(p1,getInput(0));
    applyInput(p2, mode==='local2p'?getInput(1):mode==='cpu'?cpuThink(p2):(p2.netInput||{left:0,right:0,up:0,down:0,punch:0,heavy:0,kick:0,heavyKick:0,dash:0,fireball:0,dp:0,super:0}));
  }
  physics(p1); physics(p2);
  checkHit(p1,p2); checkHit(p2,p1);
  updateProjectiles();

  if(mode==='online'&&conn&&conn.open&&frame%2===0) conn.send({type:'input',input:getInput(0)});

  if(game.intro<=0&&frame%60===0&&game.timer>0){ game.timer--; document.getElementById('timer').textContent=game.timer; }

  if(p1.hp<=0||p2.hp<=0||game.timer<=0){
    game.over=true;
    const winner=p1.hp>p2.hp?0:(p2.hp>p1.hp?1:-1);
    setTimeout(()=>endRound(winner),600);
  }

  if(game.shake>0) game.shake*=0.78;
  document.getElementById('meter1').style.width=p1.meter+'%';
  document.getElementById('meter2').style.width=p2.meter+'%';
  document.getElementById('hp1').style.width=p1.hp+'%';
  document.getElementById('hp2').style.width=p2.hp+'%';
  document.getElementById('hp1dmg').style.width=p1.hp+'%';
  document.getElementById('hp2dmg').style.width=p2.hp+'%';

  render3D();
  animId=requestAnimationFrame(loop);
}

function render3D(){
  // update fighter meshes
  game.players.forEach((p,i)=>{
    const m=fighters3d[i];
    if(!m) return;
    m.position.x=worldX(p.x);
    m.position.y=p.y*2.2; // scale jump height for 3d
    animateFighter(m, p.state, frame, p.facing);
  });

  // camera follow midpoint
  const mid=(game.players[0].x+game.players[1].x)/2;
  const targetX=worldX(mid);
  camera.position.x+=(targetX-camera.position.x)*0.08;
  camera.position.x+= (game.shake? (Math.random()-0.5)*game.shake*0.02:0);
  camera.position.y=2.2+(game.shake?(Math.random()-0.5)*game.shake*0.015:0);
  camera.lookAt(camera.position.x, 1.2, 0);

  renderer.render(scene, camera);
}

function endRound(winner){
  if(winner===0) game.scores[0]++; else if(winner===1) game.scores[1]++;
  document.getElementById('roundScore').textContent=`${game.scores[0]} - ${game.scores[1]}`;
  if(game.scores[0]>=2||game.scores[1]>=2){
    document.getElementById('resultText').textContent=game.scores[0]>game.scores[1]?'K.O. WIN':'K.O. LOSE';
    document.getElementById('resultSub').textContent=`${game.scores[0]} - ${game.scores[1]}`;
    showScreen('result');
  } else {
    showMessage(winner===0?'YOU WIN':'YOU LOSE',1400);
    setTimeout(()=>{
      game.players.forEach((p,i)=>{ p.hp=100; p.meter=Math.min(50,p.meter); p.x=i===0?170:630; p.y=0; p.vx=0; p.vy=0; p.hitstun=0; p.blockStun=0; p.attackTimer=0; p.state='idle'; p.facing=i===0?1:-1; p.knockdown=0; p.juggle=0; p.combo=0; });
      game.projectiles=[]; projectiles3d.forEach(m=>scene.remove(m)); projectiles3d=[];
      game.timer=99; game.over=false; game.round++; game.intro=60;
      document.getElementById('timer').textContent='99';
      showMessage('ROUND '+game.round,700);
      setTimeout(()=>showMessage('FIGHT!',600),800);
      animId=requestAnimationFrame(loop);
    },1600);
  }
}

showScreen('menu');
