// Minigiochi: ogni build() crea piattaforme, barre e comportamento dei bot
import {Plat} from './arena.js';import {Bars} from './obstacles.js';import {tag} from './player.js';
const R=Math.random,ai=b=>b.ai||(b.ai={sk:.55+R()*.45,tp:null,t:0,x:0,z:0});
function world(g,list,bars,bot){const plats=list.map(a=>new Plat(g,...a));return{plats,bot,pickups:[],bars:new Bars(g,null,bars(plats)),reset(){plats.forEach(p=>p.reset())},update(t,dt){plats.forEach(p=>p.update(t,dt))}}}
function go(b,x,z){const dx=x-b.pos.x,dz=z-b.pos.z,d=Math.hypot(dx,dz);b.in.x=d>.4?dx/d:0;b.in.z=d>.4?dz/d:0;return d}
function hop(b,G){for(const o of G.bars.b){const dx=b.pos.x-o.g.position.x,dz=b.pos.z-o.g.position.z;if(b.grounded&&Math.abs(dx*Math.sin(o.th)+dz*Math.cos(o.th))<2.2&&Math.hypot(dx,dz)<o.len/2&&R()<ai(b).sk*.2)b.in.jump=true}}
const ring=(r,o=0)=>(i,n)=>[Math.cos(i/n*6.283+o)*r,Math.sin(i/n*6.283+o)*r];
export const MODES={
 lava:{name:'Floor is Lava',icon:'🌋',desc:'Sali: la lava sta arrivando!'},
 tiles:{name:'Piastrelle',icon:'🧱',desc:'Non fermarti: le piastrelle crollano!',spawn:ring(6),build(g){const l=[];for(const y of[0,-4])for(let x=-3;x<4;x++)for(let z=-3;z<4;z++)l.push([x*3.4,y,z*3.4,3.2,3.2,'crumble']);
  const w=world(g,l,()=>[],b=>{const a=ai(b),P=b.pos;let q=a.tp;if(!q||!q.solid||Math.hypot(q.o.x-P.x,q.o.z-P.z)<.8){const c=w.plats.filter(p=>p.solid&&!p.crum&&Math.abs(p.top()-P.y)<2.5&&Math.hypot(p.o.x-P.x,p.o.z-P.z)<7);q=a.tp=c[R()*c.length|0]}if(q&&go(b,q.o.x,q.o.z)>3.6&&b.grounded&&R()<a.sk*.1)b.in.jump=true});
  w.plats.forEach(p=>p.delay=.55);return w}},
 spin:{name:'Spazzata',icon:'🌀',desc:'Salta le barre e resta sulla piattaforma!',spawn:ring(5,.39),build(g){return world(g,[[0,0,0,15,15,'static']],p=>[[p[0],15,1.2,.8,.9,24,30],[p[0],11,-.8,.8,.9,24,30]],(b,G,dt)=>{const a=ai(b);if((a.t-=dt)<=0){a.t=1+R()*2;a.x=R()*8-4;a.z=R()*8-4}go(b,a.x,a.z);hop(b,G)})}},
 race:{name:'Corsa pazza',icon:'🏁',desc:'Arriva primo al traguardo!',finish:-71,spawn:(i,n)=>[(i-(n-1)/2)*1.6,2],build(g){
  const w=world(g,[[0,0,0,14,10,'static'],[0,0,-10,8,6,'static'],[-1,0,-18,5,5,'move'],[0,0,-28,12,10,'static'],[0,.8,-38,5,5,'crumble'],[0,1.6,-45,5,5,'crumble'],[0,1.6,-54,12,9,'slip'],[1,1.6,-63,5,5,'move'],[0,1.6,-73,12,10,'static']],p=>[[p[3],11,1.6,.8,.9],[p[6],11,-1.6,.8,.9]],
  (b,G)=>{const a=ai(b),l=w.plats,c=b.on||l[0],k=l.indexOf(c),q=l[Math.min(k+1,l.length-1)];go(b,q.mesh.position.x,q.mesh.position.z-1);b.in.run=a.sk>.9;
   if(b.grounded){if(k<l.length-1&&b.pos.z<c.mesh.position.z-c.d/2+.8)b.in.jump=true}else if(b.vel.y<0&&b.jumps<2&&b.pos.z>q.mesh.position.z+q.d/2&&R()<a.sk*.3)b.in.jump=true;hop(b,G)});
  for(const p of w.plats){p.regen=true;if(p.type==='move'){p.ph=3.2;p.mesh.rotation.y=0}}
  const f=tag('🏁 ARRIVO','#ffd23f');f.position.set(0,5.6,-71);f.scale.set(10,2.5,1);g.add(f);return w}}};
