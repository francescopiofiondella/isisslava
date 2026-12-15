import {Game} from './game.js';import {UI} from './ui.js';import {Controls} from './controls.js';import {MP} from './multiplayer.js';import {loadAssets} from './assets.js';
if(!window.THREE)document.body.insertAdjacentHTML('afterbegin','<p style="position:fixed;z-index:99;padding:20px">Three.js non caricato: serve connessione internet per la CDN.</p>');
(async()=>{const lp=document.getElementById('lp');
 try{await loadAssets(p=>{lp.textContent=Math.round(p*100)+'%'})}catch(e){console.warn('Asset 3D non disponibili, uso i modelli base',e)}
 document.getElementById('ld').remove();
 const ui=new UI(),ctl=new Controls(),game=new Game(document.getElementById('c'),ui,ctl);ui.bind(game);ui.menu();window.game=game;
 MP.on('start',r=>game.start(0,r.roster));MP.on('state',s=>game.onState(s));MP.on('dead',m=>game.onDead(m));MP.on('drop',id=>game.drop(id))})();
