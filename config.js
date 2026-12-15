export const CFG={gravity:-28,jump:11,walk:6,run:9.5,lava0:-3,maxPlayers:10,syncHz:8,
 // Supabase: incolla Project URL e anon key (Project Settings > API)
 supabase:{url:'https://cglltvgkialtyposrwpg.supabase.co',anonKey:'sb_publishable_fLq2xza4z2PC4tj8noqmrA_JOQ8piqI'}};
export const lavaY=t=>CFG.lava0+.12*t+.0008*t*t;
export const LOOK={colors:['#ff5a5f','#3fa7ff','#ffd23f','#7bd389','#b36bff','#ff9f1c','#ffffff','#222831'],heroes:['Cavaliere','Barbaro','Mago','Ladro','Ranger','Ombra'],hats:['Nessuno','Cono','Cilindro','Corona'],accs:['Nessuno','Occhiali','Zaino','Mantello'],skins:['#ffd8b0','#e0ac69','#8d5524','#a0e8af','#c9b6ff']};
const D={games:0,wins:0,coins:0,owned:['c0','c1','c2','h0','a0','s0','s1'],look:{color:0,hat:0,acc:0,skin:0,ch:0},name:'Tu',sfx:true,music:true,q:0,best:[]};
let st={};try{st=JSON.parse(localStorage.getItem('fil')||'{}')}catch(e){}
export const save=Object.assign({},D,st);
export const persist=()=>{try{localStorage.setItem('fil',JSON.stringify(save))}catch(e){}persist.hook&&persist.hook()};
export const lookOf=l=>({color:LOOK.colors[l.color],hat:l.hat,acc:l.acc,skin:LOOK.skins[l.skin],ch:l.ch|0});
export const own=k=>save.owned.includes(k)||k==='e0'||k==='e1';
export const price=(p,i)=>p==='e'?30*(i-1):p==='h'?30*i:p==='a'?25*i:p==='c'?20:15;
