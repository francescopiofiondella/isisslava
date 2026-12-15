import {CFG} from './config.js';
// Movimento, gravità, salti (doppio salto + coyote time) e atterraggio sulle piattaforme. Ritorna 'jump' se salta.
export function step(p,dt,plats){
 const i=p.in,f=p.fx,v=p.vel,P=p.pos,sp=(i.run?CFG.run:CFG.walk)*(f.speed>0?1.35:1),k=1-Math.exp(-(p.stun>0?1.5:p.slip?1.6:p.grounded?18:7)*dt);p.stun=Math.max(0,(p.stun||0)-dt);
 v.x+=(i.x*sp-v.x)*k;v.z+=(i.z*sp-v.z)*k;v.y+=CFG.gravity*(v.y<0?1.12:1)*dt;let ev=null;
 if(i.jump){i.jump=false;p.buf=.15}
 if(p.buf>0){p.buf-=dt;const first=p.grounded||p.coyote>0;if(first||p.jumps<2){v.y=CFG.jump*(f.jump>0?1.3:1)*(first?1:.9);p.jumps=first?1:p.jumps+1;p.grounded=false;p.coyote=0;p.buf=0;ev='jump'}}
 const py=P.y;P.x+=v.x*dt;P.y+=v.y*dt;P.z+=v.z*dt;p.grounded=false;p.slip=false;
 if(v.y<=0)for(const q of plats){if(!q.solid)continue;const m=q.mesh.position,top=m.y+q.h/2;
  if(Math.abs(P.x-m.x)<q.w/2+.4&&Math.abs(P.z-m.z)<q.d/2+.4&&py>=top-.4&&P.y<=top){P.y=top;v.y=0;p.grounded=true;p.jumps=0;p.coyote=.16;p.slip=q.slip;p.on=q;q.touch();P.x+=q.dx;P.z+=q.dz+(q.bz||0)*dt;if(q.type==='bounce'){v.y=17;p.grounded=false;p.coyote=0;p.jumps=1;ev='jump'}break}}
 if(!p.grounded){p.coyote-=dt;if(p.coyote<=0&&p.jumps===0)p.jumps=1}
 return ev}
