import * as THREE from 'three';
const W=innerWidth,H=innerHeight;
const R=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});R.setSize(W,H);
R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFShadowMap;document.body.appendChild(R.domElement);
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(45,W/H,.1,400);
const hemi=new THREE.HemisphereLight(0xffffff,0x8a7f9e,1.7);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xfff0d8,1.8);sun.position.set(14,24,10);sun.castShadow=true;
sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0006;sun.shadow.normalBias=.08;Object.assign(sun.shadow.camera,{left:-40,right:40,top:40,bottom:-40});scene.add(sun);
await document.fonts.load('40px Anton');
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;const pick=a=>a[Math.floor(rnd()*a.length)];
const grad=new THREE.DataTexture(new Uint8Array([120,190,255]),3,1,THREE.RedFormat);grad.needsUpdate=true;
const mats={};const M=c=>mats[c]??=new THREE.MeshToonMaterial({color:c,gradientMap:grad});
const INK=new THREE.MeshBasicMaterial({color:0x14101c,side:THREE.BackSide});
function mesh(geo,color,parent,x=0,y=0,z=0,ink=0){const m=new THREE.Mesh(geo,M(color));m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;parent.add(m);
 if(ink){geo.computeBoundingBox();const s=geo.boundingBox.getSize(new THREE.Vector3());const o=new THREE.Mesh(geo,INK);o.scale.set(1+ink/s.x,1+ink/s.y,1+ink/s.z);const c=geo.boundingBox.getCenter(new THREE.Vector3());o.position.set(c.x*(1-o.scale.x),c.y*(1-o.scale.y),c.z*(1-o.scale.z));m.add(o);}return m;}
const box=(w,h,d,c,p,x,y,z,ink=.06)=>mesh(new THREE.BoxGeometry(w,h,d),c,p,x,y,z,ink);
const ball=(r,c,p,x,y,z,ink=.06)=>mesh(new THREE.SphereGeometry(r,24,18),c,p,x,y,z,ink);
const cyl=(a,b,h,c,p,x,y,z,ink=.05)=>mesh(new THREE.CylinderGeometry(a,b,h,20),c,p,x,y,z,ink);
const cap=(r,l,c,p,x,y,z,ink=.05)=>mesh(new THREE.CapsuleGeometry(r,l,6,14),c,p,x,y,z,ink);
const grp=(p,x=0,y=0,z=0)=>{const g=new THREE.Group();g.position.set(x,y,z);p.add(g);return g;};
function sign(text,w,h,bg,fg,p,x,y,z){const c=document.createElement('canvas');c.width=512;c.height=Math.round(512*h/w);const g=c.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,c.width,c.height);g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';
 let fs=c.height*.7;do{g.font=`${fs}px Anton`;fs-=2}while(g.measureText(text).width>470);g.fillText(text,256,c.height/2);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t}));m.position.set(x,y,z);p.add(m);return m;}

/* ---------- people ---------- */
function person(p,{skin=0xe8a77c,hair=0x2a1d24,shirt=0x6f7890,pants=0x3b5a86,style='spiky',coat=false}={}){
 const g=grp(p),body=grp(g);const o={g,body};
 for(const s of[-1,1]){const leg=grp(body,s*.19,.78,0);cap(.14,.46,pants,leg,0,-.33,0);box(.3,.16,.46,0xf2f2f2,leg,0,-.7,.08);o[s<0?'legL':'legR']=leg;
  const arm=grp(body,s*.47,1.5,0);arm.rotation.z=s*.12;cap(.12,.46,shirt,arm,0,-.3,0);ball(.13,skin,arm,0,-.66,0,.04);o[s<0?'armL':'armR']=arm;}
 cap(.38,.36,shirt,body,0,1.18,0);if(coat)cyl(.38,.56,.55,shirt,body,0,.92,0);
 const head=o.head=grp(body,0,2.18,0);ball(.6,skin,head,0,0,0,.08);
 for(const s of[-1,1]){ball(.11,skin,head,s*.6,-.02,0,.04);
  const e=grp(head,s*.22,.03,.54);const w=ball(.15,0xffffff,e,0,0,0,.04);w.scale.set(1,1,.45);ball(.062,0x14101c,e,0,-.01,.072,0);
  const lid=mesh(new THREE.SphereGeometry(.162,20,10,0,Math.PI*2,0,Math.PI*.5),skin,e,0,0,0,0);lid.scale.set(1,1,.56);o[s<0?'lidL':'lidR']=lid;
  const br=box(.25,.055,.05,hair,head,s*.23,.27,.56,0);br.rotation.z=-s*.05;o[s<0?'browL':'browR']=br;
  const bl=ball(.08,0xe98a86,head,s*.37,-.17,.46,0);bl.scale.set(1,.6,.3);}
 ball(.07,skin,head,0,-.09,.6,.02);o.mouth=ball(.09,0x6a2438,head,0,-.28,.53,0);
 const top=ball(.63,hair,head,0,.09,-.09,.07);top.scale.set(1.02,.96,.96);
 const cut=(x,y,z,r,h,rx,rz)=>{const c=mesh(new THREE.ConeGeometry(r,h,8),hair,head,x,y,z,.05);c.rotation.set(rx,0,rz);};
 if(style==='spiky')for(let i=0;i<9;i++){const a=(i/8-.5)*2.3;cut(Math.sin(a)*.45,.52+Math.cos(a)*.14,.18-(i%2)*.3,.17,.46,.35-(i%2)*.7,-a*.8);}
 if(style==='pony'){ball(.26,hair,head,0,.2,-.72);cap(.17,.5,hair,head,0,-.2,-.78);}
 if(style==='bun')ball(.27,hair,head,0,.72,-.1);
 if(style==='cap'){cyl(.5,.6,.3,shirt,head,0,.55,0);box(.6,.07,.4,shirt,head,0,.43,.55);}
 g.traverse(m=>{if(m.isMesh)m.receiveShadow=false});
 o.mug=grp(o.armR,0,-.72,.14);cyl(.13,.11,.24,0xfff3dc,o.mug,0,0,0);o.mug.visible=false;return o;}
function pose(o,kind,t,ph=0){const s=Math.sin(t*7+ph);o.body.position.y=0;o.body.rotation.set(0,0,0);o.head.rotation.set(0,0,0);
 o.legL.rotation.x=o.legR.rotation.x=0;o.armL.rotation.set(0,0,-.12);o.armR.rotation.set(0,0,.12);o.mouth.scale.set(1.3,.3,.4);
 const lid=(v)=>{o.lidL.rotation.x=o.lidR.rotation.x=.3+(.11-v)*11};lid(.11);o.browL.position.y=o.browR.position.y=.27;
 if(kind==='walk'){o.legL.rotation.x=s*.6;o.legR.rotation.x=-s*.6;o.armL.rotation.x=-s*.5;o.armR.rotation.x=s*.5;o.body.position.y=Math.abs(s)*.07;}
 if(kind==='run'){const r=Math.sin(t*13);o.legL.rotation.x=r;o.legR.rotation.x=-r;o.armL.rotation.x=-r*1.2;o.armR.rotation.x=r*1.2;o.body.rotation.x=.2;lid(.2);o.mouth.scale.set(1.2,1.2,.4);}
 if(kind==='idle'){o.body.position.y=Math.sin(t*2+ph)*.015;const b=(t+ph)%3<.13;if(b)lid(.02);}
 if(kind==='frozenWalk'){o.legL.rotation.x=.55;o.legR.rotation.x=-.55;o.armL.rotation.x=-.6;o.armR.rotation.x=.6;lid(.2);}
 if(kind==='shout'){o.armL.rotation.set(-1.2,0,-1);o.armR.rotation.set(-2.1,0,.4);o.mouth.scale.set(1.6,2,.5);lid(.2);o.browL.position.y=o.browR.position.y=.22;o.browL.rotation.z=-.35;o.browR.rotation.z=.35;}
 if(kind==='pour'){o.armR.rotation.x=-1.5;o.armL.rotation.x=-.8;}
 if(kind==='nod'){o.head.rotation.x=Math.sin(t*4)*.16;}
 if(kind==='talk'){o.mouth.scale.set(1.1,.5+Math.abs(Math.sin(t*14))*1.1,.4);o.armR.rotation.x=-.6+Math.sin(t*3)*.3;}
 if(kind==='panic'){o.armL.rotation.set(0,0,-2.3+s*.3);o.armR.rotation.set(0,0,2.3+s*.3);o.mouth.scale.set(1.3,1.8,.5);lid(.22);}
 if(kind==='point'){o.armR.rotation.set(-.9,0,.3);}
 if(kind==='shame'){o.head.rotation.x=.4;lid(.05);o.browL.rotation.z=.3;o.browR.rotation.z=-.3;}
}
const SHIRTS=[0x8e5bb5,0x2f9e8f,0xd9694c,0x4c7fd1,0xc94f7c,0xe0a33a,0x5d9b50],SKIN=[0xf0b992,0xd99568,0xa9694a,0xf6cda8],HAIR=[0x2a1d24,0x6b3b23,0xb0492e,0xd8b46a,0x555a66];
const extra=p=>person(p,{skin:pick(SKIN),hair:pick(HAIR),shirt:pick(SHIRTS),pants:pick([0x333a55,0x4a4a52,0x6a5848]),style:pick(['spiky','pony','bun','cap','none'])});

/* ---------- sets ---------- */
const sets={};const set=n=>sets[n]=grp(scene);
function building(p,x,z,w,h,d,c,face){const g=grp(p,x,0,z);box(w,h,d,c,g,0,h/2,0,.12);box(w+.4,.5,d+.4,0xf4eee6,g,0,h,0,.1);
 for(let y=4.2;y<h-1;y+=2.4)for(let k=-d/2+1.3;k<d/2-.8;k+=2.1)box(.12,1.4,1.2,rnd()<.2?0xffe39a:0x8fc4e8,g,face*(w/2+.03),y,k,0);
 box(.2,.5,d*.8,pick(SHIRTS),g,face*(w/2+.5),3,0);for(let k=-d/2+1.6;k<d/2-1;k+=2.8)box(.1,2.2,2,0x5c7ba0,g,face*(w/2+.03),1.2,k,0);}
function car(p,x,z,c){const g=grp(p,x,0,z);box(1.9,.7,3.8,c,g,0,.8,0);box(1.7,.65,2,c,g,0,1.45,-.2);box(1.74,.42,1.7,0xbfe3f5,g,0,1.5,-.2,0);
 for(const a of[-1,1])for(const b of[-1,1]){const w=cyl(.45,.45,.35,0x23202a,g,a*.92,.45,b*1.25);w.rotation.z=Math.PI/2;}return g;}
const street=set('street');
box(60,.2,220,0xe4dccf,street,0,-.1,-60,0);box(9.5,.04,220,0x646272,street,9.3,.02,-60,0);box(1.5,.04,220,0x7fd1a2,street,3.8,.05,-60,0);
for(let z=40;z>-150;z-=4){box(.2,.02,2,0xffd23f,street,9.3,.06,z,0);for(let y=0;y<1;y++)box(9,.012,.03,0xcfc6b8,street,-4.5,.012,z,0);}
const PAST=[0xf2a7a0,0xf6d27a,0x9fd0c2,0xa9b8ee,0xe7b3d6,0xf0b98a];
for(let z=30;z>-140;z-=9.6){building(street,-9,z,6,7+rnd()*12,8.6,pick(PAST),1);building(street,20,z-3,6,8+rnd()*14,8.6,pick(PAST),-1);}
for(let z=26;z>-90;z-=12){const t=grp(street,-3.6,0,z);cyl(.18,.24,2,0x8a5a3c,t,0,1,0);ball(1,0x6cc070,t,0,2.6,0);ball(.7,0x80d080,t,.5,3.2,.2);}
const bus=grp(street,7.2,0,-4);box(2.6,2.5,8,0xe4544a,bus,0,1.8,0,.1);for(let k=-3;k<=3;k+=1.5)box(.08,1,1.15,0xbfe3f5,bus,-1.32,2.25,k,0);
for(const b of[-2.6,2.6])for(const a of[-1,1]){const w=cyl(.55,.55,.4,0x23202a,bus,a*1.25,.55,b);w.rotation.z=Math.PI/2;}
const cars=[];for(let i=0;i<14;i++)cars.push(car(street,i%2?11.4:7.4,i%2?28-i*6:-16-i*5,pick(SHIRTS)));
// bus stop sign
cyl(.07,.07,3,0x44415a,street,2,1.5,-6.4);sign('BUS STOP',1.6,.55,'#1d4ed8','#fff',street,2,3.1,-6.3).rotation.y=.5;
// clock tower
function face(p,r,x,y,z){const g=grp(p,x,y,z);const d=cyl(r,r,.3,0xfff8e8,g,0,0,0,.2);d.rotation.x=Math.PI/2;
 for(let i=0;i<12;i++){const a=i*Math.PI/6;box(r*.05,r*.16,.05,0x222033,g,Math.sin(a)*r*.8,Math.cos(a)*r*.8,.18,0).rotation.z=-a;}
 const hand=(len,w)=>{const h=grp(g,0,0,.22);box(w,len,.06,0x222033,h,0,len/2,0,0);return h;};g.h=hand(r*.5,r*.09);g.m=hand(r*.72,r*.06);return g;}
const setTime=(f,h,m)=>{f.m.rotation.z=-m/60*Math.PI*2;f.h.rotation.z=-(h%12+m/60)/12*Math.PI*2;};
box(8,26,8,0xc98d6b,street,4,13,-66,.2);box(9,1,9,0xf4eee6,street,4,21,-66,.2);mesh(new THREE.ConeGeometry(7,8,4),0x5663a8,street,4,30,-66,.2).rotation.y=Math.PI/4;
const bigFace=face(street,3,4,23.8,-61.7);
// queue dots on ground
const dots=grp(street);for(let i=0;i<34;i++)box(.45,.03,.9,0xffd23f,dots,2,.08,-7-i*1.7,0);
// pigeon
const pigeon=grp(street,.9,3.1,-1);{const b=ball(.3,0xaab0c4,pigeon,0,0,0);b.scale.set(1,.9,1.4);ball(.18,0xc3c8da,pigeon,0,.26,.34);const k=mesh(new THREE.ConeGeometry(.07,.2,8),0xf0a030,pigeon,0,.24,.58,.02);k.rotation.x=Math.PI/2;for(const s of[-1,1])ball(.04,0x14101c,pigeon,s*.09,.31,.49,0);}
const wings=[-1,1].map(s=>{const w=grp(pigeon,s*.25,.05,0);box(.75,.07,.4,0x8c92aa,w,s*.36,0,0);return w;});
const brolly=grp(street);cyl(.04,.04,1.3,0x3a2c28,brolly,0,0,0);mesh(new THREE.ConeGeometry(.2,.85,12),0x2b6cb0,brolly,0,-.15,0,.05).rotation.x=Math.PI;
const hero=person(scene,{skin:0xe3a173,shirt:0x7c869e,pants:0x2f4a78});
const nia=person(scene,{skin:0xb9764f,hair:0xb0392a,shirt:0xffcc22,style:'pony',coat:true});
const queue=[...Array(9)].map((_,i)=>extra(street));
const mob=[...Array(150)].map(()=>extra(street));
// cafe
const cafe=set('cafe');box(30,.2,20,0xc9986e,cafe,0,-.1,0,0);box(30,12,.3,0xf3dcc0,cafe,0,6,-5,0);
box(6,1.2,1.3,0x8a5a3c,cafe,1.6,.6,-.4);box(6.3,.16,1.6,0xf4eee6,cafe,1.6,1.28,-.4);sign('CHAI  TEA  COFFEE',6,1.1,'#2f5d50','#fff6dc',cafe,0,4.7,-4.8);
for(let i=0;i<8;i++)cyl(.22,.2,.45,pick(SHIRTS),cafe,-4+i*1.15,3,-4.6);box(10,.15,.6,0x8a5a3c,cafe,0,2.7,-4.6);
const barista=person(cafe,{skin:0xf0b992,shirt:0x2f9e8f,style:'cap'});barista.g.position.set(2.5,.45,-1.7);
const pot=grp(cafe,1.75,2.55,-.7);ball(.33,0x9aa4b8,pot,0,0,0);cyl(.07,.11,.55,0x9aa4b8,pot,-.38,.06,0).rotation.z=1.1;pot.rotation.z=.35;
const ribbon=mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[1.18,2.55,-.7],[.8,2.45,-.3],[.75,2.0,0],[1.0,1.7,.2],[.85,1.5,.25]].map(v=>new THREE.Vector3(...v))),48,.07,10),0x9a5a2c,cafe,0,0,0,0);
const cup=grp(cafe,.85,1.5,.25);cyl(.18,.14,.3,0xffffff,cup,0,0,0);const coins=grp(cafe,2.9,1.4,.1);for(let i=0;i<3;i++)cyl(.14,.14,.05,0xffd23f,coins,i*.22,i*.02,0,.02);
// office
const office=set('office');box(30,.2,24,0x9fb0c8,office,0,-.1,0,0);box(30,12,.3,0xe8eef6,office,0,6,-7,0);
for(let x=-9;x<=9;x+=4.5)box(3.4,3.4,.1,0x9fd3f2,office,x,4.2,-6.8);
box(3.2,.2,6,0xb9844f,office,0,1.15,-1.4);for(const s of[-1,1])box(2.6,1.1,.2,0x6b4a32,office,0,.55,-1.4+s*2.6);
const boss=person(office,{skin:0xf6cda8,hair:0x555a66,shirt:0xb03a3a,style:'none'});boss.g.position.set(0,0,-5.2);boss.g.scale.setScalar(1.15);
const staff=[];for(const s of[-1,1])for(let i=0;i<3;i++){if(s===1&&i===2)continue;const c=extra(office);c.g.position.set(s*2.3,0,-3.4+i*1.7);c.g.rotation.y=-s*Math.PI/2;staff.push(c);box(.7,.04,.9,0xffffff,office,s*1,1.28,-3.4+i*1.7,0);}
const chart=sign('Q4 SHOUTING TARGETS',4,1,'#fff','#b03a3a',office,0,5.9,-6.7);
// clock room
const room=set('room');box(30,.2,20,0x6e5243,room,0,-.1,0,0);box(30,16,.3,0x4a3a52,room,0,8,-4,0);
const gears=[[-4,4,1.9],[-1.6,6.3,1.1],[4.2,3.2,1.6],[5.6,6,1.2],[2.3,7.6,.9]].map(([x,y,r])=>{const g=grp(room,x,y,-3.5);const d=cyl(r,r,.4,0xc9a24a,g,0,0,0,.12);d.rotation.x=Math.PI/2;for(let i=0;i<10;i++){const a=i*Math.PI/5;box(r*.28,r*.3,.4,0xc9a24a,g,Math.sin(a)*r,Math.cos(a)*r,0,.08).rotation.z=-a;}ball(r*.22,0x6b4a32,g,0,0,.25);g.r=r;return g;});
const key=grp(room,.85,1.9,0);const ring=mesh(new THREE.TorusGeometry(.55,.14,12,24),0xffd23f,key,0,0,0,.06);box(.16,.16,1.6,0xffd23f,key,0,0,-.9);
const stairs=grp(room,0,0,0);for(let i=0;i<14;i++)box(1.6,.3,.9,0xa07a55,stairs,-6+i*.85,.15+i*.4,-1.2);

/* ---------- shots ---------- */
const V=(a,b,k)=>new THREE.Vector3(...a).lerp(new THREE.Vector3(...b),k);
const view=(p0,t0,p1,t1,k,fov=45)=>{cam.fov=fov;cam.updateProjectionMatrix();cam.position.copy(V(p0,p1,k));cam.lookAt(V(t0,t1,k));};
const at=(o,x,z,ry=0,y=0)=>{o.g.visible=true;o.g.position.set(x,y,z);o.g.rotation.set(0,ry,0);};
const SKY={day:0x9ed8f5,warm:0xffd9b0,dim:0xc4bde0};
function reset(t){for(const n in sets)sets[n].visible=false;hero.g.visible=nia.g.visible=false;hero.mug.visible=false;
 [...queue,...mob].forEach(q=>q.g.visible=false);dots.visible=false;brolly.visible=false;bus.position.z=-4;pigeon.position.set(.9,3.1,-1);pigeon.rotation.set(0,0,0);wings[0].rotation.z=-.7;wings[1].rotation.z=.7;
 key.visible=true;cup.visible=true;coins.visible=false;ribbon.visible=true;setTime(bigFace,8,59);cars.forEach((c,i)=>c.position.z=i%2?28-i*6:-16-i*5);boss.head.rotation.set(0,0,0);}
const use=(n,sky='day')=>{sets[n].visible=true;scene.background=new THREE.Color(SKY[sky]);scene.fog=n==='street'?new THREE.Fog(SKY[sky],60,170):null;(n==='street'?scene:sets[n]).add(hero.g);};
const lineUp=(t,n=9)=>queue.slice(0,n).forEach((q,i)=>{at(q,2,-4.6+i*1.25,0);pose(q,i%3===1?'frozenWalk':'idle',0,i);});
const frozenCity=()=>{for(let i=0;i<26;i++){const q=mob[i];at(q,i%3?-2.4+(i*1.7)%4:6+(i*2.3)%7,8-i*2.6,(i*1.9)%6);pose(q,['frozenWalk','shout','idle','panic'][i%4],0,i);}};
const SHOTS={
 wake(t,k){use('street','warm');frozenCity();at(hero,1,6-t*.9,Math.PI);pose(hero,'walk',t);view([-6,13,22],[4,6,-30],[0,4,13],[2,2,-6],k);return '8:59';},
 walk(t,k){use('street');frozenCity();const z=2-t*1.3;at(hero,.6,z,Math.PI);pose(hero,'walk',t);hero.mug.visible=false;view([2.2,2.4,z-5],[.6,1.9,z],[-1.5,2.2,z-4.2],[.6,1.9,z],k);},
 busstop(t,k){use('street');lineUp(t);const z=Math.min(7.9,11.5-t*1.1);at(hero,2,z,Math.PI);pose(hero,z>7.9?'walk':'idle',t);view([-5,4,11],[3,1.5,-1],[-3.5,3,13],[2.4,1.6,4],k);},
 wait(t,k){use('street','warm');lineUp(t);at(hero,2,7.9,Math.PI);pose(hero,'idle',t);hero.head.rotation.y=Math.sin(t*1.3)*.5;view([-.6,2.6,4.6],[2,2.1,7.9],[0,2.4,5.6],[2,2.1,7.9],k);return t<2?'8:59':'8:59 STILL';},
 pigeon(t,k){use('street');at(hero,.2,-.6,.5);pose(hero,t<2.5?'idle':'point',t);brolly.visible=true;const hung=t>2.5;brolly.position.set(hung?.9:.75,hung?2.25:1.2,hung?-.55:-.2);view([2.6,3,4.6],[.6,2.4,-.8],[1.4,3.1,3.2],[.6,2.6,-.8],k);},
 cafe(t,k){use('cafe','warm');pose(barista,'pour',0);at(hero,-1.3+Math.min(t,2)*.7-1,.9,1.2);pose(hero,t<2?'walk':'idle',t);view([-1,3.2,8],[1,2,-1],[1.2,2.5,4.6],[1.3,2.1,-.6],k);},
 pay(t,k){use('cafe','warm');pose(barista,'pour',0);at(hero,-.1,.7,1.0);pose(hero,t<3?'point':'nod',t);coins.visible=t>2.2;ribbon.visible=t<1.6;cup.position.set(.85,1.5+(t<1.6?0:Math.min(1,t-1.6)*.35),.25);view([.6,2.7,5.4],[1,2,-.5],[2.2,2.6,4.6],[1.4,1.9,-.5],k);},
 office(t,k){use('office');pose(boss,'shout',0);staff.forEach((s,i)=>pose(s,['idle','panic','shame'][i%3],0,i));at(hero,2.3,0,-Math.PI/2);pose(hero,'idle',t);view([0,6,10],[0,1.5,-3],[0,3.2,3.4],[0,2.5,-5],k);},
 nod(t,k){use('office');pose(boss,'shout',0);staff.forEach((s,i)=>pose(s,['idle','panic','shame'][i%3],0,i));at(hero,2.3,0,-Math.PI/2);pose(hero,'nod',t);hero.mug.visible=true;hero.armR.rotation.x=-1.2;view([-1.4,2.8,2.6],[2.3,2,0],[-.4,2.5,1.8],[2.3,2,0],k);return t<2?'10:00?':'12:00?';},
 nia(t,k){use('street','warm');frozenCity();mob.forEach(q=>{if(Math.abs(q.g.position.x-1)<2.6)q.g.visible=false});at(hero,1,0,0);pose(hero,'idle',t);pigeon.position.y=-9;at(nia,1,Math.max(2.4,26-t*5.5),Math.PI);pose(nia,26-t*5.5>2.4?'run':'panic',t);view([-1.5,3,-5],[1,2,6],[-2.6,2.8,-3],[1,1.9,2],k);},
 talk(t,k){use('street','warm');const you=t<1.8;at(hero,0,0,Math.PI/2*.75);at(nia,2.2,0,-Math.PI/2*.75);pose(hero,you?'idle':'talk',t);pose(nia,you?'panic':'idle',t);view([1.1,2.4,5.4],[1.1,1.9,0],[1.1,2.2,4.2],[1.1,2,0],k);},
 explain(t,k){use('street','dim');at(nia,1.4,-2,-.3);pose(nia,'talk',t);at(hero,-.3,-2,.5);pose(hero,'nod',t);if(k<.45){view([1,2.6,3],[1,2.1,-2],[.8,2.6,2],[1,2.2,-2],k/.45);}else view([4,4,0],[4,22,-62],[4,16,-30],[4,23.8,-62],(k-.45)/.55,40);},
 tower(t,k){use('room','dim');at(nia,-.6,.3,.9);pose(nia,'panic',t*.25);view([0,3.4,11],[.3,2.4,0],[.2,2.8,7.5],[.3,2.2,0],k);return '9 YEARS';},
 line(t,k){use('street','dim');lineUp(t);dots.visible=true;at(nia,0,-9,.5);pose(nia,'point',t);view([0,3.5,-13],[1,1.5,-6],[-5,16,18],[2,0,-20],k);},
 realize(t,k){use('street','dim');lineUp(t);dots.visible=true;at(hero,2,7.9,0);pose(hero,'idle',t);at(nia,-.5,6.5,.9);pose(nia,'shame',t);view([2,3,14],[1,2,7],[2,2.6,12],[1.4,2,7.5],k);},
 climb(t,k){use('room','dim');key.visible=false;const u=(t*1.15)%13;at(hero,-6+u*.85,-1.2,Math.PI/2,.3+Math.floor(u)*.4);pose(hero,'walk',t*.7);view([-3,3,10],[-2,2.6,-1],[2,5,10],[2,4,-1],k);return `STEP ${Math.min(400,Math.floor(k*400)+1)}`;},
 wind(t,k){use('room','warm');at(hero,.1,.5,Math.PI/2*1.05);pose(hero,t<2.6?'talk':'idle',t);hero.armR.rotation.x=hero.armL.rotation.x=-1.4;const a=Math.max(0,t-2.6)*3;key.rotation.z=a;gears.forEach((g,i)=>g.rotation.z=(i%2?-1:1)*a/g.r);view([.8,3,8],[.8,2.3,0],[2.2,2.6,4.6],[.6,2,0],k);},
 unfreeze(t,k){use('street');setTime(bigFace,9,0);bus.position.z=-4-t*t*2.2;cars.forEach((c,i)=>c.position.z+=(i%2?1:-1)*t*5);
  for(let i=0;i<26;i++){const q=mob[i];at(q,i%3?-2.4+(i*1.7)%4:-.5+(i%2)*2,8-i*2.6+((i%2)?1:-1)*t*1.6,i%2?0:Math.PI);pose(q,'walk',t,i);}
  pigeon.position.set(.9-t*.3,3.1+t*.9,-1-t);wings.forEach((w,i)=>w.rotation.z=(i?1:-1)*Math.sin(t*16)*.8);brolly.visible=true;brolly.position.set(pigeon.position.x,pigeon.position.y-.8,pigeon.position.z);
  view([-5,5,12],[4,2,-8],[-3,8,16],[3,3,-14],k);return '9:00';},
 crowd(t,k){use('street','warm');setTime(bigFace,9,0);mob.forEach((q,i)=>{const col=i%3-1,row=Math.floor(i/3);const zz=-58+row*1.35,rush=Math.max(0,3-t+row*.03)*4;at(q,4+col*1.25+Math.sin(i*7)*.2,zz+rush,Math.PI);pose(q,rush>0?'walk':'idle',t,i);});
  at(hero,4,-60.5,0,.0);pose(hero,'idle',t);view([4,3,-52],[4,8,-62],[-2.5,17,-4],[4,3,-42],k);},
 end(t,k){use('street','warm');setTime(bigFace,9,0);for(let i=0;i<60;i++){const q=mob[i];at(q,4+(i%3-1)*1.3,-58.6+Math.floor(i/3)*1.35,Math.PI);pose(q,'idle',t,i);}at(hero,4,-60.4,0);pose(hero,'shame',t);view([11,3.6,-55],[4,1.8,-58],[8.2,2.7,-59.2],[4,2,-60],k);return '9:01';},
};
const capEl=document.getElementById('cap'),badge=document.getElementById('badge');
window.renderFrame=(id,t,dur,words)=>{seed=7;reset(t);const b=SHOTS[id](t,Math.min(1,t/dur));badge.style.display=b?'block':'none';badge.textContent=b||'';
 const w=words.find(w=>t>=w[1]&&t<w[2]);capEl.textContent=w?w[0]:'';capEl.style.color=w&&/stop|froz|shout|rude|ashamed|late/i.test(w[0])?'#ff6b6b':w&&/arjun|nia|queue|line|turn/i.test(w[0])?'#ffd83d':'#fff';
 capEl.style.transform=w?`scale(${1+Math.max(0,.18-(t-w[1])*1.4)})`:'';R.render(scene,cam);};
window.ready=true;
