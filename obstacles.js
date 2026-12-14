// Barre rotanti sulla piattaforma centrale e su quella finale
export class Bars{constructor(s,ar){this.b=[[ar.plats[0],13,1.1],[ar.plats[ar.plats.length-1],8,1.8]].map(([pl,len,spd])=>{const g=new THREE.Group(),m=new THREE.MeshStandardMaterial({color:0xe63946,emissive:0x550000});const bar=new THREE.Mesh(new THREE.BoxGeometry(len,.7,.7),m);bar.castShadow=true;g.add(bar,new THREE.Mesh(new THREE.CylinderGeometry(.4,.4,1.2,8),m));g.position.set(pl.o.x,pl.o.y+1.3,pl.o.z);s.add(g);return{g,pl,len,spd,th:0}})}
 update(t,dt,ps){for(const b of this.b){b.th+=b.spd*(1+t/80)*dt;b.g.rotation.y=b.th;const ux=Math.cos(b.th),uz=-Math.sin(b.th),top=b.pl.top();
  for(const p of ps){if(!p.alive)continue;const h=p.pos.y-top;if(h<-.3||h>1.7)continue;const dx=p.pos.x-b.g.position.x,dz=p.pos.z-b.g.position.z,al=dx*ux+dz*uz,pe=-dx*uz+dz*ux;
   if(Math.abs(al)<b.len/2&&Math.abs(pe)<.9){const s=pe>=0?1:-1;p.stun=.35;p.vel.x=-uz*s*14;p.vel.z=ux*s*14;p.vel.y=Math.max(p.vel.y,7)}}}}}
