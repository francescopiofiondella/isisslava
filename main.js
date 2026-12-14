import {Game} from './game.js';import {UI} from './ui.js';import {Controls} from './controls.js';
if(!window.THREE)document.body.insertAdjacentHTML('afterbegin','<p style="position:fixed;z-index:99;padding:20px">Three.js non caricato: serve connessione internet per la CDN.</p>');
const ui=new UI(),ctl=new Controls(),game=new Game(document.getElementById('c'),ui,ctl);ui.bind(game);ui.menu();window.game=game;
import {MP} from './multiplayer.js';
MP.on('start',r=>game.start(0,r.roster));MP.on('state',s=>game.onState(s));MP.on('dead',m=>game.onDead(m));MP.on('drop',id=>game.drop(id));
