// Caricamento asset 3D (GLB). Se qualcosa non si carica il gioco usa i modelli procedurali originali.
export const HEROES=['Knight','Barbarian','Mage','Rogue','Ranger','Rogue_Hooded'];
export const A={heroes:null,clips:null,props:null,volcano:null};
// pezzi extra presi direttamente dai kit Kenney (cartella assets/kenney): kp_ = Platformer Kit, kg_ = Minigolf Kit. Nomi con '_' al posto di '-'
const XK={plat:['tree-pine-snow','tree-snow','chest','crate-strong','crate-item','plant','flowers-tall'],golf:['flag-large-red','flag-large-blue','flag-large-green']},XL=[];
for(const d in XK)for(const n of XK[d])XL.push([(d==='plat'?'kp_':'kg_')+n.replace(/-/g,'_'),'assets/kenney/'+d+'/'+n+'.glb']);
export const has=()=>!!(A.heroes&&A.clips);
const lin=x=>Math.pow(x,1/2.2),TC={};
// il gioco lavora in spazio colore "grezzo": le texture restano lineari e i colori base vengono convertiti
function fix(root,lava){root.traverse(o=>{if(!o.isMesh)return;for(const m of[].concat(o.material)){if(m.userData.fx)continue;m.userData.fx=1;
 if(m.map)m.map.encoding=THREE.LinearEncoding;else if(m.color){m.color.setRGB(lin(m.color.r),lin(m.color.g),lin(m.color.b));if(lava&&m.color.r>.8&&m.color.b<.2){m.emissive.copy(m.color);m.emissiveIntensity=.9}}
 m.roughness=Math.max(m.roughness||0,.7);m.metalness=0;m.needsUpdate=true}})}
const ld=u=>new Promise((ok,no)=>new THREE.GLTFLoader().load(u,ok,undefined,no));
export async function loadAssets(prog){
 if(!THREE.GLTFLoader||!THREE.SkeletonUtils)return false;
 const tot=HEROES.length+3+XL.length;let n=0;const run=p=>p.then(r=>r,e=>{console.warn('asset',e);return null}).then(r=>{prog&&prog(++n/tot);return r});
 const [anim,props,vol,...rest]=await Promise.all([run(ld('assets/anim.glb')),run(ld('assets/props.glb')),run(ld('assets/volcano.glb')),...HEROES.map(h=>run(ld('assets/chars/'+h+'.glb'))),...XL.map(x=>run(ld(x[1])))]);
 const hs=rest.slice(0,HEROES.length),xs=rest.slice(HEROES.length);
 if(props){A.props={};props.scene.children.forEach(o=>A.props[o.name]=o);fix(props.scene)}
 xs.forEach((g,i)=>{if(g&&A.props){fix(g.scene);A.props[XL[i][0]]=g.scene}});
 if(vol){fix(vol.scene,true);A.volcano=vol.scene}
 if(anim&&hs.every(Boolean)){A.clips={};anim.animations.forEach(c=>A.clips[c.name]=c);A.heroes={};hs.forEach((g,i)=>{fix(g.scene);A.heroes[HEROES[i]]=g.scene})}
 return has()}
export const prop=n=>{const o=A.props&&A.props[n];return o?o.clone():null};
// copia i materiali con un colore moltiplicato (tint) e/o un bagliore (emissive), con cache
export function tint(o,hex,em){o.traverse(m=>{if(!m.isMesh)return;const k=m.material.uuid+':'+hex+':'+em;let t=TC[k];if(!t){t=TC[k]=m.material.clone();if(hex!=null)t.color.setHex(hex);if(em)t.emissive.setHex(em)}m.material=t});return o}
export function centered(o){const b=new THREE.Box3().setFromObject(o),c=b.getCenter(new THREE.Vector3()),g=new THREE.Group();o.position.sub(c);g.add(o);return g}
export const shade=(o,on=true)=>{o.traverse(m=>{if(m.isMesh)m.castShadow=on});return o};
