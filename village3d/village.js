import * as T from 'three';
import {M,mat,box,ball,cyl,label,rand} from './materials.js';
import * as A from './assets.js';
const G=n=>{let g=new T.Group();g.name=n;return g};const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const paint=mat(0xe4ddca,.8),yellow=mat(0xe2b73a,.7),dark=mat(0x303834,.8),stone=M.stone,grass=M.grass;
function tileMat(base,w,d,scale=3){let m=base.clone();for(let key of ['map','bumpMap','roughnessMap'])if(base[key]){m[key]=base[key].clone();m[key].repeat.set(Math.max(.5,w/scale),Math.max(.5,d/scale));m[key].needsUpdate=true}return m}
const roadMat=tileMat(M.road,10,30,4);roadMat.roughness=.86;roadMat.envMapIntensity=.7;const walkMat=tileMat(M.concrete,3,18,3);
const metal=M.metal;
export function buildVillage(){let g=G('Mulhuddart village — walkable blocks'),solids=[],doors=[],lamps=[],puddles=[],roads=[],buildings=[];
function solid(x,z,w,d){solids.push({x,z,w,d})}
function ground(w,d,x,z,m,y=-.06){return box(g,w,.1,d,x,y,z,m)}
function road(x,z,w,d,axis){let r=ground(w,d,x,z,tileMat(M.road,w,d,4),-.055);roads.push(r.material);if(axis==='z'){for(let s of [-1,1]){ground(2.2,d,x+s*(w/2+1.1),z,tileMat(M.concrete,2.2,d,2),.045);ground(.16,d,x+s*w/2,z,stone,.065);ground(.065,d,x+s*(w/2-.23),z,yellow,.006)}for(let t=-d/2+4;t<d/2-2;t+=8)ground(.12,3.8,x,z+t,paint,.006)}else{for(let s of [-1,1]){ground(w,2.2,x,z+s*(d/2+1.1),tileMat(M.concrete,w,2.2,2),.045);ground(w,.16,x,z+s*d/2,stone,.065);ground(w,.065,x,z+s*(d/2-.23),yellow,.006)}for(let t=-w/2+4;t<w/2-2;t+=8)ground(3.8,.12,x+t,z,paint,.006)}}
function put(o,x,z,rot=0,y=0){o.position.set(x,y,z);o.rotation.y=rot;g.add(o);return o}
function building(o,x,z,rot,w,d){put(o,x,z,rot);let side=Math.abs(Math.sin(rot))>.7;solid(x,z,side?d:w,side?w:d);buildings.push(o);return o}
function door(name,key,x,z,rot){let o=G('Entrance '+name);box(o,1.35,2.37,.15,0,1.19,0,metal);box(o,1.15,2.17,.16,0,1.12,.035,M.glass);box(o,.075,.36,.15,.43,1.1,.19,M.gold);box(o,1.55,.09,.55,0,.06,.12,stone);box(o,1.42,.22,.33,0,2.44,.05,M.black);put(o,x,z,rot,.03);let f=new T.Vector3(Math.sin(rot),0,Math.cos(rot));doors.push({name,key,x:x+f.x*.75,z:z+f.z*.75,front:f,mesh:o});return o}
function wall(x,z,w,d){box(g,w,.88,d,x,.44,z,stone);box(g,w+.12,.12,d+.12,x,.94,z,M.concrete);solid(x,z,w,d)}
function lamp(x,z,rot=0){let l=put(A.lamp(),x,z,rot,.1);lamps.push({x:x+Math.cos(rot)*1.48,z:z-Math.sin(rot)*1.48,y:6.14});return l}
function house(x,z,rot){building(A.house(),x,z,rot,7,8)}
function hedge(x,z,w,d){let h=G('Hedge');box(h,w,.62,d,0,.31,0,grass);for(let i=0;i<Math.ceil(w+d)*2;i++)ball(h,(rand()-.5)*w,.58+rand()*.16,(rand()-.5)*d,.48,.42,.45,M.leaf);put(h,x,z);solid(x,z,w,d)}
function plaza(x,z,w,d){ground(w,d,x,z,tileMat(M.concrete,w,d,2),.035);for(let t=-w/2+2;t<w/2;t+=2)ground(.023,d,x+t,z,dark,.09);for(let t=-d/2+2;t<d/2;t+=2)ground(w,.023,x,z+t,dark,.09)}
function planter(x,z){box(g,2,.48,1.1,x,.24,z,stone);box(g,1.85,.06,.95,x,.51,z,mat(0x433927));for(let i=0;i<12;i++)ball(g,x+(rand()-.5)*1.6,.65,z+(rand()-.5)*.8,.2,.17,.2,i%4===0?M.red:M.leaf);solid(x,z,2,1.1)}
function bollard(x,z){cyl(g,.09,.12,.87,x,.44,z,metal,12);cyl(g,.095,.095,.13,x,.72,z,yellow,12)}
function crossing(x,z,axis){for(let i=-4;i<=4;i++)ground(axis==='z'?.62:2.1,axis==='z'?2.1:.62,x+(axis==='z'?i*.9:0),z+(axis==='z'?0:i*.9),paint,.013)}
function junction(x,z){ground(13,13,x,z,tileMat(M.road,13,13,4),.065);for(let i=-4;i<=4;i++){let b=box(g,.07,.012,9,x+i*1.1,.124,z,yellow);b.rotation.y=.72;let c=box(g,.07,.012,9,x+i*1.1,.125,z,yellow);c.rotation.y=-.72}}
function traffic(x,z,rot){let t=G('Traffic signal');cyl(t,.08,.105,3.5,0,1.75,0,metal);box(t,.38,1,.25,0,3.2,0,M.black);for(let i=0;i<3;i++){let m=new T.MeshStandardMaterial({color:[0x551b14,0x51421e,0x49b451][i],emissive:i===2?0x228d31:0,emissiveIntensity:1.6});let l=cyl(t,.105,.105,.065,0,3.53-i*.31,.16,m,16);l.rotation.x=Math.PI/2}put(t,x,z,rot)}
// Main village and adjacent connected blocks. Positions are artistic, not surveyed.
ground(180,151,0,-13,tileMat(grass,180,151,5),-.19);ground(180,75,0,132,tileMat(grass,180,75,5),-.19);
road(0,-16,10,145,'z');road(0,84,10,55,'z');road(0,133,10,43,'z');
road(-39,-38,65,8,'x');road(39,-38,65,8,'x');road(-39,44,65,8,'x');road(39,44,65,8,'x');
road(-71,3,8,90,'z');road(71,3,8,90,'z');road(-36,3,65,6,'x');road(36,3,65,6,'x');
for(let z of [-38,3,44]){junction(0,z);crossing(0,z-8,'z');crossing(0,z+8,'z');for(let s of [-1,1])traffic(s*6.2,z-6,s===1?Math.PI:0)}
// River and modern bridge deck.
let waterM=new T.MeshPhysicalMaterial({color:0x345752,metalness:.27,roughness:.22,clearcoat:1,clearcoatRoughness:.2});let water=new T.Mesh(new T.PlaneGeometry(180,29,100,24),waterM);water.rotation.x=-Math.PI/2;water.position.set(0,-1.25,82);water.receiveShadow=true;g.add(water);
let waterTime={value:0};waterM.onBeforeCompile=s=>{s.uniforms.waveTime=waterTime;s.vertexShader='uniform float waveTime;\n'+s.vertexShader;s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n transformed.z += .06*sin(position.x*1.5+waveTime*1.4)+.04*cos(position.y*3.1-waveTime);');};
for(let s of [-1,1]){for(let z=62;z<103;z+=7){put(A.railing(7),s*7.4,z,Math.PI/2,.12);box(g,.35,.55,7,s*7.4,-.23,z,M.concrete);solid(s*7.4,z,.45,7)}for(let z of [65,99])box(g,14.8,2.1,1.6,0,-1.12,z,M.concrete);for(let i=0;i<15;i++){let x=s*(12+i*4.5);put(A.tree(),x,61+rand()*2);put(A.tree(),x,103+rand()*3)}}
box(g,15,.55,42,0,-.36,82,M.concrete);
// Recognisable landmark exteriors, each with a separate entrance.
building(A.shanty(),-18,24,Math.PI/2,23,10);door('The Shanty pub','pub',-12.72,24,Math.PI/2);plaza(-9.8,24,5.1,24);
building(A.riverside(),19,-16,-Math.PI/2,36,11);door('SPAR Riverside','spar',13.28,-23.2,-Math.PI/2);door('Riverside village shop','shop',13.28,-5.2,-Math.PI/2);plaza(10.2,-16,6.1,36);
let cc=put(A.curvedCorner(),28,25,-Math.PI/2);solid(28,25,16,16);solid(32,36,13,18);door('Curved corner café','cafe',19.7,25,-Math.PI/2);plaza(13.4,25,12.5,20);
put(A.monument(),-9.2,10,Math.PI/2,.08);solid(-9.2,10,1.5,4);plaza(-12,10,9,10);
for(let z of [14,34]){planter(9.4,z);bollard(7.5,z);bollard(-7.5,z)}
// Independently modeled street furniture, including a glass shelter and public seating.
const benchMat=mat(0x76513b,.65),cabinetMat=mat(0x4a5947,.72),shelterGlass=new T.MeshPhysicalMaterial({color:0xb8d3d5,roughness:.16,metalness:.1,transparent:true,opacity:.27,depthWrite:false,side:T.DoubleSide});
function bench(x,z,rot=0){let a=G('Public bench');for(let i=0;i<5;i++){box(a,1.85,.055,.075,0,.49,-.18+i*.095,benchMat);box(a,1.85,.075,.05,0,.74+i*.087,.235,benchMat)}for(let u of [-.72,.72]){box(a,.085,.48,.12,u,.24,0,metal);box(a,.075,.62,.08,u,.78,.23,metal)}put(a,x,z,rot);solid(x,z,rot? .65:1.9,rot?1.9:.65)}
function shelter(x,z,rot){let a=G('Glass bus shelter');for(let u of [-1.7,1.7])for(let v of [-.62,.62])box(a,.095,2.52,.095,u,1.26,v,metal);box(a,3.55,.13,1.55,0,2.55,0,metal);box(a,3.3,1.95,.055,0,1.38,.62,shelterGlass);for(let u of [-1.7,1.7])box(a,.055,1.95,1.2,u,1.38,0,shelterGlass);box(a,2.65,.095,.43,0,.52,.33,benchMat);for(let u of [-.95,.95])box(a,.08,.51,.08,u,.255,.33,metal);cyl(a,.045,.055,2.8,2.35,1.4,0,metal);let stop=cyl(a,.22,.22,.055,2.35,2.65,0,yellow,24);stop.rotation.x=Math.PI/2;label(a,.42,.7,2.35,1.72,.06,'BUS','#e3c757','#1d3028');put(a,x,z,rot);solid(x,z,1.4,3.5)}
shelter(6.6,-53,-Math.PI/2);bench(-10.2,12,Math.PI/2);bench(10.2,34,Math.PI/2);
for(let z of [-48,-28,-8,15,34,56]){box(g,.62,.85,.58,-6.8,.425,z,cabinetMat);box(g,.65,.1,.61,-6.8,.9,z,M.black);solid(-6.8,z,.65,.61);for(let s of [-1,1]){box(g,.36,.025,.62,s*4.74,.092,z,M.black);for(let i=0;i<6;i++)box(g,.025,.028,.54,s*4.74-.14+i*.055,.105,z,metal)}}
for(let z of [-29,32]){let a=G('Village direction sign');cyl(a,.055,.07,2.65,0,1.325,0,metal);label(a,1.8,.4,0,2.35,0,'MULHUDDART','#f1f0df','#23362c');put(a,-6.7,z,Math.PI/2)}
// Side blocks: residential fronts, front gardens, boundary walls, back lanes and car parks.
for(let s of [-1,1]){for(let x of [19,31,43,55]){for(let z of [-53,57]){house(s*x,z,z<0?0:Math.PI);wall(s*x,z+(z<0?6:-6),6.4,.24)}if(x>32){house(s*x,-23,Math.PI);house(s*x,15,Math.PI);house(s*x,30,0)}}
for(let z of [-22,-10,14,27]){house(s*59,z,s===1?-Math.PI/2:Math.PI/2);wall(s*64,z,.24,7)}
for(let z of [-69,-57,114,128,142]){house(s*16,z,s===1?-Math.PI/2:Math.PI/2);wall(s*10,z,.25,6.7);put(A.tree(),s*25,z+2)}
for(let z of [-72,-54,-30,-12,12,30,53,113,139])lamp(s*6.3,z,s===1?Math.PI:0);
for(let x of [25,47,65])for(let z of [-38,44])lamp(s*x,z+5.4,Math.PI/2);
for(let i=0;i<12;i++){let x=s*(22+rand()*37),z=i%2?-66:62;put(A.tree(),x,z+rand()*5)}
hedge(s*39,-66,18,1.1);hedge(s*42,65,16,1.1);}
plaza(39,-16,18,26);for(let i=0;i<5;i++){ground(.08,4.7,33+i*3,-16,paint,.095);let car=put(A.car([0x4c606e,0xc0bdb3,0x782d32,0x354341][i%4]),34.5+i*3,-16);solid(car.position.x,car.position.z,1.95,4.2)}
plaza(-42,25,17,14);for(let i=0;i<4;i++){let car=put(A.car([0x9ca5aa,0x364b59,0x6a3332][i%3]),-48+i*4,24);solid(car.position.x,car.position.z,1.95,4.2)}
for(let z of [-65,-18,36,121]){let c=put(A.car(0x65727a),-4.1,z);solid(c.position.x,c.position.z,1.9,4.2)}
for(let x of [-62,-42,42,62])for(let z of [-43,49]){bollard(x,z);put(A.tree(),x,z+(z<0?-5:5))}
for(let i=0;i<22;i++){let z=-75+rand()*225;if(z>58&&z<105)continue;let x=(rand()>.5?1:-1)*(2.2+rand()*1.7),w=.35+rand()*.9,d=.5+rand()*2.2;let m=new T.MeshPhysicalMaterial({color:0x555f60,metalness:.35,roughness:.13,clearcoat:1,transparent:true,opacity:.48,depthWrite:false});let o=new T.Mesh(new T.CircleGeometry(1,20),m);o.rotation.x=-Math.PI/2;o.position.set(x,.004,z);o.scale.set(w,d,1);g.add(o);puddles.push(o)}
return {g,solids,doors,lamps,roads,puddles,waterTime,bounds:{minX:-76,maxX:76,minZ:-85,maxZ:155},spawn:new T.Vector3(0,0,49),buildings};
}
