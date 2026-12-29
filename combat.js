// Update 1, round 2: rockets and missiles, bombs, flares, aircraft carrier.
const LOAD={msl:4,bomb:4,flare:6},CX=450,airfield=onBase,DECK=20;
let ammo={...LOAD},ords=[],was={},carrier,hudT,hudTex,foeMsl=8,beep2=0,lastT=0,ring,onShip=false;
function hurt(f,d){if(!foes.includes(f))return;f.hp-=d*gain('damage');f.mk.set(Math.max(0,f.hp/f.full));if(f.hp<=0){drop(f.mk);marks.splice(marks.indexOf(f.mk),1);boom(f.position,f.type=='f'?14:35);say('kill');scene.remove(f);foes.splice(foes.indexOf(f),1);kills++;save.coins+=10;keep()}}
function buildCarrier(){carrier=new T.Group();carrier.position.set(CX,0,2000);scene.add(carrier);const grey=std({map:shipSteel,color:0x9aa2aa}),deck=std({map:dash,color:0x777777,roughness:.9}),paint=new T.MeshBasicMaterial({color:0xe8e4d0}),yel=new T.MeshBasicMaterial({color:0xffc21f});
 box(carrier,grey,28,DECK-2,280,0,(DECK-2)/2,0);box(carrier,deck,38,2,300,0,DECK-1,0);
 for(let z=-135;z<140;z+=22)box(carrier,paint,.5,.05,10,0,DECK+.03,z);for(const x of[-17,17])box(carrier,paint,.4,.05,296,x,DECK+.03,0);
 for(const z of[70,85,100])box(carrier,yel,34,.08,.25,0,DECK+.06,z);
 box(carrier,grey,7,14,34,22,DECK+5,10);box(carrier,grey,5,5,14,22,DECK+14,5);mesh(carrier,new T.CylinderGeometry(.3,.3,14,8),grey,22,DECK+23,5)}
function launch(kind){if(ammo[kind]<=0){radio='Out of '+(kind=='msl'?(save.era==2?'missiles':'rockets'):kind+'s')+'. Land to rearm';radioT=2;return}ammo[kind]--;
 const fwd=V(0,0,-1).applyQuaternion(rig.quaternion),at=rig.position.clone().add(V(kind=='msl'?(ammo.msl%2?2:-2):0,-2,-4).applyQuaternion(rig.quaternion));
 if(kind=='flare'){for(const s of[-1,1]){const o=new T.Sprite(new T.SpriteMaterial({map:glow,blending:T.AdditiveBlending,depthWrite:false,transparent:true}));o.position.copy(at);o.scale.setScalar(5);scene.add(o);ords.push({o,kind,life:4,v:V(s*25,-8,30).applyQuaternion(rig.quaternion).addScaledVector(fwd,vel*.5)})}burst('highpass',1800,.5,.5);buzz('left',.6,90);return}
 const o=new T.Group(),body=std({color:kind=='bomb'?0x3c4434:0xd8d8d8});tube(o,body,kind=='bomb'?.45:.18,kind=='bomb'?.45:.18,kind=='bomb'?1.8:2.4,0,0,0);box(o,body,1,.06,.4,0,0,1);box(o,body,.06,1,.4,0,0,1);o.position.copy(at);o.quaternion.copy(rig.quaternion);scene.add(o);
 let t=null;if(kind=='msl'&&save.era==2)t=foes.filter(f=>f.position.clone().sub(at).normalize().dot(fwd)>.9&&f.position.distanceTo(at)<1400).sort((a,b)=>a.position.distanceTo(at)-b.position.distanceTo(at))[0];
 ords.push({o,kind,t,life:kind=='bomb'?20:5,v:fwd.clone().multiplyScalar(kind=='bomb'?vel:vel+160)});
 if(kind=='msl'){burst('bandpass',900,1.1,.8);buzz('right',.8,160);if(t){radio='Missile locked';radioT=1.5}}else{thump(140,60,.2,.5,'square');buzz('both',.5,80)}}
function combat(dt){
 const s=ren.xr.getSession(),now={msl:!!keys.KeyM,bomb:!!keys.KeyB,flare:!!keys.KeyF};
 if(s)for(const src of s.inputSources){const b=n=>!!(src.gamepad&&src.gamepad.buttons[n]&&src.gamepad.buttons[n].pressed);if(src.handedness=='right'){now.msl=now.msl||b(4);now.bomb=now.bomb||b(5)}else now.flare=now.flare||b(4)}
 const live=mode=='fly'&&veh=='plane'&&end<=0;if(carrier)carrier.visible=veh=='plane'&&onShip&&mode=='fly';
 if(ring)ring.visible=false;if(!live){was=now;return}
 for(const k in now)if(now[k]&&!was[k]&&flying&&(air||k=='flare'))launch(k);was=now;
 if(!air&&vel<5&&(ammo.msl<LOAD.msl||ammo.bomb<LOAD.bomb||ammo.flare<LOAD.flare)){ammo={...LOAD};radio='Rearmed';radioT=2;sfx.clank()}
 // WW3 enemies fire homing missiles; flares pull them away
 if(save.era==2&&air&&run!==0&&run!=='free'&&shooter&&foes.includes(shooter)&&(foeMsl-=dt)<0&&shooter.position.distanceTo(rig.position)<900){foeMsl=9+Math.random()*5;
  const o=new T.Group();tube(o,roundFoe,.4,.4,3,0,0,0);o.position.copy(shooter.position);scene.add(o);ords.push({o,kind:'foe',life:9,v:rig.position.clone().sub(o.position).normalize().multiplyScalar(speed*.9+60)});radio='MISSILE! Flares!';radioT=2.5}
 for(const p of[...ords]){const o=p.o;p.life-=dt;let gone=p.life<0;
  if(p.kind=='bomb'){if(!inSpace)p.v.y-=25*dt}else if(p.kind=='flare'){p.v.y-=12*dt;p.v.multiplyScalar(1-.6*dt);o.material.opacity=Math.min(1,p.life/2)}
  else{let goal=null;if(p.kind=='msl'&&p.t&&foes.includes(p.t))goal=p.t.position;else if(p.kind=='foe'){const f=ords.find(q=>q.kind=='flare'&&q.o.position.distanceTo(o.position)<500);goal=f?f.o.position:rig.position;if(f&&o.position.distanceTo(f.o.position)<20){gone=true;boom(o.position,6)}
     if((beep2-=dt)<0){beep2=clamp(o.position.distanceTo(rig.position)/1500,.1,.5);sfx.beep(1400)}}
   if(goal){const sp=p.v.length(),want=goal.clone().sub(o.position).normalize(),dir=p.v.clone().normalize().lerp(want,clamp((p.kind=='foe'?1.1:2.5)*dt,0,1)).normalize();p.v.copy(dir).multiplyScalar(sp)}
   if((p.smoke=(p.smoke||0)-dt)<0){p.smoke=.04;puff(o.position,0xbbbbbb,2,.7,0)}}
  const from=o.position.clone();o.position.addScaledVector(p.v,dt);if(p.kind!='flare')o.lookAt(from.clone().sub(p.v));
  if(!gone&&(p.kind=='msl'||inSpace&&p.kind=='bomb')){const f=foes.find(f=>near(f.type=='s'?f.position.clone().add(V(0,14,0)):f.position,from,o.position)<(f.rad||(f.type=='s'?35:f.type=='b'?24:16)));if(f){gone=true;boom(o.position,10);hurt(f,4)}else if(o.position.y<1)gone=true}
  if(!gone&&p.kind=='bomb'&&(o.position.y<2||foes.some(f=>f.type=='s'&&o.position.y<30&&Math.abs(o.position.x-f.position.x)<20&&Math.abs(o.position.z-f.position.z)<65))){gone=true;boom(o.position.clone().setY(4),22);for(const f of[...foes])if(Math.hypot(f.position.x-o.position.x,f.position.z-o.position.z)<75&&f.position.y<80)hurt(f,6)}
  if(!gone&&p.kind=='foe'&&near(rig.position,from,o.position)<9){gone=true;boom(o.position,8);hp-=25;sfx.clang();shake=.6;buzz('both',1,300)}
  if(gone){scene.remove(o);ords.splice(ords.indexOf(p),1)}}
 // bomb aiming ring on the sea
 if(air&&!inSpace&&ammo.bomb>0){if(!ring){ring=mesh(scene,new T.RingGeometry(14,18,32),new T.MeshBasicMaterial({color:0xff3b30,side:T.DoubleSide,fog:false}));ring.rotation.x=-Math.PI/2}
  const v=V(0,0,-1).applyQuaternion(rig.quaternion).multiplyScalar(vel),h=rig.position.y-4,t=(v.y+Math.sqrt(Math.max(0,v.y*v.y+50*h)))/25;ring.position.set(rig.position.x+v.x*t,3,rig.position.z+v.z*t);ring.visible=true}
 const text=(save.era==2?'MSL ':'RKT ')+ammo.msl+'  BMB '+ammo.bomb+'  FLR '+ammo.flare;if(hudTex&&text!=hudT){hudT=text;const g=hudTex.image.getContext('2d');g.fillStyle='#10161c';g.fillRect(0,0,512,64);g.fillStyle='#ffd21f';g.font='bold 40px sans-serif';g.fillText(text,16,46);hudTex.needsUpdate=true}}
const start0=start;
start=function(kind){for(const p of ords)scene.remove(p.o);ords=[];ammo={...LOAD};foeMsl=8;hudT='';
 onShip=!!save.carrier&&kind!==0;onBase=onShip?p=>Math.abs(p.x-CX)<19&&p.z>1850&&p.z<2150:airfield;start0(kind);
 if(onShip){if(!carrier)buildCarrier();gy+=DECK-4;rig.position.set(CX,gy,2135)}
 hudTex=canvas(512,64,()=>{});mesh(pit,new T.PlaneGeometry(.2,.025),new T.MeshBasicMaterial({map:hudTex}),-.31,-.31,-.7)};
const list0=list;
list=function(){const rows=list0();if(veh=='plane'&&tab==0)rows.push(['Take off from: '+(save.carrier?'aircraft carrier':'airfield'),()=>{save.carrier=!save.carrier;run=null;saved=null;note=save.carrier?'Carrier ready':'Airfield ready'}]);return rows};
const boot1=boot;
boot=function(){boot1();ren.setAnimationLoop(()=>{const n=performance.now(),dt=Math.min((n-(lastT||n))/1000,.05);lastT=n;combat(dt);if(mode=='menu')hubTick();else{if(inHub)leave(false);tick()}})};
$('flat').onclick=boot;
