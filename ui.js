import {save,persist,LOOK,price,own} from './config.js';import {has} from './assets.js';import {Audio} from './audio.js';import {MP} from './multiplayer.js';
import {MODES} from './modes.js';
const $=s=>document.querySelector(s);
export class UI{bind(g){this.g=g;MP.on('players',()=>{if(this.inLobby)$('#pb').innerHTML=this.lobby()});document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b){Audio.init();this.act(b.dataset.a,b.dataset)}});
  document.addEventListener('input',e=>{if(e.target.id==='nm'){save.name=e.target.value.trim().slice(0,10)||'Tu';persist()}})}
 sh(id,on){$(id).classList.toggle('hide',!on)}
 menu(){this.sh('#menu',1);this.sh('#hud',0);this.sh('#over',0);this.sh('#panel',0);this.menuInfo()}
 hud(){this.sh('#menu',0);this.sh('#panel',0);this.sh('#over',0);this.sh('#hud',1)}
 upd(o){const m=Math.floor(o.t/60),s=Math.floor(o.t%60),pc=Math.max(0,Math.min(1,o.dist/6));$('#ht').textContent='⏱ '+m+':'+String(s).padStart(2,'0');$('#hl').textContent=o.info;$('#hp').textContent='👥 '+o.left+'/'+o.n;$('#hr').textContent='🏆 '+o.rank+'°';$('#hn').textContent=o.name;
  $('#sb').style.width=pc*100+'%';$('#sb').style.background='hsl('+pc*120+',90%,50%)';$('#hud').classList.toggle('danger',o.dist<2.5&&o.dist>-1)}
 banner(t,ms){const b=$('#bn');if(t!==this.bt){this.bt=t;b.textContent=t;b.classList.remove('pop');void b.offsetWidth;b.classList.add('pop')}if(ms)setTimeout(()=>{b.textContent='';this.bt=''},ms)}
 toast(t){const b=$('#ts');b.textContent=t;b.classList.remove('pop');void b.offsetWidth;b.classList.add('pop');clearTimeout(this.tm);this.tm=setTimeout(()=>b.textContent='',1400)}
 open(t,h){$('#pt').textContent=t;$('#pb').innerHTML=h;this.sh('#panel',1)}
 lobby(){const r=MP.room;if(!r)return "";return `<h3>Codice stanza: <b>${r.code}</b></h3><ul>${MP.players.map(p=>`<li>${p.id===MP.uid?"⭐":"👤"} ${p.name}</li>`).join("")}</ul>`+(r.host?`<button data-a="mpstart" ${MP.players.length<2?"disabled":""}>▶ AVVIA PARTITA (${MP.players.length})</button>`:"<p>In attesa che l'host avvii…</p>")}
 sw(it){const o=own(it.p+it.i);return `<button class="sw ${save.look[it.k]===it.i?'on':''}" ${o?'':'disabled'} data-a="pick" data-k="${it.k}" data-i="${it.i}" style="${it.s||''}">${o?it.t||'':'🔒'}</button>`}
 items(){const L=LOOK;if(has())return [['Eroe','ch','e',L.heroes.map(t=>({t}))]];return [['Colore','color','c',L.colors.map((c,i)=>({s:'background:'+c,t:''}))],['Cappello','hat','h',L.hats.map(t=>({t}))],['Accessorio','acc','a',L.accs.map(t=>({t}))],['Pelle','skin','s',L.skins.map(c=>({s:'background:'+c,t:''}))]]}
 panel(k){const i18=this.items();
  if(k==='char')this.open('Personaggio','<div class="row"><b>Nome</b><input id="nm" maxlength="10" value="'+save.name+'"></div>'+i18.map(([l,key,p,a])=>`<div class="row"><b>${l}</b>${a.map((o,i)=>this.sw({...o,k:key,p,i})).join('')}</div>`).join('')+'<p style="font-size:12px">I blocchi 🔒 si sbloccano nel Negozio.</p>');
  if(k==='shop'){let h='';i18.forEach(([l,key,p,a])=>a.forEach((o,i)=>{if(!own(p+i))h+=`<button data-a="buy" data-p="${p}" data-i="${i}" style="margin:3px">${l} ${o.t||i+1} · 🪙${price(p,i)}</button>`}));this.open('Negozio 🪙 '+save.coins,(h||'Hai sbloccato tutto!')+'<p class="demo">Monete legate al tuo profilo</p>')}
  if(k==='rank')this.open('Classifica',save.best.length?'<ul>'+save.best.map((b,i)=>`<li>${i+1}. Sopravvissuto ${b.t}s · arrivato ${b.r}° su ${b.n}</li>`).join('')+'</ul><p class="demo">Classifica locale (demo)</p>':'Nessuna partita ancora. Gioca!');
  if(k==='set')this.open('Impostazioni',`<div class="row"><button data-a="tog" data-k="sfx">Effetti: ${save.sfx?'ON':'OFF'}</button><button data-a="tog" data-k="music">Musica: ${save.music?'ON':'OFF'}</button><button data-a="tog" data-k="q">Grafica: ${['Auto','Alta','Bassa'][save.q]}</button></div>`)}
 menuInfo(){const m=MODES[save.mode]||MODES.lava;$('#mode').innerHTML=m.icon+' '+m.name+'<br><small>Cambia gioco</small>';$('#coins').textContent=save.coins;$('#pn').textContent=save.name;$('#lv').textContent='Liv. '+(1+Math.floor(save.games/3));$('#xp').style.width=(1+save.games%3)/4*100+'%'}
 async rank(){this.open('Classifica','Caricamento…');try{const r=await MP.leaderboard();this.open('Classifica online','<ul>'+r.map((x,i)=>`<li>${i+1}. ${x.name} · 🏆${x.wins} · ${x.best}s · ${x.games} partite</li>`).join('')+'</ul>')}catch(e){this.panel('rank')}}
 async act(a,d){const g=this.g;
  if(a==='play')g.start(8,null,MODES[save.mode]?save.mode:'lava');else if(a==='modes')this.open('Scegli il minigioco','<div class="cards">'+Object.entries(MODES).map(([k,m])=>`<button data-a="mode" data-m="${k}"><big>${m.icon}</big>${m.name}<small>${m.desc}</small></button>`).join('')+'</div>');else if(a==='mode'){save.mode=d.m;persist();this.sh('#panel',0);this.menuInfo()}else if(a==='mpstart')MP.startMatch();
  else if(a==='again')g.online?g.menu():g.start(g.n,null,g.mode);else if(a==='menu')g.menu();else if(a==='back'){this.inLobby=false;MP.leaveRoom();this.sh('#panel',0);this.menuInfo()}
  else if(a==='rank')this.rank();else if(['char','shop','set'].includes(a))this.panel(a);
  else if(a==='create'){this.open('Crea stanza','Connessione…');try{await MP.createRoom();this.inLobby=true;this.open('Crea stanza',this.lobby())}catch(e){this.open('Crea stanza','<p style="color:#f88">'+e.message+'</p>')}}
  else if(a==='join')this.open('Entra con codice','<input id="code" maxlength="5" placeholder="CODICE"><br><br><button data-a="joingo">Entra</button><p id="err" style="color:#f88"></p>');
  else if(a==='joingo'){try{await MP.joinRoom($('#code').value.toUpperCase().trim());this.inLobby=true;this.open('Stanza',this.lobby())}catch(e){$('#err').textContent=e.message}}
  else if(a==='pick'){save.look[d.k]=+d.i;persist();g.refreshAvatar();this.panel('char')}
  else if(a==='buy'){const p=+price(d.p,+d.i);if(save.coins>=p){save.coins-=p;save.owned.push(d.p+d.i);persist();Audio.sfx('coin')}this.panel('shop')}
  else if(a==='tog'){if(d.k==='q'){save.q=(save.q+1)%3;g.setQ(save.q===2?2:save.q===1?0:0)}else save[d.k]=!save[d.k];persist();Audio.apply();this.panel('set')}}
 over(res,me,gain){const you=me.rank===1,pod=[1,0,2].filter(i=>res[i]).map(i=>`<div class="p p${i+1}" style="--d:${[.9,.4,0][i]}s">${res[i].name}<i style="height:${[110,80,55][i]}px">${i+1}</i></div>`).join('');
  $('#over').innerHTML=`<h2>${you?'🏆 HAI VINTO!':this.g.mode==='race'?'🏁 TRAGUARDO!':'💀 ELIMINATO!'}</h2><div>Vincitore: <b>${res[0].name}</b> · Tuo tempo: <b>${Math.round(me.deathT)}s</b> · Posizione: <b>${me.rank}°</b> · +🪙${gain}</div><div class="podium">${pod}</div><div class="lst">${res.map(p=>`${p.rank}° ${p.name} (${Math.round(p.deathT)}s)`).join(' · ')}</div><div class="go"><button data-a="again">RIGIOCA</button><button data-a="menu">MENU PRINCIPALE</button></div>`;this.sh('#hud',0);this.sh('#over',1)}}
