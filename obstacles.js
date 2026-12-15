import {A,prop,shade} from './assets.js';
const barM=len=>{const b=prop('bar_red');b.scale.set(len/4,.7,.7);b.position.y=-.35;const g=new THREE.Group();g.add(shade(b));for(const sx of[-1,1]){const k=prop('k_spike');if(!k)break;k.scale.setScalar(1.6);k.position.set(sx*len/2,-.72,0);g.add(shade(k))}return g};
function trap(k,hx,hy,hz){const g=new THREE.Group(),o=prop(k==='wall'?'bar_red':k==='ball'?'bomb':'spikecyl');if(k==='wall'){o.rotation.y=Math.PI/2;o.scale.set(hz*2/4,hy*2,hx*2);o.position.y=-hy}g.add(shade(o));return g}
// Barre rotanti sulla piattaforma centrale e su quella finale
export class Bars{constructor(s,ar,spec){this.s=s;this.traps=[];this.b=(spec||[[ar.plats[0],13,1.1],[ar.plats[ar.plats.length-1],8,1.8]]).map(([pl,len,spd,yo=1.3,hm=1.7,pw=14,rp=80])=>{const g=new THREE.Group(),m=new THREE.MeshStandardMaterial({color:0xe63946,emissive:0x550000});const bar=A.props?barM(len):new THREE.Mesh(new THREE.BoxGeometry(len,.7,.7),m);bar.castShadow=true;g.add(bar,new THREE.Mesh(new THREE.CylinderGeometry(.4,.4,1.2,8),m));g.position.set(pl.o.x,pl.o.y+yo,pl.o.z);s.add(g);return{g,pl,len,spd,hm,pw,rp,th:spd<0?1.57:0}});if(!spec)ar.plats.filter(p=>p.type==='static').slice(1,-1).forEach((p,i)=>this.add('wall',p.o.x,p.top(),p.o.z,{a:2.4,v:1.6,ph:i*2}))}
 add(k,x,y,z,{a=4,v=1.5,ph=0,from=0}={}){const[hx,hy,hz]=k==='wall'?[.5,.6,1.6]:[1.1,1.1,1.1],c={wall:0xff3355,hammer:0xffb000,ball:0x6b4a3a}[k],mt=new THREE.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:.3,flatShading:true});
  const m=A.props?trap(k,hx,hy,hz):new THREE.Mesh(k==='wall'?new THREE.BoxGeometry(hx*2,hy*2,hz*2):k==='ball'?new THREE.IcosahedronGeometry(1.2,1):new THREE.CylinderGeometry(1.1,1.1,2.2,14).rotateZ(Math.PI/2),mt);
  if(k==='hammer'){const r=new THREE.Mesh(new THREE.BoxGeometry(.3,6,.3),mt);r.position.y=4;m.add(r)}m.castShadow=true;this.s.add(m);this.traps.push({m,k,x,y,z,a,v,ph,from,hx,hy,hz})}
 update(t,dt,ps){for(const o of this.traps){const u=t*o.v+o.ph;let x=o.x,y=o.y+o.hy,z=o.z,vx=0,vz=0;
   if(o.k==='ball'){const q=u%1;z+=q*o.a;vz=1;o.m.rotation.x=q*o.a/1.2}else{x+=Math.sin(u)*o.a;vx=Math.cos(u)<0?-1:1;if(o.k==='hammer')y+=Math.abs(Math.sin(u))*1.2}
   o.m.position.set(x,y,z);o.m.visible=t>=o.from;if(!o.m.visible)continue;
   for(const p of ps){if(!p.alive||p.stun>0)continue;const dx=p.pos.x-x,dz=p.pos.z-z,h=p.pos.y-y;if(Math.abs(dx)<o.hx+.5&&Math.abs(dz)<o.hz+.5&&h<o.hy&&h>-o.hy-1.6){p.stun=.45;p.vel.x=vx?vx*13:dx*8;p.vel.z=vz?vz*13:dz*3;p.vel.y=Math.max(p.vel.y,7)}}}
  for(const b of this.b){b.th+=b.spd*(1+t/b.rp)*dt;b.g.rotation.y=b.th;const ux=Math.cos(b.th),uz=-Math.sin(b.th),top=b.pl.top();
  for(const p of ps){if(!p.alive)continue;const h=p.pos.y-top;if(h<-.3||h>b.hm)continue;const dx=p.pos.x-b.g.position.x,dz=p.pos.z-b.g.position.z,al=dx*ux+dz*uz,pe=-dx*uz+dz*ux;
   if(Math.abs(al)<b.len/2&&Math.abs(pe)<.9){const s=pe>=0?1:-1;p.stun=.35;p.vel.x=-uz*s*b.pw;p.vel.z=ux*s*b.pw;p.vel.y=Math.max(p.vel.y,7)}}}}}
