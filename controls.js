// Joystick flottante, visuale a trascinamento (touch/mouse), SALTO/CORSA, tastiera WASD + Q/E
export class Controls{constructor(){this.k={};const q=s=>document.querySelector(s),st=q('#stick'),bs=q('#base'),kn=q('#knob'),cv=q('#c');let id=null,ox=0,oy=0,lid=null,lx=0,ly=0;const R=55;
 const put=(e,x,y)=>{e.style.left=x+'px';e.style.top=y+'px'};
 const end=()=>{id=null;this.x=this.z=0;bs.style.display=kn.style.display='none'};
 const off=(el,f)=>['pointerup','pointercancel','lostpointercapture'].forEach(n=>el.addEventListener(n,f));
 st.addEventListener('pointerdown',e=>{if(id!==null)return;id=e.pointerId;st.setPointerCapture(id);ox=e.clientX;oy=e.clientY;bs.style.display=kn.style.display='block';put(bs,ox,oy);put(kn,ox,oy);e.preventDefault()});
 st.addEventListener('pointermove',e=>{if(e.pointerId!==id)return;let dx=e.clientX-ox,dy=e.clientY-oy,l=Math.hypot(dx,dy);
  if(l>R){const o=l-R;ox+=dx/l*o;oy+=dy/l*o;dx*=R/l;dy*=R/l;l=R;put(bs,ox,oy)}
  put(kn,ox+dx,oy+dy);const m=l<7?0:(l-7)/(R-7);this.x=m?dx/l*m:0;this.z=m?dy/l*m:0});
 off(st,e=>{if(e.pointerId===id)end()});
 cv.addEventListener('pointerdown',e=>{if(lid!==null)return;lid=e.pointerId;cv.setPointerCapture(lid);lx=e.clientX;ly=e.clientY;e.preventDefault()});
 cv.addEventListener('pointermove',e=>{if(e.pointerId!==lid)return;this.yaw-=(e.clientX-lx)/innerWidth*5.5;this.pitch=Math.max(.1,Math.min(1.25,this.pitch+(e.clientY-ly)/innerHeight*2.5));lx=e.clientX;ly=e.clientY});
 off(cv,e=>{if(e.pointerId===lid)lid=null});
 const bt=(s,on,up)=>{const b=q(s);b.addEventListener('pointerdown',e=>{b.setPointerCapture(e.pointerId);on();e.preventDefault()});off(b,up)};
 bt('#bj',()=>this.jp=true,()=>{});bt('#br',()=>this.run=true,()=>this.run=false);
 addEventListener('keydown',e=>{this.k[e.code]=1;if(e.code==='Space'&&e.target.tagName!=='INPUT'){if(!e.repeat)this.jp=true;e.preventDefault()}});addEventListener('keyup',e=>this.k[e.code]=0);addEventListener('blur',()=>{this.k={};end()});
 document.addEventListener('touchmove',e=>{if(!e.target.closest('.scroll'))e.preventDefault()},{passive:false});
 this.reset=()=>{end();lid=null;this.run=this.jp=false;this.yaw=0;this.pitch=.5};this.reset()}
 tick(dt){this.yaw+=((this.k.KeyQ?1:0)-(this.k.KeyE?1:0))*2.2*dt}
 read(){const k=this.k;let x=this.x,z=this.z;const full=Math.hypot(x,z)>.96;if(k.ArrowLeft||k.KeyA)x-=1;if(k.ArrowRight||k.KeyD)x+=1;if(k.ArrowUp||k.KeyW)z-=1;if(k.ArrowDown||k.KeyS)z+=1;const l=Math.hypot(x,z);if(l>1){x/=l;z/=l}
  const c=Math.cos(this.yaw),s=Math.sin(this.yaw),r={x:x*c+z*s,z:z*c-x*s,run:full||this.run||!!(k.ShiftLeft||k.ShiftRight),jump:this.jp};this.jp=false;return r}}
