// =====================================================
// PIXEL FIGHTERS 3D — Premium engine
// =====================================================
const screens={menu:document.getElementById('menu'),lobby:document.getElementById('lobby'),fight:document.getElementById('fight'),result:document.getElementById('result')};
function showScreen(n){Object.values(screens).forEach(s=>s.classList.remove('active'));screens[n].classList.add('active');}
function showMessage(t,ms=1200){const el=document.getElementById('message');el.textContent=t;el.classList.add('show');clearTimeout(el._t);el._t=setTimeout(()=>el.classList.remove('show'),ms);}

let mode=null,myCharId=null,oppCharId=null,isHost=false,peer=null,conn=null;
let game=null,animId=null,keys={},frame=0;
let renderer,scene,camera,fighters3d=[],projectiles3d=[],fx=[];

window.addEventListener('keydown',e=>{const k=e.key.toLowerCase();keys[k]=true;if(['w','a','s','d','h','j','k','l','arrowup','arrowdown','arrowleft','arrowright','u','i','o','p',' '].includes(k))e.preventDefault();});
window.addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=false;});

function getInput(i){
  if(mode==='local2p'){
    if(i===0)return{left:!!keys['a'],right:!!keys['d'],up:!!keys['w'],down:!!keys['s'],punch:!!keys['h'],heavy:!!keys['j'],kick:!!keys['k'],heavyKick:!!keys['l'],dash:!!keys[' '],fireball:!!keys['h']&&!!keys['j'],dp:!!keys['w']&&!!keys['j'],super:!!keys['j']&&!!keys['l']};
    return{left:!!keys['arrowleft'],right:!!keys['arrowright'],up:!!keys['arrowup'],down:!!keys['arrowdown'],punch:!!keys['u'],heavy:!!keys['i'],kick:!!keys['o'],heavyKick:!!keys['p'],dash:false,fireball:!!keys['u']&&!!keys['i'],dp:!!keys['arrowup']&&!!keys['i'],super:!!keys['i']&&!!keys['p']};
  }
  return{left:!!keys['a'],right:!!keys['d'],up:!!keys['w'],down:!!keys['s'],punch:!!keys['h'],heavy:!!keys['j'],kick:!!keys['k'],heavyKick:!!keys['l'],dash:!!keys[' '],fireball:!!keys['h']&&!!keys['j'],dp:!!keys['w']&&!!keys['j'],super:!!keys['j']&&!!keys['l']};
}

document.getElementById('btnLocal').onclick=()=>startMode('cpu');
document.getElementById('btnLocal2P').onclick=()=>startMode('local2p');
document.getElementById('btnCreate').onclick=()=>startOnline(true);
document.getElementById('btnJoin').onclick=()=>{const c=document.getElementById('roomCode').value.trim().toUpperCase();if(c.length>=4)startOnline(false,c);};
document.getElementById('btnReady').onclick=()=>{
  if(myCharId===null)return;
  document.getElementById('btnReady').disabled=true;
  document.getElementById('lobbyStatus').textContent='Aguardando...';
  if(mode==='cpu'||mode==='local2p'){if(mode==='cpu')oppCharId=(myCharId+3)%10;if(mode==='local2p'&&oppCharId===null)oppCharId=(myCharId+1)%10;startFight();}
  else if(mode==='online'&&conn&&conn.open){conn.send({type:'ready',charId:myCharId});if(isHost&&oppCharId!==null)startFight();}
};
document.getElementById('btnRematch').onclick=()=>location.reload();
document.getElementById('btnMenu').onclick=()=>location.reload();

function startMode(m){mode=m;document.getElementById('lobbyMode').textContent=m==='cpu'?'1 Jogador vs CPU':m==='local2p'?'2 Jogadores':'Online';document.getElementById('currentCode').textContent='LOCAL';buildCharGrid();showScreen('lobby');updateLobbyUI();}
function startOnline(host,joinCode){
  mode='online';isHost=host;
  peer=new Peer({debug:0,config:{iceServers:[{urls:'stun:stun.l.google.com:19302'}]}});
  peer.on('open',id=>{if(host){document.getElementById('currentCode').textContent=id.slice(0,6).toUpperCase();document.getElementById('lobbyMode').textContent='Online (Host)';buildCharGrid();showScreen('lobby');updateLobbyUI();}else{conn=peer.connect(joinCode,{reliable:true});setupConnection(conn);document.getElementById('currentCode').textContent=joinCode;buildCharGrid();showScreen('lobby');}});
  peer.on('connection',c=>{conn=c;setupConnection(conn);document.getElementById('lobbyStatus').textContent='Oponente conectou!';updateLobbyUI();});
  peer.on('error',()=>alert('Erro PeerJS. Use modos locais.'));
}
function setupConnection(c){
  c.on('open',()=>document.getElementById('lobbyStatus').textContent='Conectado!');
  c.on('data',d=>{if(d.type==='char'){oppCharId=d.charId;updateLobbyUI();}if(d.type==='ready'){oppCharId=d.charId;updateLobbyUI();if(isHost||myCharId!==null)startFight();}if(d.type==='input'&&game)game.players[1].netInput=d.input;});
}
function buildCharGrid(){
  const grid=document.getElementById('characterGrid');grid.innerHTML='';
  CHARACTERS.forEach(ch=>{
    const card=document.createElement('div');card.className='char-card';
    card.innerHTML=`<span class="char-gender">${ch.gender}</span><div class="char-swatch" style="background:${ch.color};box-shadow:0 0 16px ${ch.aura}"></div><div class="char-name">${ch.name}</div><div class="char-stats">F${ch.strength} V${ch.speed} D${ch.defense}</div>`;
    card.onclick=()=>{document.querySelectorAll('.char-card').forEach(c=>c.classList.remove('selected'));card.classList.add('selected');myCharId=ch.id;document.getElementById('btnReady').disabled=false;document.getElementById('lobbyStatus').textContent=`Selecionado: ${ch.name}`;updateLobbyUI();if(mode==='online'&&conn&&conn.open)conn.send({type:'char',charId:myCharId});if(mode==='local2p')oppCharId=(myCharId+1)%10;};
    grid.appendChild(card);
  });
}
function updateLobbyUI(){
  const p1=document.getElementById('player1Info'),p2=document.getElementById('player2Info'),name=document.getElementById('playerName').value||'Você';
  p1.textContent=myCharId!==null?`${name} · ${CHARACTERS[myCharId].name}`:name;p1.className='player-slot me'+(myCharId!==null?' ready':'');
  if(mode==='cpu')p2.textContent=oppCharId!==null?`CPU · ${CHARACTERS[oppCharId].name}`:'CPU';
  else if(mode==='local2p')p2.textContent=oppCharId!==null?`P2 · ${CHARACTERS[oppCharId].name}`:'Player 2';
  else p2.textContent=oppCharId!==null?`Oponente · ${CHARACTERS[oppCharId].name}`:'Aguardando...';
  p2.className='player-slot'+(oppCharId!==null?' ready':'');
}

// ---- 3D SCENE ----
function init3D(){
  const container=document.getElementById('game3d');container.innerHTML='';
  renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
  renderer.setSize(800,450);renderer.setPixelRatio(Math.min(devicePixelRatio,2));
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  renderer.outputEncoding=THREE.sRGBEncoding;
  container.appendChild(renderer.domElement);

  scene=new THREE.Scene();
  scene.background=new THREE.Color(0x07071a);
  scene.fog=new THREE.FogExp2(0x07071a,0.045);

  camera=new THREE.PerspectiveCamera(38,800/450,0.1,80);
  camera.position.set(0,2.4,9.2);
  camera.lookAt(0,1.3,0);

  // Lighting rig
  scene.add(new THREE.AmbientLight(0x334466,0.5));
  const sun=new THREE.DirectionalLight(0xfff0dd,1.05);
  sun.position.set(4,10,6);sun.castShadow=true;
  sun.shadow.mapSize.set(1024,1024);
  sun.shadow.camera.near=1;sun.shadow.camera.far=30;
  sun.shadow.camera.left=-10;sun.shadow.camera.right=10;
  sun.shadow.camera.top=10;sun.shadow.camera.bottom=-10;
  scene.add(sun);
  scene.add(new THREE.DirectionalLight(0x6688ff,0.4).translateX(-5).translateY(3).translateZ(-4));
  const rim=new THREE.PointLight(0x00ffc8,0.55,18);rim.position.set(0,0.4,3);scene.add(rim);
  const moon=new THREE.PointLight(0xaaccff,0.35,25);moon.position.set(6,6,-3);scene.add(moon);

  // Arena floor
  const floor=new THREE.Mesh(new THREE.BoxGeometry(18,0.2,7),new THREE.MeshStandardMaterial({color:0x101028,roughness:0.85,metalness:0.1}));
  floor.position.y=-0.1;floor.receiveShadow=true;scene.add(floor);

  // Center logo ring
  const ring=new THREE.Mesh(new THREE.TorusGeometry(1.8,0.04,8,48),new THREE.MeshBasicMaterial({color:0x00ffc8,transparent:true,opacity:0.5}));
  ring.rotation.x=Math.PI/2;ring.position.y=0.02;scene.add(ring);

  // Floor stripes
  for(let i=-8;i<=8;i++){
    const stripe=new THREE.Mesh(new THREE.BoxGeometry(0.85,0.03,5.5),new THREE.MeshStandardMaterial({color:i%2?0x141430:0x181838,roughness:0.9}));
    stripe.position.set(i*1.0,0.01,0);scene.add(stripe);
  }

  // Neon borders
  const neonM=new THREE.MeshBasicMaterial({color:0x00ffc8});
  [[0,0.03,3.4],[0,0.03,-3.4]].forEach(([x,y,z])=>{const n=new THREE.Mesh(new THREE.BoxGeometry(17.5,0.05,0.08),neonM);n.position.set(x,y,z);scene.add(n);});

  // City backdrop
  for(let i=-6;i<=6;i++){
    const h=2.2+Math.abs(i%4)*1.1+(i*i%3)*0.5;
    const b=new THREE.Mesh(new THREE.BoxGeometry(1.5+Math.random()*0.4,h,1.3),new THREE.MeshLambertMaterial({color:0x0a0a1c}));
    b.position.set(i*1.85,h/2,-5.2);scene.add(b);
    for(let wy=0;wy<Math.floor(h/0.55);wy++){
      for(let wx=-1;wx<=1;wx++){
        if(Math.random()>0.35){
          const lit=Math.random()>0.4;
          const w=new THREE.Mesh(new THREE.BoxGeometry(0.22,0.28,0.04),new THREE.MeshBasicMaterial({color:lit?0xfbbf24:0x1e293b}));
          w.position.set(i*1.85+wx*0.35,0.35+wy*0.55,-4.52);scene.add(w);
        }
      }
    }
  }

  // Sky pillars / energy towers
  [-7,7].forEach(x=>{
    const tower=new THREE.Mesh(new THREE.CylinderGeometry(0.15,0.2,5,8),new THREE.MeshStandardMaterial({color:0x1a1a40,emissive:0x003322,emissiveIntensity:0.3}));
    tower.position.set(x,2.5,-2);scene.add(tower);
  });

  // Side walls (invisible bounds visual)
  [-8.5,8.5].forEach(x=>{
    const wall=new THREE.Mesh(new THREE.BoxGeometry(0.3,3,6),new THREE.MeshStandardMaterial({color:0x12122a,transparent:true,opacity:0.5}));
    wall.position.set(x,1.5,0);scene.add(wall);
  });
}

const GRAVITY=0.018,FRICTION=0.82,AIR_FRIC=0.94,X_SCALE=0.018;
function worldX(px){return (px-400)*X_SCALE;}

const ATTACKS={
  punch:{dur:13,dmg:6,active:[4,9],push:0.08,reach:1.15,meter:4,cancel:true},
  heavyPunch:{dur:20,dmg:12,active:[7,14],push:0.14,reach:1.4,meter:7},
  kick:{dur:15,dmg:8,active:[5,11],push:0.1,reach:1.3,meter:5,cancel:true},
  heavyKick:{dur:22,dmg:15,active:[9,16],push:0.16,reach:1.5,meter:8},
  lowPunch:{dur:11,dmg:5,active:[3,8],push:0.06,reach:1.05,meter:3,cancel:true},
  sweep:{dur:18,dmg:10,active:[6,13],push:0.12,reach:1.45,meter:6,knockdown:true},
  lowHeavy:{dur:18,dmg:11,active:[7,13],push:0.12,reach:1.25,meter:6},
  slide:{dur:18,dmg:9,active:[4,13],push:0.15,reach:1.35,meter:5,knockdown:true},
  uppercut:{dur:18,dmg:14,active:[5,11],push:0.04,reach:1.05,meter:8,launch:true},
  spinKick:{dur:24,dmg:13,active:[8,17],push:0.15,reach:1.55,meter:7},
  diveKick:{dur:999,dmg:11,active:[0,999],push:0.1,reach:1.15,meter:6},
  fireball:{dur:28,dmg:10,active:[10,14],push:0.08,reach:0,special:true,projectile:true},
  dp:{dur:26,dmg:16,active:[4,14],push:0.05,reach:1.15,special:true,launch:true,invuln:true},
  super:{dur:40,dmg:28,active:[14,28],push:0.22,reach:1.9,special:true,launch:true}
};

function createPlayer(charId,x,facing,isCPU=false){
  return{charId,name:CHARACTERS[charId].name,x,y:0,vx:0,vy:0,facing,hp:100,meter:0,state:'idle',onGround:true,crouching:false,attackTimer:0,attackType:null,damage:0,reach:1.1,pushForce:0.1,hitstun:0,blockStun:0,invincible:0,dashTimer:0,coyote:0,jumpBuffer:0,juggle:0,knockdown:0,combo:0,isCPU,netInput:null,canCancel:false,specialCooldown:0};
}

function spawnSparks(x,y,color,n){
  for(let i=0;i<n;i++){
    const m=new THREE.Mesh(new THREE.BoxGeometry(0.08,0.08,0.08),new THREE.MeshBasicMaterial({color:new THREE.Color(color)}));
    m.position.set(worldX(x),(y||0.9)+Math.random()*0.3, (Math.random()-0.5)*0.4);
    scene.add(m);
    fx.push({mesh:m,vx:(Math.random()-0.5)*0.15,vy:Math.random()*0.12+0.02,vz:(Math.random()-0.5)*0.08,life:20+Math.random()*15});
  }
}

function startFight(){
  init3D();
  const p1c=myCharId,p2c=oppCharId!==null?oppCharId:(myCharId+2)%10;
  game={players:[createPlayer(p1c,170,1,false),createPlayer(p2c,630,-1,mode==='cpu')],projectiles:[],timer:99,scores:[0,0],round:1,over:false,shake:0,hitStop:0,intro:80};
  fighters3d.forEach(m=>scene.remove(m));fighters3d=[];
  game.players.forEach(p=>{const mesh=createFighterMesh(CHARACTERS[p.charId]);mesh.position.set(worldX(p.x),0,0);mesh.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});scene.add(mesh);fighters3d.push(mesh);});
  document.getElementById('name1').textContent=game.players[0].name;
  document.getElementById('name2').textContent=game.players[1].name;
  document.getElementById('roundScore').textContent='0 - 0';document.getElementById('timer').textContent='99';
  showScreen('fight');showMessage('ROUND '+game.round,800);setTimeout(()=>showMessage('FIGHT!',700),900);
  frame=0;if(animId)cancelAnimationFrame(animId);animId=requestAnimationFrame(loop);
}

function addMeter(p,a){p.meter=Math.min(100,p.meter+a);}
function approach(c,t,a){if(c<t)return Math.min(c+a,t);if(c>t)return Math.max(c-a,t);return c;}

function startAttack(p,type){
  if(p.hitstun>0||p.blockStun>0||p.dashTimer>0||p.knockdown>0)return;
  if(p.attackTimer>0&&!(p.canCancel&&ATTACKS[type]?.special))return;
  const atk=ATTACKS[type];if(!atk)return;
  if(type==='super'&&p.meter<100)return;
  if((type==='fireball'||type==='dp')&&p.specialCooldown>0)return;
  const ch=CHARACTERS[p.charId];
  p.attackType=type;p.attackTimer=atk.dur;p.damage=Math.round(atk.dmg*(0.72+ch.strength*0.055));
  p.state=type;p.pushForce=atk.push;p.reach=atk.reach;p.launch=!!atk.launch;p.knockdownMove=!!atk.knockdown;p.canCancel=!!atk.cancel;
  if(atk.invuln)p.invincible=12;
  if(type==='super'){p.meter=0;showMessage('SUPER ART!',800);spawnSparks(p.x,1.2,ch.aura,18);}
  if(type==='fireball'||type==='dp')p.specialCooldown=45;
  if(type==='uppercut'||type==='dp'){p.vy=0.24;p.onGround=false;}
  if(type==='slide')p.vx=p.facing*0.22;
  if(type==='diveKick'){p.vx=p.facing*0.1;p.vy=-0.04;}
  if(atk.projectile){
    const pr={x:p.x+p.facing*40,y:1.2,vx:p.facing*5.8,owner:p,dmg:p.damage,life:90,color:ch.aura};
    game.projectiles.push(pr);
    const ball=new THREE.Mesh(new THREE.SphereGeometry(0.28,12,12),new THREE.MeshBasicMaterial({color:new THREE.Color(pr.color)}));
    ball.position.set(worldX(pr.x),pr.y,0);scene.add(ball);projectiles3d.push(ball);
    // glow shell
    const glow=new THREE.Mesh(new THREE.SphereGeometry(0.4,10,10),new THREE.MeshBasicMaterial({color:new THREE.Color(pr.color),transparent:true,opacity:0.3}));
    ball.add(glow);
  }
}

function applyInput(p,inp){
  if(p.hitstun>0||p.blockStun>0||p.knockdown>0||game.intro>0)return;
  const ch=CHARACTERS[p.charId],spd=0.11+ch.speed*0.012,accel=p.onGround?0.03:0.012;
  if(p.onGround)p.coyote=8;else if(p.coyote>0)p.coyote--;
  if(inp.up)p.jumpBuffer=7;else if(p.jumpBuffer>0)p.jumpBuffer--;
  if(p.specialCooldown>0)p.specialCooldown--;
  p.crouching=!!(inp.down&&p.onGround&&p.dashTimer<=0&&p.attackTimer<=0);
  if(inp.dash&&p.onGround&&p.dashTimer<=0&&p.attackTimer<=0){p.dashTimer=11;p.vx=p.facing*spd*2.6;p.state='dash';spawnSparks(p.x-p.facing*20,0.3,ch.aura,5);}
  if(p.dashTimer>0){p.dashTimer--;p.state='dash';return;}
  if(p.attackType==='diveKick'&&p.attackTimer>0)return;
  if(p.attackTimer>0&&!p.canCancel)return;
  if(!p.crouching&&p.attackTimer<=0){
    if(inp.left){p.vx=approach(p.vx,-spd,accel);p.facing=-1;if(p.onGround)p.state='walk';}
    else if(inp.right){p.vx=approach(p.vx,spd,accel);p.facing=1;if(p.onGround)p.state='walk';}
    else{p.vx=approach(p.vx,0,p.onGround?0.025:0.005);if(p.onGround&&Math.abs(p.vx)<0.01){p.vx=0;p.state='idle';}}
  }else if(p.crouching){p.vx=approach(p.vx,0,0.03);p.state='crouch';}
  if(p.jumpBuffer>0&&p.coyote>0&&!p.crouching&&p.attackTimer<=0){p.vy=0.33;p.onGround=false;p.coyote=0;p.jumpBuffer=0;p.state='jump';}
  if(!inp.up&&p.vy>0.1)p.vy*=0.85;
  if(inp.super){startAttack(p,'super');return;}
  if(inp.fireball&&p.onGround){startAttack(p,'fireball');return;}
  if(inp.dp){startAttack(p,'dp');return;}
  if(!p.onGround){if(inp.kick||inp.heavyKick){startAttack(p,'diveKick');return;}if(inp.punch||inp.heavy){startAttack(p,'punch');return;}}
  if(p.onGround||p.coyote>3){
    if(inp.heavy&&inp.up){startAttack(p,'uppercut');return;}
    if((inp.kick&&inp.heavyKick)||(inp.up&&inp.heavyKick)){startAttack(p,'spinKick');return;}
    if(p.crouching&&(inp.kick||inp.heavyKick)){startAttack(p,'slide');return;}
    if(inp.punch)startAttack(p,p.crouching?'lowPunch':'punch');
    else if(inp.heavy)startAttack(p,p.crouching?'lowHeavy':'heavyPunch');
    else if(inp.kick)startAttack(p,p.crouching?'sweep':'kick');
    else if(inp.heavyKick)startAttack(p,p.crouching?'sweep':'heavyKick');
  }
}

function physics(p){
  if(!p.onGround)p.vy-=GRAVITY;
  if(p.onGround)p.vx*=FRICTION;else p.vx*=AIR_FRIC;
  p.x+=p.vx*55;p.y+=p.vy;
  if(p.x<60||p.x>740){if(Math.abs(p.vx)>0.12&&p.hitstun>0){p.vx*=-0.4;p.vy=0.12;p.hitstun+=6;game.shake=10;spawnSparks(p.x,1,'#fbbf24',10);}p.x=Math.max(60,Math.min(740,p.x));}
  if(p.y<=0){p.y=0;p.vy=0;p.onGround=true;p.juggle=0;if(p.attackType==='diveKick'){p.attackTimer=0;p.attackType=null;}if(['jump','fall'].includes(p.state))p.state='idle';if(p.knockdown>0){p.knockdown--;p.state='hit';if(p.knockdown<=0)p.state='idle';}}
  else{p.onGround=false;if(p.vy<0&&p.state==='jump')p.state='fall';}
  if(p.attackTimer>0){p.attackTimer--;if(p.attackType==='diveKick'&&!p.onGround)p.attackTimer=8;if(p.attackTimer<=0){p.attackType=null;p.canCancel=false;p.state=p.crouching?'crouch':'idle';}}
  if(p.hitstun>0){p.hitstun--;p.state='hit';if(p.hitstun<=0){p.state='idle';p.combo=0;}}
  if(p.blockStun>0){p.blockStun--;if(p.blockStun<=0)p.state='idle';}
  if(p.invincible>0)p.invincible--;
}

function checkHit(attacker,defender){
  if(!attacker.attackType||attacker.attackTimer<=0)return;
  if(defender.invincible>0)return;
  if(defender.hitstun>0&&!defender.juggle)return;
  if(defender.juggle>3)return;
  const atk=ATTACKS[attacker.attackType];if(!atk||atk.projectile)return;
  if(attacker.attackType!=='diveKick'){const progress=atk.dur-attacker.attackTimer;const[a0,a1]=atk.active;if(progress<a0||progress>a1)return;}
  const reach=atk.reach*55,atkX=attacker.x+attacker.facing*30;
  if(Math.abs(atkX-defender.x)>reach||Math.abs(attacker.y-defender.y)>0.85)return;
  const lows=['lowPunch','sweep','lowHeavy','slide','diveKick'];
  if(defender.crouching&&!lows.includes(attacker.attackType)&&!['uppercut','dp','spinKick','super'].includes(attacker.attackType)){
    if(['punch','heavyPunch','kick','heavyKick'].includes(attacker.attackType))return;
  }
  const defInp=defender.isCPU?cpuThink(defender):(mode==='local2p'?getInput(1):(defender.netInput||getInput(0)));
  const movingBack=(defender.facing===1&&defInp.left)||(defender.facing===-1&&defInp.right);
  if(movingBack&&defender.onGround&&!defender.crouching&&attacker.attackType!=='super'){
    defender.hp=Math.max(0,defender.hp-Math.max(1,Math.floor(attacker.damage*0.12)));
    defender.blockStun=atk.special?14:10;defender.state='perfectBlock';attacker.attackTimer=Math.min(attacker.attackTimer,6);
    addMeter(defender,3);addMeter(attacker,2);showMessage('PERFECT BLOCK!',500);game.shake=3;spawnSparks(defender.x,1.2,'#00ffc8',8);return;
  }
  const isCounter=defender.attackTimer>0;let dmg=attacker.damage;if(isCounter){dmg=Math.round(dmg*1.35);showMessage('COUNTER!',500);}
  const finalDmg=Math.max(3,Math.round(dmg*(1-CHARACTERS[defender.charId].defense*0.03)));
  defender.hp=Math.max(0,defender.hp-finalDmg);defender.hitstun=10+(atk.special||isCounter?8:0)+(attacker.launch?4:0);
  defender.vx=attacker.facing*(attacker.pushForce||0.1)*(isCounter?1.3:1);defender.vy=attacker.launch?0.3:(isCounter?0.14:0.08);
  defender.onGround=false;defender.state='hit';defender.combo=(defender.combo||0)+1;defender.invincible=2;defender.attackTimer=0;defender.attackType=null;
  if(attacker.launch||isCounter)defender.juggle=(defender.juggle||0)+1;if(attacker.knockdownMove)defender.knockdown=28;
  attacker.attackTimer=Math.min(attacker.attackTimer,5);attacker.canCancel=!!atk.cancel;
  addMeter(attacker,atk.meter||5);addMeter(defender,2);
  game.shake=7+finalDmg*0.35;game.hitStop=5+(atk.special||isCounter?5:0);
  spawnSparks(defender.x,1.1,'#ff4466',14);if(atk.special)spawnSparks(defender.x,1.2,CHARACTERS[attacker.charId].aura,16);
  if(defender.combo>1){const ct=document.getElementById('comboText');ct.textContent=defender.combo+' HITS!';ct.classList.add('show');clearTimeout(ct._t);ct._t=setTimeout(()=>ct.classList.remove('show'),700);}
}

function updateProjectiles(){
  while(projectiles3d.length>game.projectiles.length){const m=projectiles3d.pop();scene.remove(m);}
  game.projectiles=game.projectiles.filter((pr,i)=>{
    pr.x+=pr.vx;pr.life--;
    if(projectiles3d[i]){projectiles3d[i].position.set(worldX(pr.x),pr.y,0);projectiles3d[i].rotation.y+=0.2;}
    // trail sparks
    if(frame%3===0)spawnSparks(pr.x,pr.y,pr.color,1);
    for(const p of game.players){
      if(p===pr.owner||p.invincible>0)continue;
      if(Math.abs(pr.x-p.x)<35&&Math.abs(pr.y-(p.y+1.2))<1.2){
        const inp=p.isCPU?cpuThink(p):(mode==='local2p'?getInput(1):(p.netInput||getInput(0)));
        const back=(p.facing===1&&inp.left)||(p.facing===-1&&inp.right);
        if(back&&p.onGround){p.hp=Math.max(0,p.hp-Math.max(1,Math.floor(pr.dmg*0.15)));p.blockStun=12;p.state='block';spawnSparks(pr.x,pr.y,'#94a3b8',6);}
        else{p.hp=Math.max(0,p.hp-pr.dmg);p.hitstun=14;p.vx=Math.sign(pr.vx)*0.12;p.vy=0.1;p.onGround=false;p.state='hit';p.combo=(p.combo||0)+1;p.attackTimer=0;addMeter(pr.owner,6);game.shake=8;game.hitStop=4;spawnSparks(pr.x,pr.y,'#ff4466',12);}
        return false;
      }
    }
    return pr.life>0&&pr.x>-50&&pr.x<850;
  });
}

function cpuThink(p){
  const me=game.players[0],dx=me.x-p.x,dist=Math.abs(dx);
  const inp={left:0,right:0,up:0,down:0,punch:0,heavy:0,kick:0,heavyKick:0,dash:0,fireball:0,dp:0,super:0};
  if(p.hitstun>0||p.attackTimer>0||p.knockdown>0)return inp;
  if(dist>140){if(dx>0)inp.right=1;else inp.left=1;if(Math.random()<0.02)inp.dash=1;if(Math.random()<0.03)inp.fireball=1;}
  else if(dist<55&&Math.random()<0.28){if(dx>0)inp.left=1;else inp.right=1;}
  if(dist<110&&Math.random()<0.09){const r=Math.random();if(r<0.2)inp.punch=1;else if(r<0.35)inp.kick=1;else if(r<0.5)inp.heavy=1;else if(r<0.62)inp.heavyKick=1;else if(r<0.74){inp.up=1;inp.heavy=1;}else if(r<0.85)inp.fireball=1;else if(r<0.93)inp.dp=1;else if(p.meter>=100)inp.super=1;}
  if(!p.onGround&&Math.random()<0.12)inp.kick=1;
  if(me.attackTimer>0&&dist<100&&Math.random()<0.5){if(dx>0)inp.left=1;else inp.right=1;}
  return inp;
}

function loop(){
  if(!game||game.over)return;frame++;
  if(game.intro>0)game.intro--;
  if(game.hitStop>0){game.hitStop--;render3D();animId=requestAnimationFrame(loop);return;}
  const p1=game.players[0],p2=game.players[1];
  if(game.intro<=0){applyInput(p1,getInput(0));applyInput(p2,mode==='local2p'?getInput(1):mode==='cpu'?cpuThink(p2):(p2.netInput||{left:0,right:0,up:0,down:0,punch:0,heavy:0,kick:0,heavyKick:0,dash:0,fireball:0,dp:0,super:0}));}
  physics(p1);physics(p2);checkHit(p1,p2);checkHit(p2,p1);updateProjectiles();
  // FX update
  fx=fx.filter(f=>{f.mesh.position.x+=f.vx;f.mesh.position.y+=f.vy;f.mesh.position.z+=f.vz;f.vy-=0.006;f.life--;if(f.life<=0){scene.remove(f.mesh);return false;}f.mesh.material.opacity=Math.min(1,f.life/12);f.mesh.material.transparent=true;return true;});
  if(mode==='online'&&conn&&conn.open&&frame%2===0)conn.send({type:'input',input:getInput(0)});
  if(game.intro<=0&&frame%60===0&&game.timer>0){game.timer--;document.getElementById('timer').textContent=game.timer;}
  if(p1.hp<=0||p2.hp<=0||game.timer<=0){game.over=true;const winner=p1.hp>p2.hp?0:(p2.hp>p1.hp?1:-1);setTimeout(()=>endRound(winner),600);}
  if(game.shake>0)game.shake*=0.78;
  document.getElementById('meter1').style.width=p1.meter+'%';document.getElementById('meter2').style.width=p2.meter+'%';
  document.getElementById('hp1').style.width=p1.hp+'%';document.getElementById('hp2').style.width=p2.hp+'%';
  document.getElementById('hp1dmg').style.width=p1.hp+'%';document.getElementById('hp2dmg').style.width=p2.hp+'%';
  render3D();animId=requestAnimationFrame(loop);
}

function render3D(){
  game.players.forEach((p,i)=>{const m=fighters3d[i];if(!m)return;m.position.x=worldX(p.x);m.position.y=p.y*2.3;animateFighter(m,p.state,frame,p.facing);});
  const mid=(game.players[0].x+game.players[1].x)/2;
  const dist=Math.abs(game.players[0].x-game.players[1].x);
  const targetX=worldX(mid);
  const targetZ=8.5+Math.min(3,dist*0.004);
  camera.position.x+=(targetX-camera.position.x)*0.08;
  camera.position.z+=(targetZ-camera.position.z)*0.05;
  camera.position.x+=(game.shake?(Math.random()-0.5)*game.shake*0.025:0);
  camera.position.y=2.35+(game.shake?(Math.random()-0.5)*game.shake*0.02:0);
  camera.lookAt(camera.position.x*0.3+targetX*0.7,1.25,0);
  renderer.render(scene,camera);
}

function endRound(winner){
  if(winner===0)game.scores[0]++;else if(winner===1)game.scores[1]++;
  document.getElementById('roundScore').textContent=`${game.scores[0]} - ${game.scores[1]}`;
  if(game.scores[0]>=2||game.scores[1]>=2){document.getElementById('resultText').textContent=game.scores[0]>game.scores[1]?'K.O. WIN':'K.O. LOSE';document.getElementById('resultSub').textContent=`${game.scores[0]} - ${game.scores[1]}`;showScreen('result');}
  else{showMessage(winner===0?'YOU WIN':'YOU LOSE',1400);setTimeout(()=>{game.players.forEach((p,i)=>{p.hp=100;p.meter=Math.min(50,p.meter);p.x=i===0?170:630;p.y=0;p.vx=0;p.vy=0;p.hitstun=0;p.blockStun=0;p.attackTimer=0;p.state='idle';p.facing=i===0?1:-1;p.knockdown=0;p.juggle=0;p.combo=0;});game.projectiles=[];projectiles3d.forEach(m=>scene.remove(m));projectiles3d=[];fx.forEach(f=>scene.remove(f.mesh));fx=[];game.timer=99;game.over=false;game.round++;game.intro=60;document.getElementById('timer').textContent='99';showMessage('ROUND '+game.round,700);setTimeout(()=>showMessage('FIGHT!',600),800);animId=requestAnimationFrame(loop);},1600);}
}

showScreen('menu');
