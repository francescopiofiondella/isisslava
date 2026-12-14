import {CFG,save,persist,lookOf} from './config.js';
const SDK='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.57.4/+esm';
// Supabase: auth anonima, profilo/stanze/classifica su DB, partita via Realtime Broadcast + Presence
export class Multiplayer{constructor(){this.sb=null;this.uid=null;this.room=null;this.ch=null;this.players=[];this.tm=null;this.cb={players(){},start(){},state(){},dead(){},drop(){}}}
 on(n,f){this.cb[n]=f}
 get enabled(){return !!(CFG.supabase.url&&CFG.supabase.anonKey)}
 code(){const c='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';return Array.from({length:5},()=>c[Math.random()*c.length|0]).join('')}
 async connect(){if(this.sb)return;if(!this.enabled)throw new Error('Supabase non configurato: compila config.js');
  const {createClient}=await import(SDK);const sb=createClient(CFG.supabase.url,CFG.supabase.anonKey,{realtime:{params:{eventsPerSecond:20}}});
  let {data:{session}}=await sb.auth.getSession();if(!session){const r=await sb.auth.signInAnonymously();if(r.error)throw new Error('Accesso anonimo non attivo: '+r.error.message);session=r.data.session}
  this.sb=sb;this.uid=session.user.id;await this.loadProfile();persist.hook=()=>this.syncSoon()}
 async loadProfile(){const {data}=await this.sb.from('profiles').select('*').eq('id',this.uid).maybeSingle();
  if(data){save.name=data.name;save.coins=data.coins;save.games=data.games;save.wins=data.wins;if(data.owned&&data.owned.length)save.owned=data.owned;if(data.look&&data.look.color!==undefined)save.look=data.look;persist()}else await this.syncProfile()}
 syncSoon(){clearTimeout(this.tm);this.tm=setTimeout(()=>this.syncProfile(),1500)}
 async syncProfile(){try{await this.sb.from('profiles').upsert({id:this.uid,name:save.name,coins:save.coins,owned:save.owned,look:save.look,games:save.games,wins:save.wins,best_time:Math.max(0,...save.best.map(b=>b.t)),updated_at:new Date().toISOString()})}catch(e){}}
 async createRoom(){await this.connect();let last='';for(let i=0;i<5;i++){const code=this.code(),{error}=await this.sb.from('rooms').insert({code,host:this.uid});if(!error){await this.enter(code,true);return this.room}last=error.message;if(error.code!=='23505')break}throw new Error('Impossibile creare la stanza: '+last)}
 async joinRoom(code){await this.connect();const {data}=await this.sb.from('rooms').select('*').eq('code',code).maybeSingle();if(!data||data.status!=='lobby')throw new Error('Stanza non trovata o già in partita');
  await this.enter(code,false);if(this.players.length>CFG.maxPlayers){await this.leaveRoom();throw new Error('Stanza piena')}return this.room}
 enter(code,host){return new Promise((res,rej)=>{const ch=this.ch=this.sb.channel('room:'+code,{config:{presence:{key:this.uid},broadcast:{self:false}}});this.room={code,host};
  ch.on('presence',{event:'sync'},()=>{this.players=Object.entries(ch.presenceState()).map(([id,a])=>({...a[0],id})).sort((a,b)=>a.ts-b.ts);this.cb.players(this.players)})
   .on('presence',{event:'leave'},e=>this.cb.drop(e.key))
   .on('broadcast',{event:'start'},m=>this.cb.start(m.payload)).on('broadcast',{event:'state'},m=>this.cb.state(m.payload)).on('broadcast',{event:'dead'},m=>this.cb.dead(m.payload))
   .subscribe(async s=>{if(s==='SUBSCRIBED'){await ch.track({name:save.name,look:lookOf(save.look),ts:Date.now()});setTimeout(res,500)}else if(s==='CHANNEL_ERROR'||s==='TIMED_OUT')rej(new Error('Connessione realtime fallita'))})})}
 async startMatch(){if(!this.room||!this.room.host||this.players.length<2)return;const roster=this.players.slice(0,CFG.maxPlayers).map(p=>({id:p.id,name:p.name,look:p.look}));
  await this.sb.from('rooms').update({status:'playing'}).eq('code',this.room.code);await this.ch.send({type:'broadcast',event:'start',payload:{roster}});this.cb.start({roster})}
 sendState(s){if(this.ch)this.ch.send({type:'broadcast',event:'state',payload:s})}
 sendDead(p){if(this.ch)this.ch.send({type:'broadcast',event:'dead',payload:p})}
 async finish(rank,survival,n){save.games++;if(rank===1)save.wins++;persist();try{await this.sb.from('matches').insert({user_id:this.uid,name:save.name,room_code:this.room&&this.room.code,players:n,rank,survival});if(this.room&&this.room.host)await this.sb.from('rooms').update({status:'closed'}).eq('code',this.room.code)}catch(e){}}
 async leaderboard(){await this.connect();const {data,error}=await this.sb.from('leaderboard').select('*').order('wins',{ascending:false}).order('best',{ascending:false}).limit(15);if(error)throw error;return data||[]}
 async leaveRoom(){const ch=this.ch;this.ch=null;this.room=null;this.players=[];if(ch){try{await ch.untrack();await this.sb.removeChannel(ch)}catch(e){}}}}
export const MP=new Multiplayer();
