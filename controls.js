// Joystick virtuale flottante (multitouch con pointer events), pulsanti SALTO/CORSA, tastiera WASD/frecce + Spazio + Shift
export class Controls{constructor(){this.x=0;this.z=0;this.run=false;this.jp=false;this.k={};const q=s=>document.querySelector(s),st=q('#stick'),bs=q('#base'),kn=q('#knob');let id=null,ox=0,oy=0;const R=50;
 const put=(e,x,y)=>{e.style.left=x+'px';e.style.top=y+'px'};
 st.addEventListener('pointerdown',e=>{id=e.pointerId;st.setPointerCapture(id);ox=e.clientX;oy=e.clientY;bs.style.display=kn.style.display='block';put(bs,ox,oy);put(kn,ox,oy);e.preventDefault()});
 st.addEventListener('pointermove',e=>{if(e.pointerId!==id)return;let dx=(e.clientX-ox)/R,dy=(e.clientY-oy)/R;const l=Math.hypot(dx,dy);if(l>1){dx/=l;dy/=l}const z=l<.12;this.x=z?0:dx;this.z=z?0:dy;put(kn,ox+dx*R,oy+dy*R)});
 const up=e=>{if(e.pointerId!==id)return;id=null;this.x=this.z=0;bs.style.display=kn.style.display='none'};st.addEventListener('pointerup',up);st.addEventListener('pointercancel',up);
 const bt=(s,on,off)=>{const b=q(s);b.addEventListener('pointerdown',e=>{b.setPointerCapture(e.pointerId);on();e.preventDefault()});['pointerup','pointercancel'].forEach(n=>b.addEventListener(n,off))};
 bt('#bj',()=>this.jp=true,()=>{});bt('#br',()=>this.run=true,()=>this.run=false);
 addEventListener('keydown',e=>{this.k[e.code]=1;if(e.code==='Space'){this.jp=true;e.preventDefault()}});addEventListener('keyup',e=>this.k[e.code]=0);addEventListener('blur',()=>{this.k={};this.x=this.z=0});
 document.addEventListener('touchmove',e=>{if(!e.target.closest('.scroll'))e.preventDefault()},{passive:false})}
 read(){const k=this.k;let x=this.x,z=this.z;if(k.ArrowLeft||k.KeyA)x-=1;if(k.ArrowRight||k.KeyD)x+=1;if(k.ArrowUp||k.KeyW)z-=1;if(k.ArrowDown||k.KeyS)z+=1;const l=Math.hypot(x,z);if(l>1){x/=l;z/=l}
  const r={x,z,run:this.run||!!(k.ShiftLeft||k.ShiftRight),jump:this.jp};this.jp=false;return r}}
