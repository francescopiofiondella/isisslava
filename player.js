import {A,HEROES,has} from './assets.js';
const M=(c,e)=>new THREE.MeshStandardMaterial({color:c,roughness:.55,emissive:e||0,emissiveIntensity:.15});
let OUT;const B=(g,m,x,y,z)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;if(!m.isMeshBasicMaterial){if(!OUT)OUT=new THREE.MeshBasicMaterial({color:0x12060c,side:THREE.BackSide});const e=new THREE.Mesh(g,OUT);e.scale.setScalar(1.12);o.add(e)}return o};
function limb(x,y,w,h,col){const p=new THREE.Group();p.position.set(x,y,0);p.add(B(new THREE.BoxGeometry(w,h,w),M(col),0,-h/2,0));return p}
export function buildChar(l){if(has()&&l.ch!==undefined)return hero(l.ch);const g=new THREE.Group(),sk=new THREE.Color(l.skin);
 const body=B(new THREE.CylinderGeometry(.45,.55,.9,10),M(l.color),0,.85,0),head=B(new THREE.SphereGeometry(.56,18,14),M(l.skin),0,1.75,0);
 const eye=new THREE.MeshBasicMaterial({color:0x111111});
 const wh=new THREE.MeshBasicMaterial({color:0xffffff});g.add(body,head);for(const s of[-.2,.2])g.add(B(new THREE.SphereGeometry(.16,10,8),wh,s,1.8,.45),B(new THREE.SphereGeometry(.08,8,6),eye,s,1.8,.58));
 const u=g.userData={body,armL:limb(-.62,1.2,.22,.7,l.skin),armR:limb(.62,1.2,.22,.7,l.skin),legL:limb(-.25,.45,.28,.45,0x333344),legR:limb(.25,.45,.28,.45,0x333344)};
 g.add(u.armL,u.armR,u.legL,u.legR);
 if(l.hat===1)g.add(B(new THREE.ConeGeometry(.35,.7,10),M(0xe63946),0,2.5,0));
 if(l.hat===2){g.add(B(new THREE.CylinderGeometry(.3,.3,.55,12),M(0x222222),0,2.45,0),B(new THREE.CylinderGeometry(.55,.55,.06,14),M(0x222222),0,2.22,0))}
 if(l.hat===3)g.add(B(new THREE.CylinderGeometry(.4,.3,.3,5),M(0xffc800,0x664400),0,2.33,0));
 if(l.acc===1)g.add(B(new THREE.BoxGeometry(.8,.18,.1),M(0x111111),0,1.8,.66));
 if(l.acc===2)g.add(B(new THREE.BoxGeometry(.55,.65,.3),M(0x8d5524),0,1,-.55));
 if(l.acc===3)g.add(B(new THREE.BoxGeometry(.9,1,.05),M(0xc1121f),0,1,-.52));
 return g}
// Animazioni procedurali: idle, run, jump, fall, dead (eliminazione)
export function anim(g,s,sp,t){if(g.userData.hero)return animHero(g,s,sp);const u=g.userData;if(s==='dead'){g.rotation.y+=.3;g.scale.multiplyScalar(.96);return}
 let l=0,a=0;u.body.scale.y=1;
 if(s==='run'){const w=t*(8+sp);l=Math.sin(w)*.9;a=-Math.sin(w)*.9}else if(s==='jump'){l=.5;a=-2.6}else if(s==='fall'){l=Math.sin(t*20)*.5;a=-2+Math.sin(t*25)*.4}else{u.body.scale.y=1+Math.sin(t*3)*.03;a=Math.sin(t*2)*.1}
 u.legL.rotation.x=l;u.legR.rotation.x=-l;u.armL.rotation.x=a;u.armR.rotation.x=-a}
export function tag(text,color='#fff'){const c=document.createElement('canvas');c.width=256;c.height=64;const x=c.getContext('2d');x.font='900 40px system-ui';x.textAlign='center';x.textBaseline='middle';x.lineWidth=9;x.lineJoin='round';x.strokeText(text,128,32,240);x.fillStyle=color;x.fillText(text,128,32,240);
 const s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),depthTest:false}));s.scale.set(2.4,.6,1);s.position.y=3.15;return s}
export class Player{constructor(name,look,bot){this.name=name;this.bot=bot;this.mesh=buildChar(look);this.mesh.scale.setScalar(1.35);this.vel=new THREE.Vector3();this.alive=true;this.jumps=0;this.coyote=0;this.grounded=false;this.slip=false;this.in={x:0,z:0,jump:false,run:false};this.fx={speed:0,jump:0};this.coins=0;this.rank=0;this.deathT=0;this.t=Math.random()*9}
 get pos(){return this.mesh.position}
 snap(){return{n:this.name,x:this.pos.x,y:this.pos.y,z:this.pos.z,r:this.mesh.rotation.y,a:this.alive}}}

// Eroi KayKit (rigged): scheletro clonato + AnimationMixer per personaggio
const HS=.95,AN={idle:'Idle_A',run:'Running_A',jump:'Jump_Start',fall:'Jump_Idle'};
function hero(i){const o=THREE.SkeletonUtils.clone(A.heroes[HEROES[((i|0)%HEROES.length+HEROES.length)%HEROES.length]]),w=new THREE.Group(),mx=new THREE.AnimationMixer(o),ac={};
 o.scale.setScalar(HS);o.traverse(m=>{if(m.isMesh){m.castShadow=true;m.frustumCulled=false}});w.add(o);
 for(const k in A.clips)ac[k]=mx.clipAction(A.clips[k]);ac.Jump_Start.setLoop(THREE.LoopOnce,1);ac.Jump_Start.clampWhenFinished=true;
 w.userData={hero:true,mx,ac,cur:null,lt:performance.now()/1e3};return w}
function animHero(g,s,sp){const u=g.userData,now=performance.now()/1e3,dt=Math.min(.1,Math.max(0,now-u.lt));u.lt=now;
 if(s==='dead'){g.rotation.y+=.3;g.scale.multiplyScalar(.96)}
 const nm=AN[s==='dead'?'fall':s]||'Idle_A';
 if(u.cur!==nm){const n=u.ac[nm],p=u.cur&&u.ac[u.cur];n.reset().fadeIn(.12).play();if(p)p.fadeOut(.12);u.cur=nm}
 if(nm==='Running_A')u.ac[nm].timeScale=.75+sp/12;
 u.mx.update(dt)}
