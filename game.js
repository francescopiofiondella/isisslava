import {CFG,save,persist,lookOf,LOOK,lavaY} from './config.js';
import {Arena} from './arena.js';import {Lava} from './lava.js';import {Bars} from './obstacles.js';
import {Player,buildChar,anim,tag} from './player.js';import {step} from './physics.js';import {botThink} from './bots.js';import {Audio} from './audio.js';import {MP} from './multiplayer.js';
const grad=(...k)=>{const g=document.createElement('canvas');g.width=2;g.height=128;const x=g.getContext('2d'),r=x.createLinearGradient(0,0,0,128);k.forEach((c,i)=>r.addColorStop(i/(k.length-1),c));x.fillStyle=r;x.fillRect(0,0,2,128);return new THREE.CanvasTexture(g)};
import {MODES} from './modes.js';
const NAMES=['Fiammetta','Magma','Cenere','Scintilla','Basalto','Vulcano','Lapillo','Zolfo','Brace'];
export class Game{constructor(cv,ui,ctl){this.ui=ui;this.ctl=ctl;this.state='menu';this.t=0;this.tt=0;this.players=[];this.n=8;this.clock=new THREE.Clock();this.fa=0;this.fc=0;
 const r=this.r=new THREE.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFShadowMap;
 const s=this.scene=new THREE.Scene(),g=document.createElement('canvas');g.width=2;g.height=128;const x=g.getContext('2d'),gr=x.createLinearGradient(0,0,0,128);gr.addColorStop(0,'#0f1b4c');gr.addColorStop(.6,'#5b3f99');gr.addColorStop(1,'#ff9a4a');x.fillStyle=gr;x.fillRect(0,0,2,128);
 s.background=new THREE.CanvasTexture(g);s.fog=new THREE.Fog(0x7a4a80,70,230);this.cam=new THREE.PerspectiveCamera(55,1,.1,400);
 s.add(new THREE.HemisphereLight(0xffffff,0x804030,.65));const d=this.sun=new THREE.DirectionalLight(0xffffff,.55);d.position.set(18,40,14);d.castShadow=true;d.shadow.mapSize.set(1024,1024);Object.assign(d.shadow.camera,{left:-28,right:28,top:28,bottom:-28,near:1,far:100});s.add(d);
 this.glow=new THREE.PointLight(0xff5a1a,.5,70);s.add(this.glow);
 const v=new THREE.Mesh(new THREE.ConeGeometry(50,70,9),new THREE.MeshStandardMaterial({color:0x2d2024,flatShading:true,roughness:1}));v.position.set(0,5,-120);s.add(v);
 const cr=new THREE.Mesh(new THREE.CylinderGeometry(10,12,2,9),new THREE.MeshBasicMaterial({color:0xff6a1a}));cr.position.set(0,40,-120);s.add(cr);
 this.tg=new THREE.Vector3();const mk=this.mark=new THREE.Mesh(new THREE.RingGeometry(.6,.9,28),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.8,depthWrite:false}));mk.rotation.x=-Math.PI/2;mk.visible=false;s.add(mk);this.lava=new Lava(s);const lg=this.lg=new THREE.Group();s.add(lg);this.arena=new Arena(lg);this.bars=new Bars(lg,this.arena);this.lw=[this.arena,this.bars];this.mode='lava';this.sky=s.background;this.sky2=grad('#1466d6','#4fc3ff','#c8f4ff');const pd=this.pod=new THREE.Mesh(new THREE.CylinderGeometry(1.9,2.2,.6,32),new THREE.MeshStandardMaterial({color:0xffd23f}));pd.position.y=-.3;s.add(pd);this.setQ(save.q===2?2:0);this.resize();
 addEventListener('resize',()=>this.resize());addEventListener('orientationchange',()=>setTimeout(()=>this.resize(),200));
 const pz=v=>()=>{this.paused=v;this.clock.getDelta()};document.addEventListener('visibilitychange',()=>pz(document.hidden)());addEventListener('blur',pz(true));addEventListener('focus',pz(false));
 this.refreshAvatar();this.scenery(true);this.loop()}
 scenery(m){this.pod.visible=m;this.lg.visible=!m&&this.mode==='lava';this.lava.mesh.visible=!m;this.lava.sp.pts.visible=!m&&this.lvl<2;this.scene.background=m?this.sky2:this.sky}
 setMode(m){if(this.wg){this.scene.remove(this.wg);this.wg.traverse(o=>o.isMesh&&o.geometry.dispose());this.wg=null}this.mode=m;if(m==='lava')[this.arena,this.bars]=this.lw;else{this.wg=new THREE.Group();this.scene.add(this.wg);this.arena=MODES[m].build(this.wg);this.bars=this.arena.bars}}
 setQ(l){this.lvl=l;this.r.setPixelRatio(l===0?Math.min(devicePixelRatio,2):l===1?1:.75);this.sun.castShadow=l===0;this.lava.setQ(l)}
 resize(){this.r.setSize(innerWidth,innerHeight,false);const a=innerWidth/innerHeight;this.cam.aspect=a;this.cam.fov=a<1?75:55;this.cam.updateProjectionMatrix()}
 refreshAvatar(){if(this.av)this.scene.remove(this.av);this.av=buildChar(lookOf(save.look));this.av.scale.setScalar(1.3);if(this.state==='menu')this.scene.add(this.av)}
 clearPlayers(){this.players.forEach(p=>this.scene.remove(p.mesh));this.players=[]}
 menu(){if(this.online){MP.leaveRoom();this.online=false}this.clearPlayers();this.state='menu';this.mark.visible=false;this.setMode('lava');this.arena.reset();this.ctl.reset();this.scenery(true);this.lava.reset();this.refreshAvatar();this.ui.menu();Audio.stopMusic();Audio.want=false}
 start(n=8,roster,mode='lava'){Audio.init();this.clearPlayers();this.scene.remove(this.av);this.setMode(roster?'lava':mode);this.scenery(false);this.bars.b.forEach(b=>b.g.visible=true);this.n=n;this.t=0;this.sendT=0;this.me=null;this.state='count';this.cd=3;this.arena.reset();this.lava.reset();
  const nm=NAMES.slice().sort(()=>Math.random()-.5);this.online=!!roster;if(roster){n=this.n=roster.length;roster.forEach((r,i)=>{const mine=r.id===MP.uid,p=new Player(r.name,r.look,false),a=i/n*6.283;p.id=r.id;p.remote=!mine;p.pos.set(Math.cos(a)*4,0,Math.sin(a)*4);p.tgt=p.pos.clone();this.scene.add(p.mesh);this.players.push(p);if(mine)this.me=p})}else for(let i=0;i<n;i++){const bot=i>0,lk=bot?{color:LOOK.colors[i%8],hat:i%4,acc:(i*3)%4,skin:LOOK.skins[i%5]}:lookOf(save.look),p=new Player(bot?nm[i]:save.name,lk,bot),a=i/n*6.283;p.pos.set(Math.cos(a)*4,0,Math.sin(a)*4);this.scene.add(p.mesh);this.players.push(p)}
  if(!roster)this.me=this.players[0];const sp=MODES[this.mode].spawn;if(sp)this.players.forEach((p,i)=>{const[x,z]=sp(i,this.players.length);p.pos.set(x,0,z)});this.players.forEach(p=>p.mesh.add(p===this.me?tag('▼ TU','#ffd23f'):tag(p.name)));this.ctl.reset();this.tg.copy(this.me.pos);this.ui.hud();Audio.startMusic();try{document.documentElement.requestFullscreen().then(()=>screen.orientation.lock('landscape')).catch(()=>{})}catch(e){}}
 loop(){requestAnimationFrame(()=>this.loop());if(this.paused)return;const dt=Math.min(this.clock.getDelta(),.05);this.frame(dt);this.r.render(this.scene,this.cam);
  this.fa+=dt;this.fc++;if(this.fa>2){if(this.fc/this.fa<38&&this.lvl<2&&save.q===0)this.setQ(this.lvl+1);this.fa=this.fc=0}}
 frame(dt){const tt=this.tt+=dt,c=this.cam,L=this.lava;
  if(this.state==='menu'){this.glow.position.set(0,4,4);c.position.set(0,2.8,7.6);c.lookAt(0,1.7,0);this.av.rotation.y=Math.sin(tt*.8)*.3-this.ctl.yaw;anim(this.av,Math.sin(tt*1.5)>.92?'jump':'idle',0,tt);return}
  if(this.state==='count'){this.cd-=dt;this.ui.banner(Math.ceil(this.cd)||1);L.update(tt,dt,this.mode==='lava'?lavaY(0):-9);for(const p of this.players)anim(p.mesh,'idle',0,tt+p.t);if(this.cd<=0){this.state='play';this.ui.banner('VIA!',800);this.ui.toast(MODES[this.mode].desc)}}
  else{this.update(dt);
   if(this.state==='dying'){this.dy-=dt;if(this.dy<=0&&!this.online){let n=0;while(this.players.filter(p=>p.alive).length>1&&n++<9000)this.update(1/30,true);this.players.filter(p=>p.alive).slice(1).forEach(p=>this.kill(p,true));this.check()}}
   if(this.state==='end'){this.endT-=dt;if(this.endT<=0)this.results()}}
  const al=this.players.filter(p=>p.alive),F=this.me.alive?this.me:(al[0]||this.me),P=F.pos;this.glow.position.set(0,L.y+4,0);
  this.follow(P,dt);
  if((this.ut=(this.ut||0)-dt)>0)return;this.ut=.1;const so=al.slice().sort((a,b)=>this.mode==='race'?a.pos.z-b.pos.z:b.pos.y-a.pos.y);this.ui.upd({t:this.t,info:this.mode==='lava'?'🌋 '+(L.y-CFG.lava0).toFixed(1)+'m':this.mode==='race'?'🏁 '+Math.max(0,Math.min(100,-this.me.pos.z/.71|0))+'%':MODES[this.mode].icon+' '+MODES[this.mode].name,left:al.length,n:this.n,name:this.me.name,rank:this.me.alive?so.indexOf(this.me)+1:this.me.rank,dist:this.me.alive&&this.mode==='lava'?this.me.pos.y-L.y:99})}
 follow(P,dt){const c=this.cam,C=this.ctl,t=this.tg,k=1-Math.exp(-14*dt);C.tick(dt);t.x+=(P.x-t.x)*k;t.z+=(P.z-t.z)*k;t.y+=(P.y-t.y)*(1-Math.exp(-8*dt));
  const h=Math.cos(C.pitch)*11.5;c.position.set(t.x+Math.sin(C.yaw)*h,t.y+1.8+Math.sin(C.pitch)*11.5,t.z+Math.cos(C.yaw)*h);c.lookAt(t.x,t.y+1.8,t.z);
  let y=-1e9;for(const q of this.arena.plats){const m=q.mesh.position;if(q.solid&&Math.abs(P.x-m.x)<q.w/2+.3&&Math.abs(P.z-m.z)<q.d/2+.3&&q.top()<=P.y+.1)y=Math.max(y,q.top())}
  this.mark.visible=this.me.alive&&y>this.lava.y;this.mark.position.set(P.x,y+.04,P.z)}
 update(dt,q){const t=this.t+=dt,L=this.lava,pl=this.players;L.update(t,dt,this.mode==='lava'?lavaY(t):-9);this.arena.update(t,dt);this.bars.update(t,dt,pl);
  for(const p of pl){if(!p.alive){if(!q)anim(p.mesh,'dead',0,t);continue}
   if(p.remote){this.remote(p,dt);continue}if(p.bot)(this.arena.bot||botThink)(p,this,dt);else{const c=this.ctl.read();p.in.x=c.x;p.in.z=c.z;p.in.run=c.run;if(c.jump)p.in.jump=true}
   if(step(p,dt,this.arena.plats)&&!q)Audio.sfx('jump');if(this.online&&p===this.me&&(this.sendT-=dt)<=0){this.sendT=1/CFG.syncHz;MP.sendState({id:p.id,x:p.pos.x,y:p.pos.y,z:p.pos.z,vx:p.vel.x,vz:p.vel.z,s:!p.grounded?(p.vel.y>0?'jump':'fall'):Math.hypot(p.vel.x,p.vel.z)>1?'run':'idle'})}p.fx.speed=Math.max(0,p.fx.speed-dt);p.fx.jump=Math.max(0,p.fx.jump-dt);
   for(const k of this.arena.pickups){if(k.got||!k.mesh.visible)continue;const m=k.mesh.position;if(Math.abs(m.x-p.pos.x)<1.1&&Math.abs(m.z-p.pos.z)<1.1&&Math.abs(m.y-p.pos.y-1)<1.6){k.got=true;k.mesh.visible=false;this.pick(p,k,q)}}
   if(this.mode==='race'){if(p.grounded){if(p.on.type==='static'||p.on.type==='slip')p.cp=p.on;if(p.pos.z<MODES.race.finish){p.done=true;p.alive=false;p.rank=pl.filter(x=>x.done).length;p.deathT=t}}
    if(p.pos.y<L.y+1){const m=(p.cp||this.arena.plats[0]).mesh.position;p.on=p.cp;p.pos.set(m.x+Math.random()*4-2,m.y+2,m.z);p.vel.set(0,0,0)}}else if(p.pos.y<L.y-.05||p.pos.y<-40)this.kill(p,q)}
  for(let i=0;i<pl.length;i++)for(let j=i+1;j<pl.length;j++){const a=pl[i],b=pl[j];if(!a.alive||!b.alive)continue;const dx=b.pos.x-a.pos.x,dz=b.pos.z-a.pos.z,d=Math.hypot(dx,dz);if(d<1.2&&d>.001&&Math.abs(a.pos.y-b.pos.y)<1.6){const o=(1.2-d)/2/d;a.pos.x-=dx*o;a.pos.z-=dz*o;b.pos.x+=dx*o;b.pos.z+=dz*o}}
  if(!q)for(const p of pl){if(!p.alive||p.remote)continue;const v=p.vel,sp=Math.hypot(v.x,v.z);if(sp>.6){let a=Math.atan2(v.x,v.z)-p.mesh.rotation.y;a=Math.atan2(Math.sin(a),Math.cos(a));p.mesh.rotation.y+=a*(1-Math.exp(-18*dt))}anim(p.mesh,!p.grounded?(v.y>0?'jump':'fall'):sp>1?'run':'idle',sp,t+p.t)}
  this.check()}
 pick(p,k,q){if(k.type==='coin'){p.coins++;if(!q&&p===this.me)Audio.sfx('coin')}else{p.fx[k.type]=6;if(p===this.me){this.ui.toast(k.type==='speed'?'⚡ VELOCITÀ!':'🦘 SUPER SALTO!');Audio.sfx('coin')}}}
 kill(p,q){p.alive=false;p.deathT=this.t;if(p===this.me&&navigator.vibrate)navigator.vibrate(180);p.rank=this.players.filter(x=>x.alive).length+1;if(!q){this.lava.burst.emit(p.pos.x,this.lava.y,p.pos.z);Audio.sfx('elim')}
  if(this.online&&p===this.me)MP.sendDead({id:p.id});if(p===this.me&&this.state==='play'){this.state='dying';this.dy=1.6}}
 check(){if(this.state!=='play'&&this.state!=='dying')return;
  if(this.mode==='race'){const me=this.me;if(me.done||this.t>90){let r=this.players.filter(p=>p.done).length;this.players.filter(p=>!p.done).sort((a,b)=>a.pos.z-b.pos.z).forEach(p=>{p.rank=++r;p.deathT=this.t});this.state='end';this.endT=1.2;if(me.rank===1)Audio.sfx('win')}return}const a=this.players.filter(p=>p.alive);if(a.length>1)return;
  if(a[0]){a[0].rank=1;a[0].deathT=this.t}else{const w=this.players.slice().sort((x,y)=>y.deathT-x.deathT)[0];w.rank=1;}
  this.state='end';this.endT=this.me.alive?2:.3;if(this.me.rank===1)Audio.sfx('win')}
 remote(p,dt){if((p.age=(p.age||0)+dt)<.25){p.tgt.x+=p.vel.x*dt;p.tgt.z+=p.vel.z*dt}p.pos.lerp(p.tgt,Math.min(1,dt*12));const v=p.vel,sp=Math.hypot(v.x,v.z);if(sp>.6){let a=Math.atan2(v.x,v.z)-p.mesh.rotation.y;a=Math.atan2(Math.sin(a),Math.cos(a));p.mesh.rotation.y+=a*(1-Math.exp(-18*dt))}anim(p.mesh,p.st||'idle',sp,this.t+p.t)}
 onState(s){const p=this.players.find(x=>x.id===s.id);if(p&&p.remote){p.tgt.set(s.x,s.y,s.z);p.vel.set(s.vx,0,s.vz);p.st=s.s;p.age=0}}
 onDead(m){const p=this.players.find(x=>x.id===m.id);if(p&&p.alive&&p.remote)this.kill(p,false)}
 drop(id){const p=this.players.find(x=>x.id===id);if(p&&p.alive&&p.remote&&this.online&&(this.state==='play'||this.state==='dying'||this.state==='count'))this.kill(p,false)}
 results(){this.state='over';if(this.online)MP.finish(this.me.rank,Math.round(this.me.deathT),this.n);const res=this.players.slice().sort((a,b)=>a.rank-b.rank),me=this.me,gain=me.coins+(me.rank===1?10:3);save.coins+=gain;
  if(this.mode==='lava')save.best.push({t:Math.round(me.deathT),r:me.rank,n:this.n});save.best.sort((a,b)=>b.t-a.t);save.best=save.best.slice(0,8);persist();this.ui.over(res,me,gain)}}
