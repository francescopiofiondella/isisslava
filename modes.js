// Minigiochi: ogni build() crea piattaforme, barre e comportamento dei bot
import {Plat,put,islands} from './arena.js';import {Bars} from './obstacles.js';import {tag} from './player.js';import {prop} from './assets.js';
const R=Math.random,ai=b=>b.ai||(b.ai={sk:.55+R()*.45,tp:null,t:0,x:0,z:0});
function world(g,list,bars,bot){const plats=list.map(a=>new Plat(g,...a));return{plats,bot,pickups:[],bars:new Bars(g,null,bars(plats)),reset(){plats.forEach(p=>p.reset())},update(t,dt){plats.forEach(p=>p.update(t,dt))}}}
function go(b,x,z){const dx=x-b.pos.x,dz=z-b.pos.z,d=Math.hypot(dx,dz);b.in.x=d>.4?dx/d:0;b.in.z=d>.4?dz/d:0;return d}
function hop(b,G){for(const o of G.bars.b){const dx=b.pos.x-o.g.position.x,dz=b.pos.z-o.g.position.z;if(b.grounded&&Math.abs(dx*Math.sin(o.th)+dz*Math.cos(o.th))<2.2&&Math.hypot(dx,dz)<o.len/2&&R()<ai(b).sk*.2)b.in.jump=true}for(const o of G.bars.traps)if(b.grounded&&Math.abs(b.pos.x-o.m.position.x)<o.hx+1.2&&Math.abs(b.pos.z-o.m.position.z)<o.hz+1.4&&R()<ai(b).sk*.15)b.in.jump=true}
const ring=(r,o=0)=>(i,n)=>[Math.cos(i/n*6.283+o)*r,Math.sin(i/n*6.283+o)*r];
export const MODES={
 lava:{name:'Floor is Lava',icon:'🌋',desc:'Sali: la lava sta arrivando!'},
 tiles:{name:'Piastrelle',icon:'🧱',floor:-14,desc:'Non fermarti: le piastrelle crollano!',spawn:ring(6),build(g){const l=[],ab=Math.abs,F=[[0,(x,z)=>ab(x)+ab(z)<=4,'a'],[-4.5,(x,z)=>Math.max(ab(x),ab(z))<=3&&(ab(x)>1||ab(z)>1),'b'],[-9,(x,z)=>ab(x)<=1||ab(z)<=1,'b']];
  // tre piani di forma diversa: rombo, anello, croce
  for(const[y,f,th]of F)for(let x=-3;x<4;x++)for(let z=-3;z<4;z++)if(f(x,z))l.push([x*3.4,y,z*3.4,3.2,3.2,'crumble',th]);
  const w=world(g,l,()=>[],b=>{const a=ai(b),P=b.pos;let q=a.tp;if(!q||!q.solid||Math.hypot(q.o.x-P.x,q.o.z-P.z)<.8){const c=w.plats.filter(p=>p.solid&&!p.crum&&Math.abs(p.top()-P.y)<2.5&&Math.hypot(p.o.x-P.x,p.o.z-P.z)<7);q=a.tp=c[R()*c.length|0]}if(q&&go(b,q.o.x,q.o.z)>3.6&&b.grounded&&R()<a.sk*.1)b.in.jump=true});
  w.plats.forEach(p=>p.delay=.55);for(const i of[-1,1])w.bars.add('ball',i*3.4,0,-11.5,{a:23,v:.17,ph:i<0?0:.5,from:6});
  islands(g,-15,10,34,54);put(g,'g_windmill',-38,-15,-30,15,.6);put(g,'g_windmill',40,-15,-26,13,-.5);return w}},
 spin:{name:'Spazzata',icon:'🌀',desc:'Salta le barre e resta sulla piattaforma!',spawn:ring(5,.39),build(g){
  // arena a croce: quadrato centrale con quattro bracci
  const w=world(g,[[0,0,0,9,9,'static'],[0,0,-6.5,9,4,'static'],[0,0,6.5,9,4,'static'],[-6.5,0,0,4,9,'static','snow'],[6.5,0,0,4,9,'static','snow']],p=>[[p[0],15,1.2,.8,.9,24,30],[p[0],11,-.8,.8,.9,24,30]],(b,G,dt)=>{const a=ai(b);if((a.t-=dt)<=0){a.t=1+R()*2;a.x=R()*8-4;a.z=R()*8-4}go(b,a.x,a.z);hop(b,G)});
  for(const i of[-1,1])w.bars.add('ball',i*5,0,-12,{a:24,v:.2,ph:i<0?0:.5,from:i<0?20:35});
  for(const[x,z]of[[7.7,0],[-7.7,0],[0,7.7],[0,-7.7]])put(g,'g_flag',x,0,z,5);
  islands(g,-10,10,34,54);put(g,'g_windmill',-36,-10,-34,15,.5);put(g,'g_windmill',38,-10,-30,13,-.6);put(g,'g_castle',0,-10,-60,22,0);return w}},
 race:{name:'Corsa pazza',icon:'🏁',desc:'Arriva primo al traguardo!',finish:-159,spawn:(i,n)=>[(i-(n-1)/2)*1.6,2],build(g){
  const w=world(g,[[0,0,0,14,10,'static'],[0,0,-10,8,6,'static'],[-1,0,-18,5,5,'move'],[0,0,-31,12,16,'static'],[0,.8,-44,5,5,'crumble'],[0,1.6,-51,5,5,'crumble','b'],[0,1.6,-61,12,10,'static'],[0,1.6,-75,8,14,'belt'],[0,1.6,-87,6,6,'bounce'],[0,4.5,-98,10,10,'static','snow'],[0,4.5,-112.5,10,14,'slip'],[-1,4.5,-125,5,5,'move'],[0,4.5,-133,6,6,'vanish'],[0,4.5,-146,12,14,'static','snow'],[0,4.5,-161,12,10,'static','snow']],p=>[[p[6],11,1.6,.8,.9],[p[13],11,-1.5,.8,.9]],
  (b,G)=>{const a=ai(b),l=w.plats,c=b.on||l[0],k=l.indexOf(c),q=l[Math.min(k+1,l.length-1)];go(b,q.mesh.position.x,q.mesh.position.z-1);b.in.run=a.sk>.9;
   if(b.grounded){if(k<l.length-1&&b.pos.z<c.mesh.position.z-c.d/2+.8)b.in.jump=true}else if(b.vel.y<0&&b.jumps<2&&b.pos.z>q.mesh.position.z+q.d/2&&R()<a.sk*.3)b.in.jump=true;hop(b,G)});
  for(const p of w.plats){p.regen=true;if(p.type==='move'){p.ph=3.2;p.mesh.rotation.y=0}}
  const t=(k,x,y,z,o)=>w.bars.add(k,x,y,z,o);[-27,-31,-35].forEach((z,i)=>t('wall',0,0,z,{a:4.5,ph:i*2}));for(const i of[0,1])t('ball',i*4-2,1.6,-82,{a:14,v:.35,ph:i*.5});[-109,-116].forEach((z,i)=>t('hammer',0,4.5,z,{a:4,ph:i*1.6}));t('wall',0,4.5,-150,{a:4.5,v:2});
  const f=tag('🏁 ARRIVO','#ffd23f');f.position.set(0,8.5,-159);f.scale.set(10,2.5,1);g.add(f);const fa=prop('finish');if(fa){fa.scale.setScalar(1.25);fa.position.set(0,4.9,-158);g.add(fa)}
  // decorazioni: alberi e fiori sugli angoli delle piattaforme larghe, bandiere ai checkpoint, castello al traguardo
  w.plats.forEach((p,i)=>{if(p.type==='static'&&p.w>=10){const t=p.top(),sn=i>8;for(const sx of[-1,1]){put(g,sn||i%2?'k_pine':'k_tree',p.o.x+sx*(p.w/2-1.3),t,p.o.z-p.d/2+1.4,sn||i%2?3.4:2.8,i);put(g,sn?'k_stones':'k_flowers',p.o.x+sx*(p.w/2-2.8),t,p.o.z+p.d/2-1.5,2.4,i)}}});
  for(const i of[3,6,9,13]){const p=w.plats[i];put(g,'g_flag',p.o.x+p.w/2-1,p.top(),p.o.z,5)}
  put(g,'k_sign',3.5,0,-3,3,.3);put(g,'g_castle',0,4.9,-168,9,0);for(const sx of[-1,1])put(g,'g_flag',sx*6.3,4.9,-158.5,5);for(const cz of[-20,-80,-140])islands(g,-10,6,26,44,cz);return w}}};
