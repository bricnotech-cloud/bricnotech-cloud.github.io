// Tank HUD and Soldier mode.
let vhud,vhudT=0;
function drawHud(dt,rows,dots,on){if(!vhud){const t=canvas(768,192,()=>{});t.generateMipmaps=false;t.minFilter=T.LinearFilter;vhud=mesh(rig,new T.PlaneGeometry(.72,.18),new T.MeshBasicMaterial({map:t,transparent:true,depthTest:false,fog:false,toneMapped:false}),0,.36,-1);vhud.renderOrder=17}
 vhud.visible=on;if(!on||(vhudT-=dt)>0)return;vhudT=.1;const c=vhud.material.map.image.getContext('2d'),a=Math.max(0,hp/max);c.clearRect(0,0,768,192);c.fillStyle='rgba(10,20,26,.65)';c.fillRect(0,0,768,192);
 c.fillStyle='#333';c.fillRect(24,26,360,34);c.fillStyle=a>.5?'#4cd964':a>.25?'#ffcc00':'#ff3b30';c.fillRect(24,26,360*a,34);c.fillStyle='#fff';c.font='bold 30px sans-serif';c.fillText(Math.ceil(Math.max(0,hp))+' / '+max,36,54);
 rows.forEach((r,i)=>c.fillText(r,24,104+i*38));
 c.strokeStyle='#4cd964';c.lineWidth=3;c.beginPath();c.arc(660,96,86,0,7);c.stroke();c.fillStyle='#fff';c.fillRect(655,91,10,10);
 c.fillStyle='#ff3b30';for(const f of dots){const p=rig.worldToLocal(f.position.clone()),d=Math.hypot(p.x,p.z),k=Math.min(d,dots.range)/dots.range*80/(d||1);c.beginPath();c.arc(660+p.x*k,96+p.z*k,7,0,7);c.fill()}
 vhud.material.map.needsUpdate=true}
const combatH=combat;combat=function(dt){combatH(dt);if(gun&&(veh!='soldier'||mode!='fly')){gun.visible=false;field_.visible=false}
 if(veh=='tank'&&mode=='fly'){const d=foes.slice();d.range=700;drawHud(dt,['Enemies '+Math.max(0,need-kills)+'   Speed '+Math.round(Math.abs(vel)*3.6),cool>0?'Reloading...':'Cannon ready'],d,!(card2&&card2.visible))}else if(veh!='soldier'||mode!='fly'){if(vhud)vhud.visible=false}};
// Soldier mode.
const BASE=V(40000,5000,0);
let field_,men=[],cover=[],sWave=0,over=0,gun,gunT=0,palms=[null,null],slide=V(),turned=false,note_='',tracers=[],solids=[];
function buildField(){field_=new T.Group();field_.position.copy(BASE);scene.add(field_);
 const dirt=noise('#6b5a3c',['#4d4228','#857250','#3f4a28'],3);dirt.wrapS=dirt.wrapT=T.RepeatWrapping;dirt.repeat.set(30,30);
 mesh(field_,new T.PlaneGeometry(240,240),std({map:dirt,roughness:1,metalness:0})).rotation.x=-Math.PI/2;
 const sack=std({color:0x8a7a52,roughness:1,metalness:0}),wood=std({color:0x5a3d22,roughness:1,metalness:0});let n=11;const r=()=>(n=(n*75+74)%65537)/65537;
 for(let i=0;i<34;i++){const x=(r()-.5)*90,z=(r()-.5)*90;if(Math.hypot(x,z-20)<6)continue;const wall=i%3,w=wall?3:1.4,h=wall?1.1:1.8;solids.push(box(field_,wall?sack:wood,w,h,wall?.8:1.4,x,h/2,z));cover.push([x,z,w/2+.2])}}
function soldier(){const g=new T.Group(),coat=std({color:0x7a2f28,roughness:1,metalness:0}),skin=std({color:0xc08a5a,roughness:1,metalness:0}),dk=std({color:0x1c1c1c});
 for(const k of[-.13,.13])box(g,dk,.18,.8,.2,k,.4,0);box(g,coat,.55,.7,.3,0,1.15,0);mesh(g,new T.SphereGeometry(.17,12,10),skin,0,1.68,0);mesh(g,new T.SphereGeometry(.2,12,8,0,6.3,0,1.6),coat,0,1.72,0);box(g,dk,.08,.1,.8,.2,1.2,.4);
 const a=Math.random()*6.283;g.position.set(Math.sin(a)*38,0,Math.cos(a)*38-8);g.hp=2;g.gun=2+Math.random()*2;g.side=Math.random()<.5?-1:1;field_.add(g);men.push(g)}
function startSoldier(){clearAll();retry=null;veh='soldier';mode='fly';run=null;panel.visible=false;pit.clear();hideOwnTank();inSpace=false;if(!field_)buildField();field_.visible=true;
 men.forEach(m=>field_.remove(m));men=[];sWave=0;over=0;hp=max=100;kills=0;note_='';palms=[null,null];slide.set(0,0,0);rig.position.copy(BASE).add(V(0,1.6,20));rig.quaternion.identity();
 sky.material.color.set(0xffffff);scene.fog.color.set(0xb9c4c8);scene.fog.near=60;scene.fog.far=600;
 if(!gun){gun=new T.Group();const m=std({color:0x22252a,metalness:.8,roughness:.4}),w=std({color:0x5a3d22});box(gun,m,.05,.08,.5,0,0,-.2);box(gun,m,.025,.025,.3,0,.015,-.55);box(gun,w,.045,.09,.22,0,-.04,.12);box(gun,m,.04,.14,.06,0,-.1,-.15)}gun.visible=true}
function endSoldier(){field_.visible=false;gun.visible=false;if(vhud)vhud.visible=false;scene.fog.near=2000;scene.fog.far=9000;menu(note_)}
const floorY=V(0,0,0);
function shoot(from,dir){const ray=new T.Raycaster(from,dir,0,150);const wall=ray.intersectObjects(solids)[0];let best=null,far=wall?wall.distance:150;
 for(const m of men){const c=m.getWorldPosition(V()).add(V(0,1.2,0)),t=c.clone().sub(from).dot(dir);if(t>0&&t<far&&from.clone().addScaledVector(dir,t).distanceTo(c)<.65){best=m;far=t}}
 tracer(from,from.clone().addScaledVector(dir,far),0xffd060);sfx.gun();
 if(best){puff(best.getWorldPosition(V()).add(V(0,1.2,0)),0x8a1a10,.7,.4,0);if(--best.hp<=0){field_.remove(best);men.splice(men.indexOf(best),1);kills++;buzz('right',.7,80)}}}
function tracer(a,b,color){const l=new T.Line(new T.BufferGeometry().setFromPoints([a,b]),new T.LineBasicMaterial({color}));l.life=.07;scene.add(l);tracers.push(l)}
function soldierTick(){const dt=Math.min(clock.getDelta(),.05);gunT-=dt;rig.updateMatrixWorld();
 let mx=(keys.KeyD||0)-(keys.KeyA||0),mz=(keys.KeyS||0)-(keys.KeyW||0),turn=(keys.ArrowRight||0)-(keys.ArrowLeft||0),fire_=!!keys.Space,quit=!!keys.Escape,right=null;
 const s=ren.xr.getSession(),before=rig.position.clone();
 if(s)for(const src of s.inputSources){const p=src.gamepad,h=hands.find(h=>h.side==src.handedness);if(!p||!h)continue;const i=src.handedness=='left'?0:1,at=h.grip.position,b=n=>!!(p.buttons[n]&&p.buttons[n].pressed);
  h.fingers.forEach(f=>f.rotation.x=b(1)?-1.4:-.15);
  if(moveMode=='arms'){if(at.y<-.65){if(palms[i]){const d=palms[i].clone().sub(at);d.y=0;d.applyQuaternion(rig.quaternion).multiplyScalar(2);rig.position.add(d);slide.copy(d).divideScalar(Math.max(dt,.01))}palms[i]=at.clone()}else palms[i]=null}
  else if(!i){mx+=p.axes[2]||0;mz+=p.axes[3]||0}
  if(i){right=h;fire_=fire_||b(0);const x=p.axes[2]||0;if(Math.abs(x)>.7&&!turned)rig.rotateY(-Math.sign(x)*Math.PI/6);turned=Math.abs(x)>.7}
  else{h.since=b(3)?h.since||performance.now():0;quit=quit||b(12)||!!h.since&&performance.now()-h.since>1200}}
 if(!s)rig.rotateY(-turn*1.8*dt);
 if(Math.hypot(mx,mz)>.2){const d=V(mx,0,mz).applyQuaternion(cam.getWorldQuaternion(new T.Quaternion()));d.y=0;rig.position.addScaledVector(d.normalize(),4*dt)}
 else if(moveMode=='arms'&&!palms[0]&&!palms[1]){rig.position.addScaledVector(slide,dt);slide.multiplyScalar(Math.max(0,1-5*dt))}
 const loc=rig.position.clone().sub(BASE);if(Math.abs(loc.x)>60||Math.abs(loc.z)>60||cover.some(([x,z,r])=>Math.hypot(loc.x-x,loc.z-z)<r)){rig.position.copy(before);slide.set(0,0,0)}
 const host=right?right.grip:rig;if(gun.parent!==host)host.add(gun);gun.position.set(right?0:.22,right?0:-.25,right?0:-.45);
 if(quit)return endSoldier();
 if(over>0){if((over-=dt)<=0)return endSoldier()}
 else{if(!men.length){if(sWave==3){note_='Battle won +600';save.coins+=600;keep();over=4}else{sWave++;for(let i=0;i<1+sWave*2;i++)soldier()}}
  if(fire_&&gunT<=0){gunT=.16;rig.updateMatrixWorld(true);const from=gun.getWorldPosition(V()),q=gun.getWorldQuaternion(new T.Quaternion());shoot(s?from:cam.getWorldPosition(V()),V(0,0,-1).applyQuaternion(s?q:cam.getWorldQuaternion(q)));if(s)buzz('right',.4,30)}
  const me=rig.position.clone().sub(BASE);
  for(const m of men){const to=me.clone().sub(m.position);to.y=0;const d=to.length();to.normalize();m.rotation.y=Math.atan2(to.x,to.z);
   const old=m.position.clone();if(d>14)m.position.addScaledVector(to,2.2*dt);else m.position.x+=m.side*dt*to.z,m.position.z-=m.side*dt*to.x;
   if(cover.some(([x,z,r])=>Math.hypot(m.position.x-x,m.position.z-z)<r)){m.position.copy(old);m.position.x+=m.side*2*dt*to.z;m.position.z-=m.side*2*dt*to.x;if(Math.random()<dt)m.side*=-1}
   if((m.gun-=dt)<0&&d<35){m.gun=1.5+Math.random()*1.5;const from=m.getWorldPosition(V()).add(V(0,1.3,0)),aim=rig.position.clone().sub(from),len=aim.length(),blocked=new T.Raycaster(from,aim.normalize(),0,len).intersectObjects(solids).length;
    if(!blocked){tracer(from,rig.position.clone().add(V(R(.6),R(.6)-.2,0)),0xff5030);if(Math.random()<.55-d*.01){hp-=8;buzz('both',.8,120)}}}}
  if(hp<=0){note_='You were knocked out';over=3}else hp=Math.min(max,hp+dt*2)}
 tracers=tracers.filter(l=>{if((l.life-=dt)>0)return true;scene.remove(l);return false});
 sky.position.copy(rig.position);const dots=men.map(m=>({position:m.getWorldPosition(V())}));dots.range=45;
 drawHud(dt,[over>0?note_:'Wave '+sWave+' of 3','Enemies '+men.length+'   Down '+kills],dots,true);
 prevKeys=Object.assign({},keys);ren.render(scene,cam)}
const tickS=tick;tick=function(){if(veh=='soldier'&&mode=='fly')soldierTick();else tickS()};
const listM=list;list=function(){if(veh!='soldier')return listM();
 return[['Start battle (3 waves, +600)',startSoldier],['Move: '+(moveMode=='arms'?'arms (gorilla style)':'joystick'),()=>{moveMode=moveMode=='arms'?'stick':'arms';try{localStorage.endlessMove=moveMode}catch(e){}}],['Change vehicle',()=>{veh=null}]]};
const pinsM=pins;pins=function(){return veh=='soldier'?[]:pinsM()};
