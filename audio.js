import {save} from './config.js';
// Audio sintetizzato con WebAudio (nessun file esterno): sfx, musica, rombo vulcanico
export const Audio={c:null,mi:null,n:0,
 init(){if(this.c){this.c.resume();return}const C=window.AudioContext||window.webkitAudioContext;if(!C)return;this.c=new C();const b=this.c.createBuffer(1,this.c.sampleRate*2,this.c.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<d.length;i++){l=(l+.02*(Math.random()*2-1))/1.02;d[i]=l*3.5}
  const s=this.c.createBufferSource();s.buffer=b;s.loop=true;this.rg=this.c.createGain();const f=this.c.createBiquadFilter();f.type='lowpass';f.frequency.value=140;s.connect(f);f.connect(this.rg);this.rg.connect(this.c.destination);s.start();this.apply()},
 apply(){if(this.rg)this.rg.gain.value=save.sfx?.5:0;if(!save.music)this.stopMusic();else if(this.want)this.startMusic()},
 tone(f,d,ty='square',v=.07,to=0,dl=0){if(!this.c||!save.sfx)return;const t=this.c.currentTime+dl,o=this.c.createOscillator(),g=this.c.createGain();o.type=ty;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(this.c.destination);o.start(t);o.stop(t+d)},
 sfx(n){if(n==='jump')this.tone(300,.16,'square',.06,620);else if(n==='coin'){this.tone(880,.08);this.tone(1320,.14,'square',.06,0,.07)}else if(n==='elim'){this.tone(420,.6,'sawtooth',.1,50);this.tone(90,.5,'square',.12,40)}else if(n==='win')[523,659,784,1046].forEach((f,i)=>this.tone(f,.25,'triangle',.1,0,i*.15))},
 startMusic(){this.want=true;if(!this.c||!save.music||this.mi)return;const P=[220,262,330,262,196,247,294,247];this.mi=setInterval(()=>{if(!save.music||!this.c)return;const f=P[this.n++%8];this.tone(f/2,.2,'triangle',.08);if(this.n%2)this.tone(f*2,.1,'square',.025)},230)},
 stopMusic(){clearInterval(this.mi);this.mi=null}};
document.addEventListener('visibilitychange',()=>{const a=Audio.c;if(a)document.hidden?a.suspend():a.resume()});
