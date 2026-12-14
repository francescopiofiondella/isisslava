// IA: sceglie la piattaforma sicura più alta raggiungibile, ci va, salta e rischia in base all'abilità
export function botThink(b,G,dt){const a=b.ai||(b.ai={t:0,tp:null,sk:.6+Math.random()*.4,cd:0}),P=b.pos,L=G.lava.y;a.t-=dt;a.cd-=dt;
 if(a.t<=0||!a.tp||!a.tp.solid){a.t=.3+Math.random()*.4;let best=null,bs=-1e9;
  for(const q of G.arena.plats){if(!q.solid)continue;const m=q.mesh.position,top=q.top(),dh=top-P.y;if(dh>4||dh<-8||top<L+1)continue;const d=Math.hypot(m.x-P.x,m.z-P.z);if(d>11)continue;
   let s=top*1.5-d*.3+Math.random()*4*(1.2-a.sk);if(q.type==='crumble')s-=2*a.sk;if(q.type==='vanish')s-=1.5;if(top-L<2.5)s-=4;if(s>bs){bs=s;best=q}}a.tp=best}
 const i=b.in,q=a.tp;i.x=i.z=0;i.run=false;if(!q){if(a.cd<=0){i.jump=true;a.cd=.4}return}
 const m=q.mesh.position,dx=m.x-P.x,dz=m.z-P.z,d=Math.hypot(dx,dz),top=q.top();
 if(d>.9){i.x=dx/d;i.z=dz/d;i.run=d>3&&a.sk>.65}
 if(a.cd<=0){if(b.grounded&&((top>P.y+.4&&d<8)||P.y-L<2||(d>5&&Math.random()<.02))){i.jump=true;a.cd=.5}
  else if(!b.grounded&&b.jumps<2&&b.vel.y<0&&P.y<top-.3&&d<7&&Math.random()<.3*a.sk+.1){i.jump=true;a.cd=.3}}}
