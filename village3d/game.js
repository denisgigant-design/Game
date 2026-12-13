import * as T from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {M,mat,box,beam,rand,label} from './materials.js';
import * as A from './assets.js';
const $=s=>document.getElementById(s), renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.65));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;renderer.outputColorSpace=T.SRGBColorSpace;$('viewport').appendChild(renderer.domElement);
const scene=new T.Scene(),camera=new T.PerspectiveCamera(57,innerWidth/innerHeight,.1,420);
const pm=new T.PMREMGenerator(renderer),env=new RoomEnvironment();scene.environment=pm.fromScene(env,.12).texture;env.dispose();pm.dispose();
scene.background=new T.Color(0xb9c6cb);scene.fog=new T.FogExp2(0xb9c6cb,.009);
const sky=new T.Mesh(new T.SphereGeometry(380,24,16),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{},vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 v;void main(){vec3 n=normalize(v);float h=max(n.y,0.);float c=sin(n.x*14.+sin(n.z*8.))*sin(n.z*19.+n.y*6.);vec3 col=mix(vec3(.74,.79,.80),vec3(.39,.50,.61),pow(h,.65));col=mix(col,vec3(.84,.86,.85),smoothstep(.0,.8,c)*.52);gl_FragColor=vec4(col,1.);}'}));scene.add(sky);
const hemi=new T.HemisphereLight(0xdce9f5,0x646348,2.0);scene.add(hemi);
const sun=new T.DirectionalLight(0xffe6c6,2.6);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-33,right:33,top:33,bottom:-33,near:.5,far:115});sun.shadow.normalBias=.035;sun.shadow.bias=-.0002;sun.shadow.radius=4;scene.add(sun,sun.target);
const world=new T.Group();scene.add(world);
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),mix=T.MathUtils.lerp,smooth=(a,b,x)=>{let t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
const END=455;
// Hand-authored reference-based course, not survey coordinates.
function path(d){return new T.Vector3(2.8*Math.sin(d*.014)-2.8+9*smooth(180,300,d),1.25*smooth(22,72,d)-1.25*smooth(82,122,d)+4.8*smooth(125,360,d),-d)}
function sample(d,x=0){let p=path(d),a=path(d-.3),b=path(d+.3);let v=b.sub(a);v.y=0;v.normalize();p.x+=-v.z*x;p.z+=v.x*x;return p}
function yaw(d){let a=path(d-1),b=path(d+1);return Math.atan2(-(b.x-a.x),-(b.z-a.z))}
function ribbon(parent,start,end,left,right,raise,material){let v=[],uv=[],ix=[];let n=Math.ceil((end-start)/2);for(let i=0;i<=n;i++){let d=mix(start,end,i/n);for(let x of [left,right]){let p=sample(d,x);v.push(p.x,p.y+raise,p.z);uv.push(x/4,d/4)}if(i<n){let k=i*2;ix.push(k,k+1,k+2,k+1,k+3,k+2)}}let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(ix);geo.computeVertexNormals();let m=new T.Mesh(geo,material);m.receiveShadow=true;parent.add(m);return m}
function put(g,obj,d,x,y=0,rot=0){obj.position.copy(sample(d,x));obj.position.y+=y;obj.rotation.y=yaw(d)+rot;g.add(obj);return obj}
function batch(g){g.updateMatrixWorld(true);let buckets=new Map();g.traverse(o=>{if(!o.isMesh||Array.isArray(o.material))return;let geo=o.geometry.clone();geo.applyMatrix4(o.matrixWorld);if(geo.index){let old=geo;geo=geo.toNonIndexed();old.dispose()}let id=o.material.uuid+'_'+o.castShadow;let b=buckets.get(id)||{m:o.material,cast:o.castShadow,list:[]};b.list.push(geo);buckets.set(id,b)});let result=new T.Group();for(let b of buckets.values()){let geo=mergeGeometries(b.list);b.list.forEach(v=>v.dispose());if(geo){let mesh=new T.Mesh(geo,b.m);mesh.castShadow=b.cast;mesh.receiveShadow=true;result.add(mesh)}}return result}
function mark(g,d,x,w,l,m){return put(g,box(new T.Group(),w,.012,l,0,0,0,m),d,x,.012)}
const riverMat=new T.MeshPhysicalMaterial({color:0x365a5a,metalness:.27,roughness:.27,clearcoat:1,clearcoatRoughness:.2});
const time={value:0};riverMat.onBeforeCompile=s=>{s.uniforms.uTime=time;s.vertexShader='uniform float uTime;\n'+s.vertexShader;s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n transformed.z += .06*sin(position.x*1.7+uTime*1.5)+.035*cos(position.y*3.-uTime);');};
const water=new T.Mesh(new T.PlaneGeometry(125,36,100,30),riverMat);water.rotation.x=-Math.PI/2;water.position.set(0,-1.4,-70);water.receiveShadow=true;scene.add(water);
for(let start=-40;start<END+50;start+=45){let end=start+45,g=new T.Group();ribbon(g,start,end,-4.45,4.45,0,M.road);for(let s of [-1,1]){let a=s===-1?-6.65:4.45,b=s===-1?-4.45:6.65;ribbon(g,start,end,a,b,.16,M.concrete);ribbon(g,start,end,s*4.43-.1,s*4.43+.1,.18,M.stone);ribbon(g,start,end,s*4.03-.045,s*4.03+.045,.014,M.yellow);ribbon(g,start,end,s*3.86-.045,s*3.86+.045,.014,M.yellow);for(let d=start+1;d<end;d+=2.2)mark(g,d,s*5.55,2.04,.025,M.black).position.y+=.16;
if(end<53||start>88){ribbon(g,start,end,s===-1?-52:6.65,s===-1?-6.65:52,-.09,M.grass)}}
for(let d=start+2;d<end;d+=7)mark(g,d,0,.115,3.8,M.white);
for(let d=start+8;d<end;d+=25){for(let s of [-1,1]){if(d<43||d>95){put(g,A.lamp(),d,s*6.05,.17,s===1?Math.PI:0);if(d>195||d<15)put(g,A.tree(),d+5,s*10,.0)}}}
let b=batch(g);b.name='Road mesh '+start;world.add(b);}
const landmarks=new T.Group();
put(landmarks,A.shanty(),105,-13,0,Math.PI/2);
put(landmarks,A.curvedCorner(),155,-15,0,Math.PI/2);
put(landmarks,A.riverside(),161,15,0,-Math.PI/2);
put(landmarks,A.monument(),137,-6.8,.18,Math.PI/4);
for(let s of [-1,1]){for(let d=50;d<91;d+=8){put(landmarks,A.railing(8),d,s*6.5,.18,Math.PI/2);put(landmarks,box(new T.Group(),.4,.46,8,0,0,0,M.concrete),d,s*6.5,-.05);}
for(let d=214;d<425;d+=12){put(landmarks,A.house(),d,s*(13+rand()*2),0,s===-1?Math.PI/2:-Math.PI/2);put(landmarks,box(new T.Group(),.3,.75,9,0,0,0,M.stone),d,s*8,.37);}}
for(let d of [126,192]){for(let x=-3.8;x<4;x+=.85)mark(landmarks,d,x,.5,2.4,M.white)}
for(let i=0;i<10;i++){let x=i%2?7.4:-7.4;put(landmarks,A.car([0x65727a,0x283b4d,0xc0c0b9,0x7d2936][i%4]),131+i*6,x,.17,i%2?0:Math.PI)}
for(let s of [-1,1])for(let i=0;i<12;i++){let x=s*(10+i*3),d=47+rand()*45;put(landmarks,A.tree(),d,x,-1.3)}
// Bridge abutments and deck below the drivable surface.
for(let d of [52,88])put(landmarks,box(new T.Group(),13.8,2.5,2.5,0,0,0,M.concrete),d,0,-1.25);
ribbon(landmarks,50,90,-6.85,6.85,-.35,M.concrete);
for(let s of [-1,1])for(let d=52;d<90;d+=5)put(landmarks,box(new T.Group(),.42,.65,5,0,0,0,M.concrete),d,s*6.75,-.35);
// Side-street apron and painted junction box.
let j=new T.Group();box(j,27,.08,10,0,-.04,0,M.road);for(let i=-1;i<=1;i++)box(j,3.8,.018,.12,i*5,.01,0,M.white);put(landmarks,j,126,-16,-.015);
for(let i=-3;i<=3;i++){let a=box(new T.Group(),.075,.012,4.7,0,0,0,M.yellow);a.rotation.y=.72;put(landmarks,a,126,i*1.0,.019,.72)}
for(let d of [122,130])for(let s of [-1,1]){let traffic=new T.Group();box(traffic,.15,3.3,.15,0,1.65,0,M.metal);box(traffic,.38,.95,.25,0,3.05,0,M.black);for(let i=0;i<3;i++)box(traffic,.18,.18,.08,0,3.35-i*.29,.16,i===2?M.green:mat(0x392b24));put(landmarks,traffic,d,s*5.8,.16,s===-1?0:Math.PI)}
world.add(batch(landmarks));
const runner=A.leprechaun();scene.add(runner.g);let obstacles=[],spawn=20,d=0,lane=0,x=0,jump=0,vy=0,slide=0,gold=0,best=0,mode='menu',last=performance.now(),camPos=new T.Vector3(),look=new T.Vector3(),speed=10,inspection=null,inspectAngle=0,flash=0;
try{best=Number(localStorage.getItem('mulvillage-best'))||0}catch(e){}
const zones=[ [0,'Church Road · Tolka approach'],[45,'River Tolka · Mulhuddart Bridge'],[94,'The Shanty · historical façade'],[132,'Mulhuddart Village · Riverside / SPAR'],[205,'Village uphill approach']];
function currentZone(){return zones.filter(z=>d>=z[0]).at(-1)[1]}
function clearObjects(){for(let o of obstacles)scene.remove(o.g);obstacles=[]}
function addObject(t,at,l){let o=t==='coin'?A.coin():t==='car'?A.car(0x607786):t==='gate'?A.gate():A.barrier();put(scene,o,at,l*2.7,t==='coin'?1.0:0);obstacles.push({t,d:at,l,g:o})}
function begin(){if(inspection)closeInspect();clearObjects();d=0;lane=x=jump=vy=slide=gold=0;spawn=22;mode='run';$('menu').hidden=true;$('hud').hidden=false;camPos.copy(sample(-7));camPos.y+=4;look.copy(sample(10));look.y+=1.2}
function end(win){mode='over';let score=Math.floor(d)+gold*50;if(score>best){best=score;try{localStorage.setItem('mulvillage-best',best)}catch(e){}}$('title').innerHTML=win?'VILLAGE<br><em>COMPLETE.</em>':'RUN<br><em>OVER.</em>';$('description').textContent=Math.floor(d)+' m · '+gold+' gold · score '+score+' · best '+best;$('play').textContent='Run again';$('menu').hidden=false}
function act(k){if(mode!=='run')return;if(k==='left')lane=clamp(lane-1,-1,1);if(k==='right')lane=clamp(lane+1,-1,1);if(k==='up'&&jump<.01){vy=7.1;slide=0}if(k==='down'&&jump<.15)slide=.8}
function update(dt,t){if(mode==='run'){speed=10+Math.min(7,d/80);d+=speed*dt;x=mix(x,lane*2.7,1-Math.exp(-dt*12));if(jump>0||vy>0){jump=Math.max(0,jump+vy*dt);vy-=17.5*dt;if(jump===0)vy=0}slide=Math.max(0,slide-dt);while(spawn<Math.min(d+90,END-10)){let l=Math.floor(rand()*3)-1;if(rand()<.6){for(let i=0;i<5;i++)addObject('coin',spawn+i*2.6,l);spawn+=20}else{addObject(['car','barrier','gate'][Math.floor(rand()*3)],spawn,l);spawn+=15+rand()*7}}for(let o of obstacles){if(o.got)continue;if(Math.abs(o.d-d)<(o.t==='car'?2.15:1.05)&&Math.abs(o.l*2.7-x)<.9){if(o.t==='coin'){o.got=true;o.g.visible=false;gold++;flash=.35}else if((o.t==='barrier'&&jump>.9)||(o.t==='gate'&&slide>0)){o.got=true}else{end(false);break}}}obstacles=obstacles.filter(o=>{if(o.d<d-15){scene.remove(o.g);return false}return true});if(d>=END)end(true);flash=Math.max(0,flash-dt);$('flash').style.opacity=flash>0?1:0;$('distance').textContent=Math.floor(d)+' m';$('gold').textContent=gold;$('zone').textContent=currentZone();}
if(mode!=='inspect'){let p=sample(d,x);runner.g.position.copy(p);runner.g.position.y+=jump;runner.g.rotation.y=yaw(d);runner.g.scale.y=slide>0?.54:1;let swing=mode==='run'?Math.sin(t*13)*.75:0;runner.arms[0].rotation.x=swing;runner.arms[1].rotation.x=-swing;runner.legs[0].rotation.x=-swing;runner.legs[1].rotation.x=swing;runner.body.position.y=mode==='run'?Math.abs(Math.sin(t*13))*.035:0;for(let o of obstacles)if(o.t==='coin'){o.g.rotation.y=t*3.4;o.g.position.y=sample(o.d).y+1+Math.sin(t*4+o.d)*.13}
let back=sample(d-7.8,x*.35);back.y+=3.8;camPos.lerp(back,1-Math.exp(-dt*7));let target=sample(d+11,x*.12);target.y+=1.4;look.lerp(target,1-Math.exp(-dt*8));camera.position.copy(camPos);camera.lookAt(look);sun.position.copy(p).add(new T.Vector3(-22,38,12));sun.target.position.copy(p).add(new T.Vector3(0,0,-12));sun.target.updateMatrixWorld();sky.position.copy(camera.position)}
else if(inspection){inspectAngle+=dt*.25;let r=inspection.radius;camera.position.set(Math.sin(inspectAngle)*r*1.7,r*.95,Math.cos(inspectAngle)*r*1.7);camera.lookAt(0,inspection.height*.45,0);sun.position.set(-r,Math.max(14,r*2),r);sun.target.position.set(0,0,0);sun.target.updateMatrixWorld();sky.position.copy(camera.position)}
time.value=t;renderer.render(scene,camera)}
function frame(ms){let dt=Math.min(.05,(ms-last)/1000);last=ms;update(dt,ms/1000);requestAnimationFrame(frame)}
function showInspect(key){clearObjects();if(inspection){scene.remove(inspection.g,inspection.floor)}mode='inspect';world.visible=runner.g.visible=water.visible=false;let g=A.catalog[key]();let b=new T.Box3().setFromObject(g),s=b.getSize(new T.Vector3()),c=b.getCenter(new T.Vector3());g.position.set(-c.x,-b.min.y,-c.z);scene.add(g);let radius=Math.max(2.2,s.x,s.y,s.z)*.74;let floor=new T.Mesh(new T.CircleGeometry(radius*1.8,64),M.concrete);floor.rotation.x=-Math.PI/2;floor.position.y=-.035;floor.receiveShadow=true;scene.add(floor);inspection={g,floor,radius,height:s.y};$('menu').hidden=true;$('hud').hidden=true;$('inspect').hidden=false}
function closeInspect(){if(inspection){scene.remove(inspection.g,inspection.floor);inspection=null}world.visible=runner.g.visible=water.visible=true;mode='menu';$('inspect').hidden=true;$('menu').hidden=false;$('hud').hidden=false}
$('assets').onclick=()=>{$('assetSelect').value='riverside';showInspect('riverside')};$('assetSelect').onchange=e=>showInspect(e.target.value);$('back').onclick=closeInspect;$('play').onclick=()=>{if(mode==='paused'){mode='run';$('menu').hidden=true}else begin()};$('pause').onclick=()=>{if(mode==='run'){mode='paused';$('title').innerHTML='TAKE A<br><em>BREATHER.</em>';$('play').textContent='Continue';$('menu').hidden=false}};
document.querySelectorAll('[data-act]').forEach(b=>b.onclick=()=>act(b.dataset.act));addEventListener('keydown',e=>{let k={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down',' ':'up'}[e.key];if(k){e.preventDefault();act(k)}if(e.key==='Escape')$('pause').click()});let touch=null;renderer.domElement.addEventListener('pointerdown',e=>{touch=[e.clientX,e.clientY]});renderer.domElement.addEventListener('pointerup',e=>{if(!touch)return;let dx=e.clientX-touch[0],dy=e.clientY-touch[1];touch=null;if(Math.max(Math.abs(dx),Math.abs(dy))>18)act(Math.abs(dx)>Math.abs(dy)?dx>0?'right':'left':dy>0?'down':'up')});
addEventListener('resize',()=>{renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()});document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='run')$('pause').click()});
$('wet').oninput=e=>{M.road.roughness=1-Number(e.target.value)*.6};$('light').oninput=e=>{sun.intensity=Number(e.target.value)};$('loading').hidden=true;$('menu').hidden=false;camPos.copy(sample(-8));camPos.y+=4;look.copy(sample(10));requestAnimationFrame(frame);
