import {CFG} from './config.js';
// Movimento, gravità, salti (doppio salto + coyote time) e atterraggio sulle piattaforme. Ritorna 'jump' se salta.
export function step(p,dt,plats){
 const i=p.in,f=p.fx,v=p.vel,P=p.pos,sp=(i.run?CFG.run:CFG.walk)*(f.speed>0?1.35:1),k=Math.min(1,(p.slip?1.4:p.grounded?14:4)*dt);
 v.x+=(i.x*sp-v.x)*k;v.z+=(i.z*sp-v.z)*k;v.y+=CFG.gravity*dt;let ev=null;
 if(i.jump){i.jump=false;const first=p.grounded||p.coyote>0;if(first||p.jumps<2){v.y=CFG.jump*(f.jump>0?1.3:1)*(first?1:.9);p.jumps=first?1:p.jumps+1;p.grounded=false;p.coyote=0;ev='jump'}}
 const py=P.y;P.x+=v.x*dt;P.y+=v.y*dt;P.z+=v.z*dt;p.grounded=false;p.slip=false;
 if(v.y<=0)for(const q of plats){if(!q.solid)continue;const m=q.mesh.position,top=m.y+q.h/2;
  if(Math.abs(P.x-m.x)<q.w/2+.25&&Math.abs(P.z-m.z)<q.d/2+.25&&py>=top-.3&&P.y<=top){P.y=top;v.y=0;p.grounded=true;p.jumps=0;p.coyote=.12;p.slip=q.slip;q.touch();P.x+=q.dx;P.z+=q.dz;break}}
 if(!p.grounded){p.coyote-=dt;if(p.coyote<=0&&p.jumps===0)p.jumps=1}
 return ev}
