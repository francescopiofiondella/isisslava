import {A,prop,tint,centered,shade} from './assets.js';
const COL={static:'#4fc765',move:'#2f9bff',crumble:'#f0913a',vanish:'#b65cff',slip:'#8fe6ff',bounce:'#ff4f9a',belt:'#5a6275'},ICON={move:'↔',crumble:'💥',vanish:'👻',slip:'❄️',bounce:'⬆',belt:'▼▼'},MATS={};
function mats(t){if(MATS[t])return MATS[t];const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle=COL[t];x.fillRect(0,0,256,256);x.strokeStyle='#fff';x.lineWidth=20;x.strokeRect(10,10,236,236);x.font='bold 120px system-ui';x.textAlign='center';x.textBaseline='middle';x.fillStyle='#fff';x.fillText(ICON[t]||'',128,136);
 const top=new THREE.MeshStandardMaterial({map:new THREE.CanvasTexture(c),roughness:.8}),side=new THREE.MeshStandardMaterial({color:new THREE.Color(COL[t]).multiplyScalar(.45),roughness:.9});return MATS[t]=[side,top]}
const SK={static:['plat_green'],move:['plat_blue'],crumble:['plat_yellow',0xffb468],vanish:['plat_blue',0xd68cff],slip:['plat_blue',0xc4f4ff],bounce:['plat_red'],belt:['plat_green',0x8b93a5]},DC={},DG=new THREE.PlaneGeometry(1,1);
// icona sopra la piattaforma: spiega il tipo (salta, crolla, scivola...)
function decal(t){if(DC[t])return DC[t];const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.font='bold '+(t==='belt'?56:84)+'px system-ui';x.textAlign='center';x.textBaseline='middle';x.lineWidth=10;x.lineJoin='round';x.strokeStyle='rgba(0,0,0,.55)';x.strokeText(ICON[t],64,70);x.fillStyle='#fff';x.fillText(ICON[t],64,70);
 return DC[t]=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2})}
function vis(w,d,type){const g=new THREE.Group(),[n,tc]=SK[type],s=prop(n);if(tc)tint(s,tc);s.scale.set(w/4,.8,d/4);s.position.y=-.4;s.traverse(m=>{if(m.isMesh)m.castShadow=m.receiveShadow=true});g.add(s);const k=Math.min(w,d);
 if(type==='bounce'){const t=prop('tramp'),f=k*.82/7.2;t.scale.set(f,.4,f);t.position.y=.42;shade(t);g.add(t)}
 else if(type!=='static'&&k>=4.5){const m=new THREE.Mesh(DG,decal(type));m.rotation.x=-Math.PI/2;m.position.y=.42;m.scale.setScalar(k*.55);g.add(m)}
 return g}
function box(w,d,type){const bg=new THREE.BoxGeometry(w,.8,d);bg.clearGroups();bg.addGroup(0,12,0);bg.addGroup(12,6,1);bg.addGroup(18,18,0);return new THREE.Mesh(bg,mats(type))}
export function pickup(ty,c){const kn=hasK(),o=A.props&&prop(kn&&ty==='gem'?'k_jewel':kn&&ty==='coin'?'k_coin':kn&&ty==='jump'?'k_spring':ty==='coin'||ty==='gem'?'coin':ty==='speed'?'bolt':'springpad');
 if(o&&ty==='gem'&&kn){o.scale.setScalar(3.4);tint(o,0xffffff,0x3a1050);return centered(o)}
 if(o){o.scale.setScalar(kn&&ty==='coin'?3.3:kn&&ty==='jump'?2.4:ty==='coin'?1.15:ty==='speed'?1.5:.95);tint(o,0xffffff,ty==='coin'?0x4a3000:ty==='speed'?0x6a5000:0x004a18);return centered(o)}
 return new THREE.Mesh(ty==='coin'||ty==='gem'?new THREE.CylinderGeometry(.6,.6,.16,20).rotateX(Math.PI/2):new THREE.OctahedronGeometry(.75),new THREE.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:.6}))}
function rock(i,rk){const o=A.props&&prop(i%2?'rock1':'rock3');if(!o)return new THREE.Mesh(new THREE.DodecahedronGeometry(2+Math.random()*3),rk);tint(o,0x8a6e6e);o.scale.setScalar((i%2?3.2:2.6)+Math.random()*2.2);o.rotation.y=Math.random()*6.28;return shade(o)}

// ---- Pezzi Kenney (Platformer Kit / Minigolf Kit): blocchi scalati e "piastrellati" sul collider a scatola ----
const hasK=()=>!!(A.props&&A.props.k_grass);
function kvis(w,d,type,th){const g=new THREE.Group();let n='k_grass',ms=2.08,mh=1,t=1.2,tc=null,ts=6.5;
 if(type==='move'){n='k_move_b';ms=1;mh=.5;t=.8;ts=99}
 else if(type==='crumble'){n=th==='b'?'k_plat2':'k_plat';ms=1;mh=th==='b'?.21:.2;t=.5;ts=99}
 else if(type==='belt'){n='k_conv';ms=1;mh=.35;t=.7;ts=3.5}
 else if(type==='bounce'){n='k_grass_low';mh=.5;t=.9}
 else if(type==='slip'){n='k_snow';tc=0xbfe4ff}
 else if(type==='vanish'){n='k_snow';tc=0xb88cff}
 else if(th==='snow')n='k_snow';
 const nx=Math.max(1,Math.round(w/ts)),nz=Math.max(1,Math.round(d/ts)),tw=w/nx,td=d/nz;
 for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const s=prop(n);if(tc)tint(s,tc);s.scale.set(tw/ms,t/mh,td/ms);s.position.set(-w/2+tw*(i+.5),.4-t,-d/2+td*(j+.5));s.traverse(m=>{if(m.isMesh)m.castShadow=m.receiveShadow=true});g.add(s)}
 const k=Math.min(w,d);
 if(type==='bounce'){const tr=prop('tramp'),f=k*.82/7.2;tr.scale.set(f,.4,f);tr.position.y=.42;shade(tr);g.add(tr)}
 else if((type==='slip'||type==='vanish')&&k>=4.5){const m=new THREE.Mesh(DG,decal(type));m.rotation.x=-Math.PI/2;m.position.y=.42;m.scale.setScalar(k*.55);g.add(m)}
 return g}
// piazza un pezzo di decorazione (nessuna collisione)
export function put(g,n,x,y,z,s=1,ry=0,tc){const o=prop(n);if(!o)return null;if(tc!=null)tint(o,tc);o.scale.setScalar(s);o.position.set(x,y,z);o.rotation.y=ry;shade(o);g.add(o);return o}
// isolotti di roccia con pini attorno all'arena (sullo sfondo, nella lava)
export function islands(g,y,n=12,r0=34,r1=52,cz=0){if(!A.props||!A.props.k_rocks)return;for(let i=0;i<n;i++){const a=i*6.283/n+Math.random()*.35,r=r0+Math.random()*(r1-r0),x=Math.cos(a)*r,z=cz+Math.sin(a)*r,s=10+Math.random()*7;put(g,'k_rocks',x,y,z,s,Math.random()*6.28,0xb4a4a4);if(i%2===0)put(g,'k_pine',x,y+s*.3,z,s*.28,Math.random()*6.28);else if(i%3===1)put(g,'k_pines',x+1,y+s*.3,z,s*.3,0);else put(g,'kp_tree_snow',x+.5,y+s*.3,z,s*.26,Math.random()*6.28)}}
export class Plat{constructor(s,x,y,z,w,d,type,theme){this.w=w;this.d=d;this.h=.8;this.type=type;this.slip=type==='slip';this.o=new THREE.Vector3(x,y-.4,z);this.ph=((Plat.n=(Plat.n||0)+1)*2.399)%6;
 this.mesh=hasK()?kvis(w,d,type,theme):A.props?vis(w,d,type):box(w,d,type);this.bz=type==='belt'?3.5:0;if(type==='move'&&this.ph<=3)this.mesh.rotation.y=Math.PI/2;this.mesh.castShadow=this.mesh.receiveShadow=true;s.add(this.mesh);this.reset()}
 top(){return this.mesh.position.y+.4}
 reset(){this.solid=true;this.crum=false;this.timer=0;this.dx=this.dz=0;this.mesh.position.copy(this.o);this.mesh.visible=true}
 touch(){if(this.type==='crumble'&&!this.crum){this.crum=true;this.timer=this.delay||1.15}}
 update(t,dt){const m=this.mesh.position;this.dx=this.dz=0;
  if(this.type==='move'){const ox=m.x,oz=m.z,s=Math.sin(t*.9+this.ph)*3.5;if(this.ph>3)m.x=this.o.x+s;else m.z=this.o.z+s;this.dx=m.x-ox;this.dz=m.z-oz}
  else if(this.type==='crumble'&&this.crum){this.timer-=dt;m.x=this.o.x+Math.sin(t*70)*.05;if(this.timer<=0){this.solid=false;m.y-=15*dt;if(m.y<-40)this.mesh.visible=false;if(this.regen&&this.timer<-3)this.reset()}}
  else if(this.type==='vanish'){const c=(t+this.ph)%4;this.solid=c<2.8;this.mesh.visible=this.solid&&(c<2.2||Math.floor(t*10)%2===0)}}}
export class Arena{constructor(s){const K=hasK(),Z=[6.5,5.5,6.5,5];this.plats=[new Plat(s,0,0,0,16,16,'static')];this.pickups=[];const T=['static','move','bounce','crumble','slip','static','belt','vanish','crumble'];
 // torre a spirale: due bracci con piattaforme di taglia variabile, erba in basso e neve in alto
 for(let k=0;k<2;k++)for(let i=0;i<32;i++){const a=i*.55+k*Math.PI,r=11+(i%3)*2.5,y=1.2+i*.95,z=K?Z[(i+k)%4]:6.5,q=new Plat(s,Math.cos(a)*r,y,Math.sin(a)*r,z,z,T[(i+k*3)%9],y>18?'snow':'grass');this.plats.push(q);
  if(K&&q.type==='static'&&i%2===0){const sn=y>18,pn=sn&&i%4===0;put(s,pn?'kp_tree_pine_snow':sn?'k_stones':i%4===0?'k_flowers':i%6===2?'kp_flowers_tall':'k_mush',q.o.x+z*.3,y,q.o.z-z*.3,pn?1.5:2.2,i);if(!sn&&i%6===0)put(s,'kp_plant',q.o.x-z*.3,y,q.o.z+z*.28,2.4,i*2)}
  const ty=i%3===1?'coin':i%8===6?'gem':i%5===3?(k?'jump':'speed'):null;if(ty){const c=ty==='gem'?0xff5ad8:ty==='coin'?0xffd23f:ty==='speed'?0x33e0ff:0x44ff66;const m=pickup(ty,c);s.add(m);this.pickups.push({mesh:m,plat:q,type:ty,ph:Math.random()*6,got:false})}}
 this.plats.push(new Plat(s,0,32,0,11,11,'static','snow'));
 if(K){for(const sx of[-1,1]){put(s,'g_flag',sx*4.3,32,sx*4.3,5);put(s,'kp_tree_pine_snow',sx*4.3,32,-sx*4.3,3.2,sx)}put(s,'kp_chest',0,32,0,3.4,.4);
  // angoli della piattaforma di partenza: casse, botti e un piccolo bottino
  put(s,'kp_crate_strong',7,0,7,2.6,.3);put(s,'k_crate',7,2.6*.6,7,2.2,.9);put(s,'kp_crate_item',5.2,0,7.2,2.4,0);put(s,'k_barrel',-7,0,7,2.6,0);put(s,'k_barrel',-5.3,0,7.4,2.2,1);put(s,'kp_chest',-7,0,-7,2.6,2.4);put(s,'k_crate',7,0,-7,2.4,.5);
  put(s,'g_windmill',-60,-3,-34,14,.7);put(s,'g_windmill',62,-3,-22,12,-.5);put(s,'k_sign',-6.6,0,0,3,1.57);put(s,'k_arrows',0,0,-7.2,3.2,0);this.star=put(s,'k_star',0,37,0,9)}
 else if(A.props)for(const sx of[-1,1]){const f=prop('flag');f.scale.setScalar(2.2);f.position.set(sx*4.3,32,sx*4.3);shade(f);s.add(f)}
 if(K&&A.props.k_rocks)islands(s,-3,14,36,52);
 else{const rk=new THREE.MeshStandardMaterial({color:0x3b2a30,flatShading:true,roughness:1});for(let i=0;i<14;i++){const a=i*.45,r=34+Math.random()*14,m=rock(i,rk);m.position.set(Math.cos(a)*r,-2+Math.random()*5,Math.sin(a)*r);m.castShadow=true;s.add(m)}}}
 reset(){this.plats.forEach(p=>p.reset());this.pickups.forEach(k=>{k.got=false;k.mesh.visible=true})}
 update(t,dt){if(this.star){this.star.rotation.y=t*1.6;this.star.position.y=37+Math.sin(t*2)*.6}for(const p of this.plats)p.update(t,dt);for(const k of this.pickups){const m=k.plat.mesh.position;k.mesh.position.set(m.x,m.y+1.7+Math.sin(t*3+k.ph)*.15,m.z);k.mesh.rotation.y=t*2;if(!k.got)k.mesh.visible=k.plat.solid}}}
