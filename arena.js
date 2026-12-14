const COL={static:0x6b5b6e,move:0x3fa7ff,crumble:0xc98a4b,vanish:0xb36bff,slip:0x9ae8ff};
export class Plat{constructor(s,x,y,z,w,d,type){this.w=w;this.d=d;this.h=.8;this.type=type;this.slip=type==='slip';this.o=new THREE.Vector3(x,y-.4,z);this.ph=((Plat.n=(Plat.n||0)+1)*2.399)%6;
 this.mesh=new THREE.Mesh(new THREE.BoxGeometry(w,.8,d),new THREE.MeshStandardMaterial({color:COL[type],roughness:this.slip?.1:.7,emissive:COL[type],emissiveIntensity:.1}));this.mesh.castShadow=this.mesh.receiveShadow=true;s.add(this.mesh);this.reset()}
 top(){return this.mesh.position.y+.4}
 reset(){this.solid=true;this.crum=false;this.timer=0;this.dx=this.dz=0;this.mesh.position.copy(this.o);this.mesh.visible=true}
 touch(){if(this.type==='crumble'&&!this.crum){this.crum=true;this.timer=.9}}
 update(t,dt){const m=this.mesh.position;this.dx=this.dz=0;
  if(this.type==='move'){const ox=m.x,oz=m.z,s=Math.sin(t*.9+this.ph)*3.5;if(this.ph>3)m.x=this.o.x+s;else m.z=this.o.z+s;this.dx=m.x-ox;this.dz=m.z-oz}
  else if(this.type==='crumble'&&this.crum){this.timer-=dt;m.x=this.o.x+Math.sin(t*70)*.05;if(this.timer<=0){this.solid=false;m.y-=15*dt;if(m.y<-40)this.mesh.visible=false}}
  else if(this.type==='vanish'){const c=(t+this.ph)%4;this.solid=c<2.6;this.mesh.visible=this.solid&&(c<2.1||Math.floor(t*10)%2===0)}}}
export class Arena{constructor(s){this.plats=[new Plat(s,0,0,0,14,14,'static')];this.pickups=[];const T=['static','move','crumble','slip','vanish','static','crumble'];
 for(let k=0;k<2;k++)for(let i=0;i<14;i++){const a=i*.55+k*Math.PI,r=11+(i%3)*2.5,y=1.2+i*.95,q=new Plat(s,Math.cos(a)*r,y,Math.sin(a)*r,5.5,5.5,T[(i+k*3)%7]);this.plats.push(q);
  const ty=i%3===1?'coin':i%5===3?(k?'jump':'speed'):null;if(ty){const c=ty==='coin'?0xffd23f:ty==='speed'?0x33e0ff:0x44ff66;const m=new THREE.Mesh(ty==='coin'?new THREE.SphereGeometry(.35,10,8):new THREE.OctahedronGeometry(.5),new THREE.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:.6}));s.add(m);this.pickups.push({mesh:m,plat:q,type:ty,ph:Math.random()*6,got:false})}}
 this.plats.push(new Plat(s,0,15,0,9,9,'static'));
 const rk=new THREE.MeshStandardMaterial({color:0x3b2a30,flatShading:true,roughness:1});for(let i=0;i<14;i++){const a=i*.45,r=34+Math.random()*14,m=new THREE.Mesh(new THREE.DodecahedronGeometry(2+Math.random()*3),rk);m.position.set(Math.cos(a)*r,-2+Math.random()*5,Math.sin(a)*r);m.castShadow=true;s.add(m)}}
 reset(){this.plats.forEach(p=>p.reset());this.pickups.forEach(k=>{k.got=false;k.mesh.visible=true})}
 update(t,dt){for(const p of this.plats)p.update(t,dt);for(const k of this.pickups){const m=k.plat.mesh.position;k.mesh.position.set(m.x,m.y+1.7+Math.sin(t*3+k.ph)*.15,m.z);k.mesh.rotation.y=t*2;if(!k.got)k.mesh.visible=k.plat.solid}}}
