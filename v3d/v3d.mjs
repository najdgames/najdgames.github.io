// القرية الثلاثية الأبعاد — مجسمات حقيقية بإضاءة وظلال وحركة
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';

const BASE=(document.currentScript&&document.currentScript.src)||'';
const MODELS={th:'building_castle_yellow',gs:'building_market_yellow',gm:'building_blacksmith_yellow',hut:'building_home_A_yellow',
 gmine:'building_windmill_yellow',gdrill:'building_mine_yellow',camp:'building_barracks_yellow',spell:'building_church_yellow',
 a:'building_tower_A_yellow',c:'building_tower_B_yellow',m:'building_tower_catapult_yellow',x:'building_archeryrange_yellow',
 l:'building_tower_A_blue',i:'building_tower_B_blue'};
const OBM={palm:'trees_A_large',acacia:'tree_single_B',rocks:'rock_single_A',bush:'trees_B_medium'};
const EXTRA=['wall_straight','building_scaffolding','building_destroyed','trees_A_large','trees_B_medium','tree_single_A','tree_single_B','rock_single_A','rock_single_C','hills_A_trees','mountain_A_grass_trees','cloud_big','cloud_small','barrel','crate_A_big','sack','tent','flag_yellow','weaponrack','wheelbarrow','resource_lumber','resource_stone','building_well_yellow','building_home_B_yellow','building_tavern_yellow','building_lumbermill_yellow'];
const CHARS={soldier:'ch_Rogue',sword:'ch_Barbarian',camel:'ch_Knight',knight:'ch_Knight'};
const WALLC=[0xb8b0a2,0xa9a39a,0xd6ab6e,0x5a5f6a];

const V={ready:false,active:false,lib:{},chars:{},objs:new Map(),walls:new Map(),obs:new Map(),walkers:[],troops:[],clouds:[],t:0};
let renderer,scene,camera,sun,canvas,ground,sand,clock=new THREE.Clock();
const loader=new GLTFLoader();
function url(n){return new URL('models/'+n+'.glb',import.meta.url).href}
function load(n){return new Promise(r=>loader.load(url(n),g=>r(g),undefined,()=>r(null)))}

function texFromArt(key,rep){const src=window.ART&&window.ART.m&&window.ART.m[key];if(!src)return null;const t=new THREE.TextureLoader().load(src);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep,rep);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t}

async function init(){
 canvas=document.createElement('canvas');canvas.id='v3c';canvas.style.cssText='position:absolute;pointer-events:none;border-radius:14px;display:none';
 const vcv=document.getElementById('vcv');if(!vcv)return;vcv.parentNode.style.position='relative';vcv.parentNode.insertBefore(canvas,vcv);
 renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
 scene=new THREE.Scene();scene.background=new THREE.Color(0xcfe8f5);scene.fog=new THREE.Fog(0xcfe8f5,60,140);
 camera=new THREE.OrthographicCamera(-10,10,10,-10,-200,400);
 scene.add(new THREE.HemisphereLight(0xfff6e0,0x5a7040,1.15));
 sun=new THREE.DirectionalLight(0xfff0d0,2.3);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);const sc=sun.shadow.camera;sc.left=-34;sc.right=34;sc.top=34;sc.bottom=-34;sc.near=1;sc.far=160;sun.shadow.bias=-0.0006;sun.shadow.normalBias=0.03;scene.add(sun);scene.add(sun.target);
 const N=window.__vtN||40;
 const gt=texFromArt('g_grass',N/4),st=texFromArt('g_sand',30);
 sand=new THREE.Mesh(new THREE.PlaneGeometry(N+120,N+120),new THREE.MeshLambertMaterial({color:st?0xffffff:0xe2c48a,map:st}));sand.rotation.x=-Math.PI/2;sand.position.set(N/2,-0.02,N/2);sand.receiveShadow=true;scene.add(sand);
 ground=new THREE.Mesh(new THREE.PlaneGeometry(N+1.2,N+1.2),new THREE.MeshLambertMaterial({color:gt?0xffffff:0x6fa843,map:gt}));ground.rotation.x=-Math.PI/2;ground.position.set(N/2,0,N/2);ground.receiveShadow=true;scene.add(ground);
 const all=[...new Set([...Object.values(MODELS),...EXTRA])];
 const res=await Promise.all(all.map(n=>load(n).then(g=>[n,g])));res.forEach(([n,g])=>{if(g){g.scene.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});V.lib[n]=g.scene}});
 const ch=await Promise.all(Object.values(CHARS).filter((v,i,a)=>a.indexOf(v)===i).map(n=>load(n).then(g=>[n,g])));ch.forEach(([n,g])=>{if(g){g.scene.traverse(o=>{if(o.isMesh){o.castShadow=true}});V.chars[n]=g}});
 decorate(N);V.ready=true;
}
function inst(name,size){const src=V.lib[name];if(!src)return null;const o=src.clone(true);const b=new THREE.Box3().setFromObject(o),sz=b.getSize(new THREE.Vector3());const k=size/Math.max(sz.x,sz.z);o.scale.setScalar(k);const w=new THREE.Group();o.position.y=-b.min.y*k;w.add(o);w.userData.h=sz.y*k;return w}
function decorate(N){const rnd=(i,j)=>{const s=Math.sin(i*127.1+j*311.7)*43758.5453;return s-Math.floor(s)};
 for(let i=-10;i<N+10;i+=2)for(let j=-10;j<N+10;j+=2){if(i>=-1&&i<=N&&j>=-1&&j<=N)continue;const n=rnd(i,j);if(n>.42)continue;const kind=n<.08?'mountain_A_grass_trees':n<.16?'hills_A_trees':n<.3?'trees_A_large':'trees_B_medium';const o=inst(kind,kind.startsWith('mountain')?4.5:kind.startsWith('hills')?3.2:1.8+rnd(j,i));if(o){o.position.set(i+1,0,j+1);o.rotation.y=rnd(i,j)*6.28;scene.add(o)}}
}
const SPT={};function sprTex(key){if(SPT[key])return SPT[key];const src=window.ART&&window.ART.m&&window.ART.m[key];if(!src)return null;const t=new THREE.TextureLoader().load(src);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return SPT[key]=t}
const SHT=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');const g=x.createRadialGradient(32,32,4,32,32,32);g.addColorStop(0,'rgba(0,0,0,.45)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)})();
function stageOf(lv){return lv<=3?1:lv<=7?2:3}
function mkSprite(k,s,lv){const key='nb_'+k+stageOf(lv);const t=sprTex(key);if(!t)return null;const g=new THREE.Group();
 const m=new THREE.Sprite(new THREE.SpriteMaterial({map:t,alphaTest:.45,toneMapped:false,depthWrite:true}));m.center.set(.5,.02);const w=s*1.414*1.12*(SPK[k]||1);m.scale.set(w,w,1);m.position.set(s/2,0,s/2);g.add(m);
 const sh=new THREE.Mesh(new THREE.PlaneGeometry(s*1.25,s*1.25),new THREE.MeshBasicMaterial({map:SHT,transparent:true,depthWrite:false}));sh.rotation.x=-Math.PI/2;sh.position.y=.02;g.add(sh);g.userData.key=key;return g}
const SPK={hut:.9,a:.95,c:.95,m:.95,spell:.95};
const FACE=-Math.PI/4*3;
function sizeFor(k,s){return 1.3*s*({th:1.05,hut:.95,gmine:1,gdrill:1.05,camp:1.05,spell:.9,a:.8,c:.85,m:.9,x:.95,l:.8,i:.85,gs:1,gm:.95}[k]||1)}
function syncBuildings(L){const seen=new Set();
 L.b.forEach(b=>{if(b.k==='w')return;seen.add(b.id);let e=V.objs.get(b.id);const K=window.__vtK(b.k),s=K.s;
  const sk='nb_'+b.k+stageOf(b.lv);if(!e||e.k!==b.k||(e.sp&&e.sk!==sk)){if(e)scene.remove(e.g);const g=new THREE.Group();let m=mkSprite(b.k,s,b.lv),sp=!!m;if(!m){const name=MODELS[b.k];m=name&&inst(name,sizeFor(b.k,s));if(m)m.rotation.y=FACE}if(m)g.add(m);scene.add(g);e={g,m,k:b.k,lv:-1,sc:null,sp,sk};V.objs.set(b.id,e)}
  e.g.position.set(e.sp?b.x:b.x+s/2,0,e.sp?b.y:b.y+s/2);
  const up=!!L.up[b.id];if(up&&!e.sc){e.sc=inst('building_scaffolding',s*.9);if(e.sc){e.sc.position.set(e.sp?s/2:0,0,e.sp?s/2:0);e.g.add(e.sc)}}if(!up&&e.sc){e.g.remove(e.sc);e.sc=null}
  if(e.m&&!e.sp){const lvS=1+Math.min(9,b.lv-1)*.025;e.m.scale.setScalar(lvS)}
  e.g.userData.b=b});
 for(const [id,e] of V.objs)if(!seen.has(id)){scene.remove(e.g);V.objs.delete(id)}}
function syncWalls(L){const W=L.b.filter(b=>b.k==='w'),set=new Set(W.map(b=>b.x+','+b.y)),lv=(L.wall&&L.wall.lv)||1,g=lv>=7?3:lv>=5?2:lv>=3?1:0,key=W.map(b=>b.x+','+b.y).join('|')+'#'+g;
 if(V.wkey===key)return;V.wkey=key;for(const o of V.walls.values())scene.remove(o);V.walls.clear();
 const col=new THREE.Color(WALLC[g]);
 W.forEach(b=>{const grp=new THREE.Group();grp.position.set(b.x+.5,0,b.y+.5);const px=set.has((b.x+1)+','+b.y),nx=set.has((b.x-1)+','+b.y),py=set.has(b.x+','+(b.y+1)),ny=set.has(b.x+','+(b.y-1));
  const add=(rot,half,off)=>{const m=inst('wall_straight',half?.62:1.08);if(!m)return;m.rotation.y=rot;m.scale.y*=.9+g*.12;if(off)m.position.copy(off);m.traverse(o=>{if(o.isMesh){o.material=o.material.clone();o.material.color.copy(col)}});grp.add(m)};
  const hx=px||nx,hy=py||ny;if(hx)add(0,false);if(hy)add(Math.PI/2,false);if(!hx&&!hy)add(0,true);
  scene.add(grp);V.walls.set(b.id,grp)})}
function syncObs(L){const seen=new Set();(L.ob||[]).forEach(o=>{seen.add(o.id);if(V.obs.has(o.id))return;const m=inst(OBM[o.v]||'rock_single_A',o.s*(o.v==='rocks'?.9:1.1));if(!m)return;m.position.set(o.x+o.s/2,0,o.y+o.s/2);m.rotation.y=o.id*1.7;scene.add(m);V.obs.set(o.id,m)});
 for(const [id,m] of V.obs)if(!seen.has(id)){scene.remove(m);V.obs.delete(id)}}
function mkChar(kind){const g=V.chars[CHARS[kind]||'ch_Rogue'];if(!g)return null;const o=SkeletonUtils.clone(g.scene);o.scale.setScalar(.5);const mx=new THREE.AnimationMixer(o);const acts={};g.animations.forEach(a=>acts[a.name]=mx.clipAction(a));scene.add(o);return {o,mx,acts,cur:null}}
function play(c,n){if(!c||c.cur===n||!c.acts[n])return;const a=c.acts[n];a.reset().fadeIn(.2).play();if(c.cur&&c.acts[c.cur])c.acts[c.cur].fadeOut(.2);c.cur=n}
function syncLife(L,walk){while(V.walkers.length<walk.length){const w=walk[V.walkers.length];V.walkers.push(mkChar(w.k))}
 walk.forEach((w,i)=>{const c=V.walkers[i];if(!c)return;c.o.visible=true;c.o.position.set(w.u,0,w.v);const moving=!(w.wait>0);play(c,moving?'Walking_A':'Idle');if(moving&&w.t){c.o.rotation.y=Math.atan2(w.t[0]-w.u,w.t[1]-w.v)}});
 for(let i=walk.length;i<V.walkers.length;i++)if(V.walkers[i])V.walkers[i].o.visible=false;
 const cp=L.b.find(b=>b.k==='camp');const n=cp?Math.min(10,Object.values(L.army||{}).reduce((a,b)=>a+b,0)):0;
 while(V.troops.length<n)V.troops.push(mkChar('knight'));
 V.troops.forEach((c,i)=>{if(!c)return;if(i>=n){c.o.visible=false;return}c.o.visible=true;const a=i*.63;c.o.position.set(cp.x+1+Math.cos(a)*1.6,0,cp.y+1+Math.sin(a)*1.6);c.o.rotation.y=Math.atan2(Math.cos(a),Math.sin(a));play(c,i%3===0?'Cheer':'2H_Melee_Idle')});
 // عمّال عند المباني اللي تتطور
 V.builders=V.builders||[];const ups=Object.keys(L.up).map(id=>L.b.find(q=>q.id==id)).filter(Boolean);while(V.builders.length<ups.length)V.builders.push(mkChar('sword'));
 V.builders.forEach((c,i)=>{if(!c)return;const b=ups[i];if(!b){c.o.visible=false;return}const s=window.__vtK(b.k).s;c.o.visible=true;c.o.position.set(b.x+s+.35,0,b.y+s/2);c.o.rotation.y=-Math.PI/2;play(c,'1H_Melee_Attack_Chop')})}
function fit(){const vcv=document.getElementById('vcv');if(!vcv)return false;const d=window.devicePixelRatio||1;canvas.style.left=vcv.offsetLeft+'px';canvas.style.top=vcv.offsetTop+'px';canvas.style.width=vcv.offsetWidth+'px';canvas.style.height=vcv.offsetHeight+'px';const w=Math.round(vcv.offsetWidth*d),h=Math.round(vcv.offsetHeight*d);if(canvas.width!==w||canvas.height!==h){renderer.setSize(w,h,false)}return [w,h]}
function setCam(C,ITW,ITH){const wh=fit();if(!wh)return;const [w,h]=wh;const ppu=C.z*ITW/Math.SQRT2;camera.left=-w/2/ppu;camera.right=w/2/ppu;camera.top=h/2/ppu;camera.bottom=-h/2/ppu;camera.updateProjectionMatrix();
 const u=C.y/ITH+C.x/ITW,v=C.y/ITH-C.x/ITW;const P=Math.PI/6,D=80;camera.position.set(u+D*Math.cos(P)*Math.SQRT1_2,D*Math.sin(P),v+D*Math.cos(P)*Math.SQRT1_2);camera.up.set(0,1,0);camera.lookAt(u,0,v);
 sun.position.set(u-18,32,v-8);sun.target.position.set(u,0,v)}
function frame(L,walk,C,ITW,ITH){if(!V.ready)return false;const dt=Math.min(.05,clock.getDelta());V.t+=dt;
 syncBuildings(L);syncWalls(L);syncObs(L);syncLife(L,walk);
 [...V.walkers,...V.troops,...(V.builders||[])].forEach(c=>c&&c.o.visible&&c.mx.update(dt));
 V.clouds.forEach((c,i)=>{c.position.x+=dt*(.5+i*.08);if(c.position.x>70)c.position.x=-30});
 // تمايل بسيط للشجر وقت النفخ
 setCam(C,ITW,ITH);renderer.render(scene,camera);return true}
function show(on){if(!canvas)return;canvas.style.display=on?'block':'none';V.active=on;const vcv=document.getElementById('vcv');if(vcv)vcv.style.background=on?'transparent':''}
window.V3D={frame,show,get ready(){return V.ready},get active(){return V.active}};
init().catch(e=>console.warn('V3D',e));
