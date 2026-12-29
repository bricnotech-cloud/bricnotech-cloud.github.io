const T=THREE,$=id=>document.getElementById(id),V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),R=n=>(Math.random()-.5)*n,clamp=T.MathUtils.clamp;
function canvas(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'));const t=new T.CanvasTexture(c);t.anisotropy=8;return t}
function noise(base,blots,rep=1,rivets=false,streak=false){const t=canvas(256,256,g=>{g.fillStyle=base;g.fillRect(0,0,256,256);
 if(streak)for(let i=0;i<40;i++){const x=Math.random()*256;g.fillStyle='#00000018';g.fillRect(x,0,1+Math.random()*2,256);g.fillStyle='#ffffff10';g.fillRect(x+2,0,1,256)}
 for(let i=0;i<70;i++){g.fillStyle=blots[i%blots.length];g.beginPath();g.ellipse(Math.random()*256,Math.random()*256,4+Math.random()*30,3+Math.random()*14,Math.random()*3,0,7);g.fill()}
 for(let i=0;i<5000;i++){g.fillStyle=i%2?'#ffffff14':'#00000022';g.fillRect(Math.random()*256,Math.random()*256,2,2)}
 if(streak)for(let i=0;i<10;i++){g.fillStyle='#3a2a1522';g.beginPath();g.ellipse(Math.random()*256,Math.random()*256,2+Math.random()*3,20+Math.random()*60,Math.random()*3,0,7);g.fill()}
 if(rivets){g.strokeStyle='#0006';for(let p=0;p<256;p+=64){g.strokeRect(p,0,64,256);for(let y=4;y<256;y+=16){g.fillStyle='#ddd8';g.fillRect(p+4,y,2,2)}}}});
 t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rep,rep);return t}
const std=(o)=>new T.MeshStandardMaterial(Object.assign({roughness:.55,metalness:.35},o));
const tankSteel=noise('#565d4e',['#3f453a','#6b7260','#484e42'],1,true,true),tankDeck=noise('#44493e',['#363a30','#515a46'],1,true,true),tankPad=noise('#232322',['#1a1a19','#2d2d2c']);
const metal=noise('#777',['#8886','#6666'],1,true,true),camo=noise('#8a8f6a',['#4d5a38','#6e5a3c','#a5a889'],1,true),dash=noise('#2a2a2a',['#3338','#1118']),water=noise('#1d4b66',['#24607f88','#153a5288','#5d93ad33','#ffffff22'],300),land=noise('#46623c',['#2f4a2c','#7a6a45','#5b7a45'],4);
const scene=new T.Scene();scene.fog=new T.Fog(0x9fc0d8,1500,9000);
const cam=new T.PerspectiveCamera(75,innerWidth/innerHeight,.03,14000);
const ren=new T.WebGLRenderer({antialias:true});ren.setSize(innerWidth,innerHeight);ren.xr.enabled=true;document.body.prepend(ren.domElement);
const hemi=new T.HemisphereLight(0xdcecff,0x22384a,.9),sun=new T.DirectionalLight(0xfff0cc,.9);sun.position.set(1,2,1);scene.add(hemi,sun);
const skyTex=canvas(4,256,g=>{const gr=g.createLinearGradient(0,0,0,128);gr.addColorStop(0,'#2a5f9e');gr.addColorStop(1,'#bcd6e6');g.fillStyle=gr;g.fillRect(0,0,4,256)});
const sky=new T.Mesh(new T.SphereGeometry(12000,24,16),new T.MeshBasicMaterial({map:skyTex,side:T.BackSide,fog:false}));scene.add(sky);
function mesh(p,geo,m,x=0,y=0,z=0){const o=new T.Mesh(geo,m);o.position.set(x,y,z);p.add(o);return o}
const box=(p,m,w,h,d,x,y,z)=>mesh(p,new T.BoxGeometry(w,h,d),m,x,y,z);
const tube=(p,m,a,b,len,x,y,z)=>{const o=mesh(p,new T.CylinderGeometry(a,b,len,14),m,x,y,z);o.rotation.x=-Math.PI/2;return o};
WORLD.init({std,noise,canvas,mesh,box,tube,V,R,scene});
const sea=mesh(scene,new T.PlaneGeometry(60000,60000),std({map:water,metalness:.5,roughness:.35}));sea.rotation.x=-Math.PI/2;
WORLD.archipelago(scene,()=>{for(let i=0;i<34;i++){const a=R(7),d=5200+Math.random()*9000,h=140+Math.random()*520;mesh(scene,new T.ConeGeometry(h*2,h,24,4),std({map:land,metalness:0}),Math.cos(a)*d,h/2-5,Math.sin(a)*d)}});

mesh(scene,new T.BoxGeometry(320,8,1500),std({map:land,metalness:0}),0,0,2000);
mesh(scene,new T.BoxGeometry(50,.4,1400),std({map:dash}),0,4,2000);
for(let z=1350;z<2680;z+=80)mesh(scene,new T.BoxGeometry(2,.1,30),std({color:0xeeeeee}),0,4.3,z);
for(const z of[1500,1700,1900])mesh(scene,new T.CylinderGeometry(25,25,60,16,1,false,0,Math.PI),std({map:metal}),90,4,z).rotation.x=Math.PI/2;
let onBase=p=>Math.abs(p.x)<30&&p.z>1300&&p.z<2700;
function mark(col,hpBar){const c=document.createElement('canvas');c.width=c.height=64;const t=new T.CanvasTexture(c),s=new T.Sprite(new T.SpriteMaterial({map:t,depthTest:false,fog:false,sizeAttenuation:false,transparent:true}));s.scale.set(.07,.07,1);s.renderOrder=5;
 s.set=f=>{const g=c.getContext('2d');g.clearRect(0,0,64,64);g.fillStyle=col;g.beginPath();g.moveTo(12,8);g.lineTo(52,8);g.lineTo(32,40);g.fill();if(hpBar){g.fillStyle='#000';g.fillRect(8,48,48,10);g.fillStyle='#4f4';g.fillRect(10,50,44*f,6)}t.needsUpdate=true};s.set(1);
 s.arrow=new T.Mesh(new T.ConeGeometry(.018,.055,3),new T.MeshBasicMaterial({color:col,depthTest:false}));s.arrow.renderOrder=8;rig.add(s.arrow);scene.add(s);marks.push(s);return s}
function track(m,pos){m.position.copy(pos);m.position.y+=12;const l=rig.worldToLocal(pos.clone()),a=Math.atan2(l.y,l.x);m.arrow.visible=!(l.z<0&&Math.hypot(l.x,l.y)<-l.z*.6);m.arrow.position.set(Math.cos(a)*.4,Math.sin(a)*.3,-1);m.arrow.rotation.z=a-Math.PI/2}
function drop(m){scene.remove(m);rig.remove(m.arrow)}
const MIS=['Dogfight patrol','Stop the bombers','Sink enemy ships'];
const setNo=()=>{let n=0;while([0,1,2].every(i=>save.done.includes(n*3+i)))n++;return n};
const cloud=canvas(128,128,g=>{for(let i=0;i<18;i++){const x=34+Math.random()*60,y=50+Math.random()*28,r=g.createRadialGradient(x,y,0,x,y,28);r.addColorStop(0,'#ffffff99');r.addColorStop(1,'#ffffff00');g.fillStyle=r;g.fillRect(0,0,128,128)}});
for(let i=0;i<70;i++){const c=new T.Sprite(new T.SpriteMaterial({map:cloud,opacity:.8,depthWrite:false}));c.position.set(R(12000),500+Math.random()*700,R(12000));c.scale.set(500+R(300),220,1);scene.add(c)}
for(let i=0;i<160;i++){const x=(i%2?1:-1)*(55+Math.random()*95),z=2100+Math.random()*620;mesh(scene,new T.ConeGeometry(5,16,8),std({color:0x2c4a28,metalness:0}),x,12,z)}
mesh(scene,new T.CylinderGeometry(6,8,30,12),std({map:metal}),-60,19,1800);mesh(scene,new T.CylinderGeometry(11,8,8,12),std({color:0x335566,metalness:.8,roughness:.2}),-60,38,1800);
function mini(i){const kind=PLANES[i][4],col=[0x99aa77,0x6688aa,0xbbbbcc,0xb09a6a,0x8a9a7a,0x7a8a9a,0x9aa0b0,0xa0b0c0,0x8899aa][i]||0x99aa77;
 if(kind=='f22'){const real=jetModel(true,0xbbbbcc);if(real){real.body.position.z=4;real.body.scale.setScalar(.8);return real}}
 if(kind=='fighter'||kind=='biplane'||kind=='bomber')return propPlane(kind,std({map:camo,color:col}));
 const g=new T.Group(),m=std({map:metal,color:col});tube(g,m,.25,.8,8,0,0,0);mesh(g,new T.SphereGeometry(.55,16,12),std({color:0x223344,metalness:.9,roughness:.1}),0,.55,-.5);
 if(i==2)for(const k of[-1,1])box(g,m,6,.15,2.2,k*2.6,0,1).rotation.y=-k*.6;else box(g,m,i?9:12,.18,i?1.6:2.2,0,0,-.5);box(g,m,4,.12,1,0,0,3.6);box(g,m,.15,1.8,1.1,0,.9,3.6);if(i<2)box(g,std({color:0x222222}),3,.25,.06,0,0,-4.1);return g}
function near(p,a,b){const d=b.clone().sub(a),t=clamp(p.clone().sub(a).dot(d)/(d.lengthSq()||1),0,1);return p.distanceTo(a.clone().addScaledVector(d,t))}
function music(){if(!ac||save.mute)return;const t=ac.currentTime;if(nextNote>t+.1)return;nextNote=Math.max(t,nextNote)+.3;
 const tone=(n,type,vol,len)=>{const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.value=110*2**(n/12);g.gain.setValueAtTime(vol,nextNote);g.gain.exponentialRampToValueAtTime(.001,nextNote+len);o.connect(g).connect(master);o.start(nextNote);o.stop(nextNote+len)};
 const i=beat++%32,root=[0,-4,-7,-5][i>>3];if(i%2==0)tone(root-12,'triangle',.12,.5);tone(root+[12,15,19,15,12,19,22,19][i%8],'square',.018,.22);if(i%8==0)tone(root+24,'sawtooth',.025,1.6)}
const LINES={go:'Hit them harder!',ship:'We just lost a ship!',kill:'Splash one!',crash:'Mayday, we are going down!',land:'Touchdown. Welcome home.',done:'Mission complete. Great flying.'};
let radio='',radioT=0;
function say(k){radio=LINES[k];radioT=3;const tts=()=>{if(window.speechSynthesis){speechSynthesis.cancel();speechSynthesis.speak(new SpeechSynthesisUtterance(LINES[k]))}};
 const play=ext=>{if(!ext.length)return tts();try{const a=new Audio('v_'+k+'.'+ext[0]),p=a.play();if(p&&p.catch)p.catch(()=>play(ext.slice(1)))}catch(e){tts()}};play(['m4a','mp3','wav'])}
const TANKS=[['Medium',0,150,18,2.2,1,0x6b7b4a],['Scout',500,120,27,1.5,1,0xb8a46a],['Heavy',1200,280,13,3,2,0x55606a],['Assault',1800,330,15,2.8,3,0x7a6a4a],['Tank destroyer',2600,260,16,3.6,5,0x6a6f5a],['Super heavy',4200,520,10,4.2,4,0x4a5560],['Light recon',900,110,32,1.3,1,0x8a9a6a]];
const MAPS=[['Farmland','#46623c',['#2f4a2c','#7a6a45','#5b7a45'],0x9fc0d8,0xffffff],['Desert','#c2a266',['#a8854e','#d8bd86','#8d7048'],0xe0c8a0,0xffe2b8],['Snowfield','#dfe6ea',['#c2ced6','#ffffff','#a9b8c2'],0xc8d2da,0xdfe6f0],['Ruined city','#6a6560',['#4a4744','#83796c','#57443a'],0x8a8078,0xb8a89a]];
let field,blocks=[];
function buildMap(i){if(field)scene.remove(field);field=new T.Group();scene.add(field);blocks=[];const[,base,blots]=MAPS[i];
 mesh(field,new T.BoxGeometry(2000,8,2000),std({map:noise(base,blots,8),metalness:0}),20000,0,0);
 blocks=WORLD.mapDetail(field,i%4)}
const CRANK_GEAR=.11; // one full crank turn swings the turret about 40 degrees
let crankTurn=[0,0];
function tankPit(){pit.clear();needles=[];switches=[];trk=[0,0];elev=0;crankTurn=[0,0];hatch=false;dmg={};cardT=0;pit.position.set(0,0,0);stickObj=new T.Group();
 const cream=std({map:tankSteel,metalness:.5,roughness:.65}),iron=std({map:tankSteel,color:0x3a3d38,metalness:.7}),black=std({color:0x151515}),brass=std({color:0xc09a48,metalness:.85,roughness:.3}),olive=std({color:0x4f5a34}),red=new T.MeshBasicMaterial({color:0xff2a18}),deck=std({map:tankDeck,metalness:.55,roughness:.6}),padMat=std({map:tankPad,roughness:.95,metalness:0});
 const wall=(w,h,x,y,z,ry=0)=>{box(pit,cream,w,h,.06,x,y,z).rotation.y=ry};
 wall(1.8,.45,0,.36,-.92);wall(1.8,.86,0,-.57,-.92);for(const x of[-.36,.36,-.82,.82])wall(.1,.28,x,0,-.92);
 for(const k of[-1,1]){wall(1.8,.45,k*.9,.36,0,1.5708);wall(1.8,.86,k*.9,-.57,0,1.5708);for(const z of[-.6,.3,.8])wall(z==-.6?.35:.5,.28,k*.9,0,z,1.5708)}
 wall(1.8,1.6,0,-.2,.9);box(pit,deck,1.8,.05,1.8,0,-1.02,0);for(let x=-.7;x<.8;x+=.35)for(let z=-.7;z<.8;z+=.35)mesh(pit,new T.SphereGeometry(.013),std({color:0x1c1d1a}),x,-.995,z);
 for(const[x,z,w,d]of[[-.65,0,.5,1.8],[.65,0,.5,1.8],[0,-.65,.8,.5],[0,.65,.8,.5]])box(pit,cream,w,.05,d,x,.58,z);
 mesh(pit,new T.TorusGeometry(.42,.05,10,32),iron,0,.57,0).rotation.x=Math.PI/2;
 mesh(pit,new T.CylinderGeometry(.22,.26,.1,16),padMat,0,-.78,-.55);
 for(const x of[-.59,0,.59])for(const y of[.15,-.15])box(pit,black,x?.38:.64,.04,.09,x,y,-.89);
 for(let x=-.84;x<.9;x+=.12)for(const y of[.22,-.22])mesh(pit,new T.SphereGeometry(.012,8,6),iron,x,y,-.885);
 for(const[y,r]of[[.42,.035],[.33,.018]])mesh(pit,new T.CylinderGeometry(r,r,1.8,10),iron,-.82,y,0).rotation.x=Math.PI/2;
 for(const k of[0,1])mesh(pit,new T.TorusGeometry(.16+k*.04,.016,8,24,4),black,-.84,-.35,-.3).rotation.y=1.5708;
 for(const z of[0,.16])tube(pit,black,.06,.06,.05,-.82,.15,z);mesh(pit,new T.TorusGeometry(.085,.014,8,20,Math.PI),black,-.82,.17,.08).rotation.y=1.5708;
 mesh(pit,new T.SphereGeometry(.03),red,-.28,.3,-.86);
 for(let i=0;i<8;i++){const x=.78,y=-.82+(i>>2)*.14,z=-.05+(i%4)*.13;tube(pit,brass,.045,.045,.34,x,y,z+.1)}
 const motor=new T.Group();motor.position.set(0,-.48,.72);box(motor,iron,.7,.34,.24,0,0,0);for(let i=0;i<4;i++){const x=-.25+i*.167;mesh(motor,new T.CylinderGeometry(.06,.06,.18,12),olive,x,.24,0);mesh(motor,new T.CylinderGeometry(.025,.025,.06,8),brass,x,.36,0);mesh(motor,new T.TorusGeometry(.09,.018,8,16,Math.PI),black,x,.17,-.1).rotation.y=1.5708}
 const fan=new T.Group();fan.position.set(0,0,-.15);for(let i=0;i<4;i++)box(fan,brass,.3,.045,.01,0,0,0).rotation.z=i*.785;motor.add(fan);mesh(motor,new T.TorusGeometry(.17,.015,8,24),black,0,0,-.15);pit.add(motor);
 const blaze=new T.Sprite(new T.SpriteMaterial({map:glow,blending:T.AdditiveBlending,depthWrite:false,transparent:true}));blaze.position.set(.1,-.2,.6);blaze.visible=false;pit.add(blaze);
 const breech=new T.Group();breech.position.set(.55,-.42,-.55);box(breech,iron,.22,.22,.34,0,0,0);tube(breech,olive,.09,.09,.5,0,0,-.35);mesh(breech,new T.TorusGeometry(.07,.018,8,20),brass,0,0,.18);pit.add(breech);
 const shell=new T.Group();tube(shell,brass,.05,.05,.24,0,0,.06);tube(shell,olive,.008,.05,.14,0,0,-.13);pit.add(shell);
 const casing=tube(pit,brass,.052,.052,.22,0,-2,0);
 const gun=new T.Group();gun.position.set(0,-.3,-.95);tube(gun,iron,.07,.09,3.2,0,0,-1.6);tube(gun,black,.1,.1,.25,0,0,-3.3);pit.add(gun);
 const sight=mesh(pit,new T.RingGeometry(.018,.023,32),new T.MeshBasicMaterial({color:0xffb000,depthTest:false}),0,0,-.88);
 const flash=mesh(gun,new T.SphereGeometry(.3,10,8),new T.MeshBasicMaterial({color:0xffc040}),0,0,-3.6);flash.visible=false;
 const mkCrank=(x,y,z)=>{const g=new T.Group();g.position.set(x,y,z);mesh(g,new T.TorusGeometry(.11,.014,8,24),iron);box(g,iron,.22,.02,.02,0,0,0);box(g,iron,.02,.22,.02,0,0,0);mesh(g,new T.CylinderGeometry(.016,.016,.09,10),std({color:0xe8e4d8}),.11,0,.045).rotation.x=Math.PI/2;pit.add(g);return g};
 const crankYaw=mkCrank(-.48,-.28,-.62),crankElev=mkCrank(.5,-.17,-.5);
 T3={fan,blaze,reload:2.2,levers:[-.22,.22].map(x=>{const g=new T.Group();g.position.set(x,-.82,-.5);box(g,iron,.028,.44,.028,0,.22);mesh(g,new T.CylinderGeometry(.028,.028,.12,12),std({color:0xe8e4d8}),0,.45);pit.add(g);return g}),crankYaw,crankElev,yawAng:0,elevAng:0,cranked:0,breech,shell,casing,gun,sight,flash};lever=T3.levers[0];
 box(pit,iron,.32,.19,.03,-.02,-.44,-.82);
 const stencil=canvas(128,64,g=>{g.fillStyle='#4f5a44';g.fillRect(0,0,128,64);g.strokeStyle='#d8d4c0';g.lineWidth=4;g.font='bold 30px sans-serif';g.fillStyle='#d8d4c0';g.fillText('M-7',14,42);g.strokeRect(4,4,120,56)});mesh(pit,new T.PlaneGeometry(.22,.11),new T.MeshBasicMaterial({map:stencil}),-.84,-.78,.3).rotation.y=1.5708;
 [-.09,.07].forEach(x=>{const face=canvas(128,128,g=>{g.fillStyle='#111';g.fillRect(0,0,128,128);g.strokeStyle='#eee';g.lineWidth=3;for(let i=0;i<=8;i++){const a=2.36+i*.59;g.beginPath();g.moveTo(64+Math.cos(a)*45,64+Math.sin(a)*45);g.lineTo(64+Math.cos(a)*60,64+Math.sin(a)*60);g.stroke()}});
  mesh(pit,new T.CircleGeometry(.065,32),new T.MeshBasicMaterial({map:face}),x,-.44,-.8);mesh(pit,new T.TorusGeometry(.066,.008,8,32),brass,x,-.44,-.8);const n=new T.Group();n.position.set(x,-.44,-.795);box(n,new T.MeshBasicMaterial({color:0xff5533}),.006,.052,.002,0,.022);pit.add(n);needles.push(n)});
 for(let i=0;i<3;i++){const x=.29+i*.065;box(pit,brass,.045,.07,.02,x,-.4,-.64);const g=new T.Group();g.position.set(x,-.4,-.625);tube(g,std({color:0xcc3322}),.011,.011,.06,0,0,.03);g.rotation.x=.6;pit.add(g);switches.push({g,on:false,t:0})}
 dashTex=canvas(256,256,g=>dashCtx=g);mesh(pit,new T.PlaneGeometry(.19,.19),new T.MeshBasicMaterial({map:dashTex}),-.42,-.36,-.62).rotation.y=.4}
function startTank(n){retry={v:'tank',n};save.last={v:'tank',n};keep();clearAll();veh='tank';run=n;level=n;mode='fly';panel.visible=false;kills=0;end=0;vel=0;hd=0;flying=false;air=false;stall=false;cool=0;need=n===0?1:3+n%3+Math.floor(n/3);step=0;prog=0;tutMsg=''; hp=max=Math.round(TANKS[save.tank][2]*gain('armor'));buildMap(n%MAPS.length);
 sky.material.color.set(MAPS[n%MAPS.length][4]);scene.fog.color.set(MAPS[n%MAPS.length][3]);rig.position.set(20000,7.5,500);rig.quaternion.identity();tankPit();showOwnTank(TANKS[save.tank][6]);
 if(ownTank){T3.gun.visible=false;ownTank.gun.add(T3.flash);T3.flash.position.set(0,0,5)}
 const dark=std({color:0x222222}),tint=[0xffe2b0,0xffcf90,0xf4f8ff,0xffc4a4][n%4];
 for(let i=0;i<need;i++){const g=new T.Group();g.type='t';const real=tankModel(true,tint,n%4==2?2:1.7);
  if(real){real.root.scale.setScalar(FOE_TANK);g.add(real.root);g.turret=real.turret}
  else{box(g,skinFoe,6,2,9,0,1.8);g.turret=new T.Group();g.add(g.turret);box(g.turret,skinFoe,3.6,1.6,4,0,3.6);tube(g.turret,dark,.25,.25,5,0,3.6,4);for(const x of[-3.4,3.4])box(g,dark,1.2,1.6,10,x,.8)}
  g.position.set(20000+R(700),4,-100-Math.random()*600);const boss=n>1&&i==0;if(boss)g.scale.setScalar(1.35);g.hp=g.full=3+Math.min(5,n>>1)+(boss?3:0);g.side=n>1?(i%3-1)*.8:0;if(n===0){g.position.set(20090,4,330);g.dummy=true}g.heading=Math.atan2(20000-g.position.x,500-g.position.z)+(n===0?1:R(1.6));g.rotation.y=g.heading;g.mk=mark(boss?'#c020ff':'#ff3b30',true);scene.add(g);foes.push(g)}}
const swing=(from,to,max)=>{const d=Math.atan2(Math.sin(to-from),Math.cos(to-from));return from+clamp(d,-max,max)};
function drive(dt,go,turn){
 hd-=turn*dt*.8;const top=TANKS[save.tank][3]*gain('speed'),ox=rig.position.x,oz=rig.position.z;vel+=(go*top-vel)*dt*2;rig.rotateY(-turn*.8*dt);
 rig.position.x=clamp(rig.position.x-Math.sin(hd)*vel*dt,19100,20900);rig.position.z=clamp(rig.position.z-Math.cos(hd)*vel*dt,-900,900);
 if(blocks.some(([x,z,r])=>Math.hypot(rig.position.x-x,rig.position.z-z)<r)){rig.position.x=ox;rig.position.z=oz;vel=0}
 shooter=foes.slice().sort((a,b)=>a.position.distanceTo(rig.position)-b.position.distanceTo(rig.position))[0];
 for(const f of foes){const to=rig.position.clone().sub(f.position);to.y=0;const d=to.length();to.normalize();const bear=Math.atan2(to.x,to.z);
  f.turret.rotation.y=swing(f.turret.rotation.y,bear-f.heading,.7*dt);if(f.dummy)continue;
  if(!f.stuck){f.heading=swing(f.heading,bear+(d>300?f.side||0:d>180?0:.9),.5*dt);f.rotation.y=f.heading;if(d>180)f.position.addScaledVector(V(Math.sin(f.heading),0,Math.cos(f.heading)),(7+Math.min(8,level))*dt)}
  const onTarget=Math.abs(swing(f.turret.rotation.y+f.heading,bear,9)-f.turret.rotation.y-f.heading)<.07;
  f.gun=(f.gun===undefined?5:f.gun)-dt;f.jam-=dt;if(f===shooter&&onTarget&&!(f.jam>0)&&d<450&&f.gun<0){f.gun=Math.max(2,4-level*.25);const m=f.position.clone().add(V(0,2.7,0)).addScaledVector(to,9.5);fire(m,rig.position.clone().add(V(R(Math.max(3,14-level*2)),0,R(Math.max(3,14-level*2)))).sub(m).normalize(),false);shots[shots.length-1].aimed=true;thump(80,35,.6,.5),burst('lowpass',500,.8,.4)}}}
function clearAll(){pit.position.set(0,0,0);for(const list of[ships,foes,shots,fx,wings]){list.forEach(o=>scene.remove(o));list.length=0}marks.forEach(drop);marks=[];way=null}
const PARTS={'Engine':[128,196,'engine hit, slowed','engine hit, stopped'],'Ammo rack':[128,156,'extra armor lost','ammo exploded'],'Gun breech':[128,92,'slow reload','gun damaged'],'Gunner':[160,120,'slow turret','gunner hit, cannot fire'],'Driver':[96,70,'slowed','driver hit, stopped'],'Tracks':[58,130,'hard to turn','track broken, stopped']};
let card,cardTex;
function report(title,part,text,from){if(!card){cardTex=canvas(512,320,()=>{});card=mesh(rig,new T.PlaneGeometry(.4,.25),new T.MeshBasicMaterial({map:cardTex,transparent:true,depthTest:false,fog:false}),0,.25,-.75);card.renderOrder=8}
 const g=cardTex.image.getContext('2d');g.fillStyle='#6d665ae6';g.fillRect(0,0,512,320);g.save();g.translate(128,0);
 g.fillStyle='#2e3236';g.fillRect(50,40,30,200);g.fillRect(176,40,30,200);g.fillStyle='#9aa0a4';g.fillRect(80,45,96,190);g.fillStyle='#c4c8ca';g.beginPath();g.arc(128,120,44,0,7);g.fill();g.fillRect(123,8,10,80);
 for(const k in PARTS){const[x,y]=PARTS[k];g.fillStyle=k==part?'#ff2a10':'#3b3f44';g.fillRect(x-17,y-14,34,28);if(k==part){g.strokeStyle='#ffa020';g.lineWidth=5;g.strokeRect(x-20,y-17,40,34)}}
 const[x,y]=PARTS[part],o={front:[0,-70],rear:[0,70],left:[-80,0],right:[80,0]}[from];g.strokeStyle='#fff';g.lineWidth=5;g.beginPath();g.moveTo(x+o[0],y+o[1]);g.lineTo(x,y);g.stroke();g.restore();
 g.fillStyle='#a4571f';g.fillRect(0,245,512,75);g.fillStyle='#fff';g.font='bold 34px sans-serif';g.fillText(title,16,278);g.font='25px sans-serif';g.fillText(part+': '+text,16,309);cardTex.needsUpdate=true;cardT=4}
const sideOf=(x,z)=>Math.abs(x)>Math.abs(z)?(x<0?'left':'right'):(z<0?'front':'rear');
function hole(parent,x,y,z,ry,r){const g=new T.Group();g.position.set(x,y,z);g.rotation.y=ry;parent.add(g);mesh(g,new T.CircleGeometry(r,9),new T.MeshBasicMaterial({color:0x050403}),0,0,0);mesh(g,new T.RingGeometry(r,r*1.5,9),new T.MeshBasicMaterial({color:0xff7a1a}),0,0,.002);mesh(g,new T.CircleGeometry(r*.35,8),new T.MeshBasicMaterial({color:0xfff2c0}),0,0,.004)}
function strike(f,from,b){const inv=f.quaternion.clone().invert(),c=f.position.clone().add(V(0,2.5,0)),d=b.position.clone().sub(from).normalize(),p=from.clone().addScaledVector(d,c.clone().sub(from).dot(d)).sub(c).applyQuaternion(inv),l=d.clone().applyQuaternion(inv);
 const side=Math.abs(l.x)>Math.abs(l.z)?(l.x>0?'left':'right'):(l.z<0?'front':'rear');
 const part=side=='rear'?'Engine':side=='front'?(Math.abs(p.x)>2.6?'Tracks':p.x<-.9?'Gunner':p.x>.9?'Driver':'Gun breech'):(p.z>2?'Driver':p.z<-2?'Engine':p.y<-.8?'Tracks':'Ammo rack');
 f.hp-=(part=='Ammo rack'?9:TANKS[save.tank][5]-.5)*gain('damage');if(part=='Engine'||part=='Driver'||part=='Tracks')f.stuck=true;else if(part!='Ammo rack')f.jam=10;
 if(side=='left'||side=='right'){const k=side=='left'?-1:1;hole(f,k*2.75,1.8,clamp(p.z,-4,4),k*1.5708,.4)}else{const k=side=='front'?1:-1;hole(f,clamp(p.x,-2.2,2.2),1.75,k>0?4.95:-6.3,k>0?0:Math.PI,.45)}
 report(f.hp<=0?'TARGET DESTROYED':'CRITICAL HIT',part,PARTS[part][3],side)}
function struck(b){const l=b.v.clone().normalize().negate().applyQuaternion(rig.quaternion.clone().invert()),side=sideOf(l.x,l.z);
 const pool={front:['Driver','Gun breech','Gunner'],rear:['Engine','Ammo rack'],left:['Tracks','Ammo rack','Gunner'],right:['Tracks','Ammo rack','Engine']}[side],part=pool[Math.random()*pool.length|0];
 dmg[part]=12;if(part=='Ammo rack')hp-=25;const k=side=='left'||side=='front'?-1:1,y=-.28+R(.1);
 if(side=='left'||side=='right')hole(pit,k*.866,y,R(.5),-k*1.5708,.045);else if(side=='front')hole(pit,R(1)<0?-.55:.4,-.28,-.886,0,.045);else hole(pit,R(1)<0?-.6:.6,y,.866,Math.PI,.045);
 report('YOU ARE HIT',part,PARTS[part][2],side)}
const PLANES=[['Fighter',0,130,100,'fighter'],['Interceptor',600,180,160,'fighter'],['Jet',1500,320,220,'f22'],['Biplane',300,110,80,'biplane'],['Bomber',900,145,260,'bomber'],['Heavy bomber',2200,135,340,'bomber'],['Twin fighter',1400,205,200,'fighter'],['Jet interceptor',3000,375,250,'jet'],['Jet bomber',3800,330,320,'jet']],NATIONS=[['USA',0x8899aa],['Britain',0x99aa77],['USSR',0xaabb99],['Germany',0x9999a5],['Japan',0xddddcc]],ERA=['WW1','WW2','WW3'];
let fleet=false,gy=6,prop=null,modelKey='',retry=null,shake=0,master,flashes=[],lowT=0,liftT=0,armed=true,step=0,prog=0,tutC,tutTex,tutMsg='',dmg={},cardT=0,T3={},trk=[0,0],elev=0,hatch=false,veh=null,stall=false,hd=0,shop=false,model,shooter,beat=0,nextNote=0,temp=20,hot=false,marks=[],way,air=false,vel=0,need=3,level=0;
let save,slot='endless';
const fresh=()=>({done:[],tdone:[],tanks:[0],tank:0,coins:0,own:[0],plane:0,nation:0,era:1,gear:[],bots:0});
function loadProfile(name){name=name.trim().toLowerCase();slot=name?'endless_'+name:'endless';save=fresh();try{Object.assign(save,JSON.parse(localStorage[slot]||'{}'));localStorage.endlessWho=name}catch(e){}}
const keep=()=>{try{localStorage[slot]=JSON.stringify(save)}catch(e){}};
// ---- market: equipment you can buy and sell, and vehicles you can trade in ----
const GEAR=[['Armor plating',400,'armor',.25,'+25% hull'],['Quick loader',500,'reload',.3,'-30% reload'],['Big engine',450,'speed',.2,'+20% speed'],['Heavy shells',600,'damage',.4,'+40% damage'],['Bounty radio',350,'pay',.25,'+25% pay']];
const gear=k=>{const g=GEAR.find(x=>x[2]==k);return g&&(save.gear||[]).includes(g[0])?g[3]:0},gain=k=>1+gear(k);
let pageN=0,market=false;
function buyGear(n){const g=GEAR.find(x=>x[0]==n);save.gear=save.gear||[];if(!g||save.gear.includes(n))return;if(save.coins<g[1]){note='Not enough coins';return}save.coins-=g[1];save.gear.push(n);keep();note='Bought '+n}
function sellGear(n){const g=GEAR.find(x=>x[0]==n);save.gear=save.gear||[];if(!g||!save.gear.includes(n))return;save.gear=save.gear.filter(x=>x!=n);const c=Math.round(g[1]*.6);save.coins+=c;keep();note='Sold '+n+' +'+c}
function sellVehicle(v,i){const own=v=='plane'?'own':'tanks',cur=v=='plane'?'plane':'tank',q=(v=='plane'?PLANES:TANKS)[i];if(!q||!save[own].includes(i)||save[own].length<2||save[cur]==i)return;save[own]=save[own].filter(x=>x!=i);const c=Math.round(q[1]*.5);save.coins+=c;keep();note='Sold '+q[0]+' +'+c}
let last='';try{last=localStorage.endlessWho||''}catch(e){}loadProfile(last);
const status=t=>$('who2').textContent=t,who=()=>status((slot=='endless'?'Guest':slot.slice(8))+': '+save.coins+' coins');
$('who').value=last;who();
$('login').onclick=()=>{loadProfile($('who').value);who()};
$('export').onclick=()=>{$('code').value=btoa(JSON.stringify(save));$('code').select();status('Copy this code and keep it somewhere safe.')};
$('import').onclick=()=>{try{const d=JSON.parse(atob($('code').value.trim()));if(!Number.isFinite(d.coins)||!Array.isArray(d.own))throw 0;save=Object.assign(fresh(),d);keep();who()}catch(e){status('That code did not work. Paste the whole code.')}};
let ac,engineGain,engine,engine2,windGain,bus,hiss,beepT=0,rollT=0,clankT=0,gearT=0;
function env(g,vol,dur,t){g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(Math.max(.002,vol),t+.005);g.gain.exponentialRampToValueAtTime(.001,t+dur)}
function burst(type,f,dur,vol,delay=0){if(!ac)return;const t=ac.currentTime+delay,s=ac.createBufferSource(),l=ac.createBiquadFilter(),g=ac.createGain();s.buffer=hiss;s.playbackRate.value=.85+Math.random()*.3;l.type=type;l.frequency.value=f;env(g,vol,dur,t);s.connect(l).connect(g).connect(bus);s.start(t,Math.random());s.stop(t+dur+.05)}
function thump(a,b,dur,vol,type='sine',delay=0){if(!ac)return;const t=ac.currentTime+delay,o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(a,t);o.frequency.exponentialRampToValueAtTime(b,t+dur);env(g,vol,dur,t);o.connect(g).connect(bus);o.start(t);o.stop(t+dur+.05)}
const sfx={
 gun(){burst('bandpass',1700+R(500),.08,.7);burst('highpass',4000,.03,.25);thump(190,55,.09,.45,'square')},
 cannon(){thump(120,26,1.2,1);burst('lowpass',1000,1.6,1);burst('highpass',2500,.14,.6);burst('lowpass',300,2,.4,.25);thump(900,700,.12,.2,'square',.9);burst('bandpass',2500,.08,.3,1.15)},
 boom(v){thump(95+R(30),22,1.7,v);burst('lowpass',650+R(300),2.4,v);burst('bandpass',1500,.45,v*.6);for(let i=0;i<5;i++)burst('highpass',2000+R(1500),.06,v*.25,.25+Math.random()*1.1)},
 clang(){for(const f of[310,473,797])thump(f,f*.93,.5,.25,'triangle');burst('bandpass',2200,.15,.7);thump(90,40,.3,.8)},
 touch(){thump(85,40,.25,.6);burst('bandpass',2600,.22,.25)},
 click(){thump(1500,500,.04,.3,'square');burst('highpass',3000,.03,.2)},
 beep(f){thump(f,f,.14,.22,'square')},
 clank(){burst('bandpass',900+R(300),.05,.18);thump(260,180,.06,.1,'triangle')}
};
function buzz(side,power,ms){const s=ren.xr.getSession&&ren.xr.getSession();if(!s)return;for(const src of s.inputSources){if(side!='both'&&src.handedness!=side)continue;const h=src.gamepad&&src.gamepad.hapticActuators&&src.gamepad.hapticActuators[0];if(h&&h.pulse)try{const p=h.pulse(clamp(power,0,1),ms);if(p&&p.catch)p.catch(()=>{})}catch(e){}}}
function sound(f,dur,vol){if(!ac)return;const b=ac.createBuffer(1,ac.sampleRate*dur,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=R(2)*(1-i/d.length)**2;
 const s=ac.createBufferSource(),l=ac.createBiquadFilter(),g=ac.createGain();s.buffer=b;l.frequency.value=f;g.gain.value=vol;s.connect(l).connect(g).connect(master);s.start()}

const rig=new T.Group(),pit=new T.Group();scene.add(rig);rig.add(cam,pit);
let inSpace=false,mode='menu',run=null,throttle=.3,hp=100,max=100,speed=130,kills=0,cool=0,wave=0,end=0,note='',sel=0,prevKeys={};
let stickObj,lever,switches=[],needles=[],dashCtx,dashTex,flying=false;
const ships=[],foes=[],shots=[],fx=[],wings=[],keys={};
function cockpit(){
 pit.clear();needles=[];switches=[];
 const jetKind=PLANES[save.plane][4],skin=std({map:jetKind=='f22'||jetKind=='jet'?metal:camo,color:NATIONS[save.nation][1]}),dk=std({map:dash}),black=std({color:0x151515}),brass=std({color:0xb89650,metalness:.8});
 box(pit,dk,.95,.05,1.8,0,-.98,-.3);
 for(const s of[-1,1]){box(pit,skin,.06,.45,1.6,s*.52,-.62,-.2);tube(pit,black,.025,.025,1.6,s*.5,-.38,-.2);box(pit,black,.025,.72,.025,s*.43,-.04,-.85).rotation.z=s*.4}

 const leather=std({map:noise('#4a2c18',['#5c3820','#2e1a0e']),metalness:.1,roughness:.8}),iron=std({map:metal,color:0x3a3d42,metalness:.8});
 box(pit,leather,1,.32,.08,0,-.53,-.84);
 const rim=mesh(pit,new T.TorusGeometry(.5,.045,12,48,Math.PI),leather,0,-.52,-.79);rim.scale.y=.34;
 for(let i=1;i<14;i++){const a=i*Math.PI/14;mesh(pit,new T.SphereGeometry(.009),brass,Math.cos(a)*.5,-.52+Math.sin(a)*.17,-.742)}
 prop=null;ownJet=null;const jet=jetKind=='f22'||jetKind=='jet';
 if(!(jetKind=='f22'&&showOwnJet(pit,NATIONS[save.nation][1]))){tube(pit,skin,.16,.36,1.8,0,-.72,-1.8);
  if(jet)box(pit,skin,5,.07,2.6,0,-.82,.3);else{for(const k of[-1,1]){const w=taperedWing(4.6,1.5,.7,.1,skin);if(k<0)w.rotation.z=Math.PI;w.position.set(0,-.82,-1.2);pit.add(w)}prop=propeller(1.1,black);prop.position.set(0,-.72,-2.75);pit.add(prop)}}
 if(save.era==0){box(pit,skin,9,.06,1.2,0,.85,-1.4);for(const x of[-2,2])box(pit,black,.05,1.7,.05,x,0,-1.4)}
 for(const x of[-.17,.17]){box(pit,iron,.07,.09,.26,x,-.29,-.98);tube(pit,iron,.028,.028,.34,x,-.27,-1.27);tube(pit,black,.011,.011,.18,x,-.27,-1.52);box(pit,black,.03,.09,.04,x,-.36,-.95);
  box(pit,iron,.006,.07,.006,x,-.21,-1.1);mesh(pit,new T.TorusGeometry(.028,.003,6,24),black,x,-.15,-1.1);mesh(pit,new T.SphereGeometry(.016),brass,x+Math.sign(x)*.05,-.28,-.9)}
 [[-.19,-.49,.06,'TEMP','°C x20'],[-.04,-.46,.085,'SPEED','km/h'],[.13,-.49,.065,'ALT','m']].forEach(([x,y,r,name,unit])=>{
  const face=canvas(256,256,g=>{g.fillStyle='#efe6cc';g.fillRect(0,0,256,256);g.strokeStyle=g.fillStyle='#1c1712';g.textAlign='center';
   for(let i=0;i<=40;i++){const a=2.36+i*.118,m=i%5?104:92;g.lineWidth=i%5?2:5;g.beginPath();g.moveTo(128+Math.cos(a)*m,128+Math.sin(a)*m);g.lineTo(128+Math.cos(a)*118,128+Math.sin(a)*118);g.stroke();if(i%5==0){g.font='bold 20px Georgia';g.fillText(i/5,128+Math.cos(a)*72,135+Math.sin(a)*72)}}
   g.font='bold 22px Georgia';g.fillText(name,128,180);g.font='18px Georgia';g.fillText(name=='SPEED'?'km/h x200':name=='ALT'?'m x100':unit,128,204);if(name=='TEMP'){g.strokeStyle='#c0201a';g.lineWidth=12;g.beginPath();g.arc(128,128,112,2.36+30*.118,2.36+40*.118);g.stroke()}});
  mesh(pit,new T.CircleGeometry(r,40),new T.MeshBasicMaterial({map:face}),x,y,-.73);mesh(pit,new T.TorusGeometry(r,.009,10,40),brass,x,y,-.73);
  const n=new T.Group();n.position.set(x,y,-.724);box(n,new T.MeshBasicMaterial({color:0x111111}),.006,r*.85,.002,0,r*.3);mesh(n,new T.CircleGeometry(.009,16),brass,0,0,.003);pit.add(n);needles.push(n)});
 dashTex=canvas(256,256,g=>dashCtx=g);const board=mesh(pit,new T.PlaneGeometry(.17,.17),new T.MeshBasicMaterial({map:dashTex}),-.33,-.42,-.68);board.rotation.y=.3;
 for(let i=0;i<3;i++){const x=.29+i*.065;box(pit,brass,.045,.07,.02,x,-.4,-.68);const g=new T.Group();g.position.set(x,-.4,-.665);tube(g,std({color:0xcc3322}),.011,.011,.06,0,0,.03);g.rotation.x=.6;pit.add(g);switches.push({g,on:false,t:0})}
 stickObj=new T.Group();stickObj.position.set(0,-.85,-.42);mesh(stickObj,new T.CylinderGeometry(.014,.02,.36,12),brass,0,.18);mesh(stickObj,new T.CylinderGeometry(.028,.024,.11,16),black,0,.4);mesh(stickObj,new T.SphereGeometry(.015),std({color:0xcc3322}),0,.46);pit.add(stickObj);
 box(pit,black,.02,.01,.28,-.36,-.56,-.4);lever=new T.Group();lever.position.set(-.36,-.55,-.4);box(lever,brass,.02,.14,.02,0,.07);mesh(lever,new T.SphereGeometry(.035,16,12),std({color:0x8a1f15}),0,.15);pit.add(lever);
 mesh(pit,new T.RingGeometry(.018,.022,32),new T.MeshBasicMaterial({color:0xffb000}),0,0,-1.2);
 flashes=[-.17,.17].map(x=>{const f=new T.Sprite(new T.SpriteMaterial({map:glow,blending:T.AdditiveBlending,depthWrite:false,transparent:true}));f.position.set(x,-.27,-1.66);f.visible=false;pit.add(f);return f});
}
const hands=[0,1].map(i=>{const grip=ren.xr.getControllerGrip(i),h={grip,side:'',hold:null,fingers:[]},glove=std({map:dash,color:0xc08a5a,metalness:0});
 box(grip,glove,.075,.035,.085,0,0,.02);box(grip,glove,.08,.05,.07,0,0,.095);
 for(let f=0;f<4;f++){const k=new T.Group();k.position.set(-.027+f*.018,0,-.022);box(k,glove,.015,.018,.065,0,0,-.032);grip.add(k);h.fingers.push(k)}
 h.thumb=box(grip,glove,.018,.02,.055,.047,0,0);grip.addEventListener('connected',e=>{h.side=e.data.handedness;h.thumb.position.x=h.side=='left'?.047:-.047});grip.addEventListener('disconnected',()=>h.hold=null);rig.add(grip);return h});

const panelTex=canvas(512,512,()=>{}),panel=mesh(rig,new T.PlaneGeometry(.8,.8),new T.MeshBasicMaterial({map:panelTex,depthTest:false,fog:false}),0,0,-1.1);panel.renderOrder=9;
function items(){
 const extra=veh&&!shop?[['Effects volume: '+VOL[save.vol||0],()=>{save.vol=((save.vol||0)+1)%4;master.gain.value=[1,.6,.3,0][save.vol]}],...(retry&&retry.v==veh?[['Play last mission again',()=>veh=='tank'?startTank(retry.n):start(retry.n)]]:[])]:[];
 const pick=v=>()=>{veh=v;run=null;sel=0;shop=false;market=false},res=run!==null?[['Resume',()=>{mode='fly';panel.visible=false}]]:[];
 if(!veh)return[['Tank',()=>{fleet=false;pick('tank')()}],['Plane',()=>{fleet=false;pick('plane')()}],['Spaceship',()=>{fleet=true;pick('plane')()}],['Soldier',()=>{fleet=false;veh='soldier';run=null}]];
 const vList=veh=='plane'?PLANES:TANKS,own=veh=='plane'?save.own:save.tanks,cur=veh=='plane'?save.plane:save.tank;
 if(market){const rows=GEAR.map(g=>[(save.gear||[]).includes(g[0])?'Sell '+g[0]+' +'+Math.round(g[1]*.6):'Buy '+g[0]+'  '+g[1]+' ('+g[4]+')',()=>((save.gear||[]).includes(g[0])?sellGear(g[0]):buyGear(g[0]))]);
  const sell=own.filter(i=>i!=cur).slice(0,4).map(i=>['Sell '+vList[i][0]+' +'+Math.round(vList[i][1]*.5),()=>sellVehicle(veh,i)]);
  return[...rows,...sell,['Back',()=>{market=false;sel=0}]]}
 if(shop){const rows=vList.map((q,i)=>[(cur==i?'● ':'')+(own.includes(i)?'Use ':'Buy ')+q[0]+'  '+(own.includes(i)?'':q[1]+' coins  ')+(veh=='plane'?'speed '+q[2]+', hull '+q[3]:'armor '+q[2]+', speed '+q[3]),()=>{if(!own.includes(i)){if(save.coins<q[1]){note='Not enough coins';return}save.coins-=q[1];own.push(i)}if(veh=='plane')save.plane=i;else save.tank=i;run=null;keep();note='Selected'}]);
  const pages=Math.ceil(rows.length/6),page=Math.min(pageN,pages-1);
  return[...rows.slice(page*6,page*6+6),...(pages>1?[['Page '+(page+1)+'/'+pages+'  (next)',()=>{pageN=(page+1)%pages;sel=0}]]:[]),['Market',()=>{market=true;sel=0}],['Back',()=>{shop=false;sel=0}]]}
 if(veh=='tank'){const d=save.tdone||(save.tdone=[]);let n=0;while([0,1,2].every(i=>d.includes(n*3+i)))n++;
  const back=save.last&&save.last.v=='tank'?[['Continue: tank battle '+(save.last.n+1),()=>startTank(save.last.n)]]:[];
  return[...back,...[0,1,2].map(i=>{const id=n*3+i;return[(d.includes(id)?'✓ ':'')+(id?MAPS[id%MAPS.length][0]+' battle '+(id+1):'Tutorial battle')+' (+'+(200+id*50)+')',()=>startTank(id)]}),['Tank shop',()=>{shop=true;sel=0;pageN=0}],['Market',()=>{market=true;sel=0}],['Music: '+(save.mute?'off':'on'),()=>save.mute=!save.mute],['Change vehicle',pick(null)],...extra,...res]}
 const set=setNo(),back=save.last&&save.last.v=='plane'?[['Continue: '+(save.last.n=='free'?'free fly':MIS[save.last.n%3]+' (set '+((save.last.n/3|0)+1)+')'),()=>start(save.last.n)]]:[];
 return[...back,...[0,1,2].map(i=>{const id=set*3+i;return[(save.done.includes(id)?'✓ ':'')+'Set '+(set+1)+': '+(id?MIS[i]:'Tutorial flight')+' (+'+(200+id*50)+')',()=>start(id)]}),['Free fly',()=>start('free')],
 ['War: '+ERA[save.era],()=>save.era=(save.era+1)%3],['Country: '+NATIONS[save.nation][0],()=>save.nation=(save.nation+1)%5],['Hangar shop',()=>{shop=true;sel=0;pageN=0}],['Market',()=>{market=true;sel=0}],
 ['Bots flying with you: '+(save.bots||0),()=>{save.bots=((save.bots||0)+1)%4;keep()}],['Music: '+(save.mute?'off':'on'),()=>save.mute=!save.mute],
 ['Change vehicle',pick(null)],...extra,...res]}
function draw(){const g=panelTex.image.getContext('2d');g.fillStyle='#14222e';g.fillRect(0,0,512,512);g.fillStyle='#e8e2d0';g.font='bold 40px Georgia';g.fillText('Endless War',24,52);g.font='24px sans-serif';g.fillText('Coins: '+save.coins+'   '+note,24,88);
 const list=items(),row=Math.min(37,372/list.length);list.forEach((it,i)=>{if(i==sel){g.fillStyle='#7a5a20';g.fillRect(12,104+i*row,488,row-2)}g.fillStyle='#e8e2d0';g.fillText(it[0],24,104+i*row+row*.72)});g.font='18px sans-serif';g.fillText('Stick up/down to choose, trigger to select',24,498);panelTex.needsUpdate=true}
function menu(msg=''){shop=false;market=false;mode='menu';note=msg;sel=0;panel.visible=true;draw()}

const shipSteel=noise('#7a828a',['#5c6269','#99a0a6','#454a50'],1,true,true);const skinFoe=std({map:camo,color:0xaa5544}),hull=std({map:shipSteel,color:0xb3bac0,metalness:.6,roughness:.5}),red=std({color:0xaa2222});
function foe(type='f'){const g=new T.Group();g.type=type;
 if(type=='s'){box(g,red,22,10,100,0,5);box(g,skinFoe,14,14,28,0,17);mesh(g,new T.CylinderGeometry(4,5,18,12),skinFoe,0,32,8);g.position.set((foes.length-1)*220,0,-1100);g.hp=g.full=10}
 else{const b=type=='b',body=foePlane(type,save.era,skinFoe);g.add(body);g.props=body.props;
  g.scale.setScalar(b?2.2:1.5);const a=R(7);g.position.set(b?R(900):Math.cos(a)*1200,b?260:220+R(150),b?-1600-Math.random()*500:Math.sin(a)*1200);g.hp=g.full=b?8:3}
 g.run=0;g.t=ships[Math.random()*ships.length|0];scene.add(g);g.mk=mark(type=='s'?'#ff9a20':'#ff3b30',true);foes.push(g)}
function ship(x,z){const g=WORLD.ship(new T.Group());g.position.set(x,0,z);g.hp=100;scene.add(g);ships.push(g)}
// Friendly bots that fly in formation with you and shoot at your targets.
function spawnWings(n){wings.forEach(w=>scene.remove(w));wings.length=0;if(!n)return;const m=std({map:camo,color:0x8ab8a0}),fwd=V(0,0,-1).applyQuaternion(rig.quaternion);
 for(let i=0;i<n;i++){const w=new T.Group(),body=foePlane('f',save.era,m);w.add(body);w.props=body.props||[];w.scale.setScalar(1.45);
  w.slot=i-(n-1)/2;w.hp=3;w.gun=1.2+i*.5;w.position.copy(rig.position).addScaledVector(fwd,-30).add(V(w.slot*16,0,0));scene.add(w);wings.push(w)}}
const glow=canvas(64,64,g=>{const r=g.createRadialGradient(32,32,2,32,32,32);r.addColorStop(0,'#fff');r.addColorStop(.4,'#ffa020');r.addColorStop(1,'#80100000');g.fillStyle=r;g.fillRect(0,0,64,64)});
function boom(pos,size){for(let i=0;i<30;i++){const smoke=i>18,s=new T.Sprite(new T.SpriteMaterial({map:glow,color:smoke?0x333333:0xffffff,blending:smoke?T.NormalBlending:T.AdditiveBlending,depthWrite:false,transparent:true}));s.position.copy(pos);s.v=V(R(size*4),R(size*4)+size,R(size*4));s.scale.setScalar(size);s.life=s.full=1+Math.random()*2;s.grow=size;scene.add(s);fx.push(s)}
 for(let i=0;i<15;i++){const d=box(scene,hull,size/6,size/10,size/4);d.position.copy(pos);d.v=V(R(size*5),Math.random()*size*3,R(size*5));d.life=3;fx.push(d)}const v=clamp(300/(1+pos.distanceTo(rig.position)),.15,1);sfx.boom(v);if(v>.3)buzz('both',v,120+v*250)}
const roundGeo=new T.BoxGeometry(.2,.2,6),roundMine=new T.MeshBasicMaterial({color:0xffe27a}),roundFoe=new T.MeshBasicMaterial({color:0xff4020});
function fire(pos,dir,mine){const m=mesh(scene,roundGeo,mine?roundMine:roundFoe);m.position.copy(pos);m.lookAt(pos.clone().add(dir));m.v=dir.clone().multiplyScalar(700+(mine?vel:0));m.life=2;m.mine=mine;shots.push(m)}

function start(kind){retry={v:'plane',n:kind};hideOwnTank();gy=PLANES[save.plane][4]=='f22'&&GLB.jet?7.35:6;pit.position.set(0,0,0);veh='plane';stall=false;
 for(const list of[ships,foes,shots,fx,wings]){list.forEach(o=>scene.remove(o));list.length=0}marks.forEach(drop);marks=[];
 run=kind;save.last={v:'plane',n:kind};keep();mode='fly';panel.visible=false;kills=0;wave=0;end=0;flying=false;air=false;vel=0;throttle=0;temp=20;hot=false;liftT=0;armed=true;
 level=kind=='free'?0:kind;need=kind===0?1:3+level%3+Math.floor(level/3);step=0;prog=0;tutMsg='';
 [,,speed,max]=PLANES[save.plane];speed*=[.7,1,1.25][save.era]*gain('speed');max=Math.round(max*gain('armor'));hp=max;rig.position.set(0,gy,2600);rig.quaternion.identity();cockpit();way=mark('#ffd21f');
 const dusk=kind!='free'&&level%3==2;sky.material.color.set(dusk?0xff9a70:0xffffff);scene.fog.color.set(dusk?0x8a5a58:0x9fc0d8);hemi.intensity=dusk?.5:.9;
 if(!start.built){start.built=1;WORLD.airbase(scene)}
if(kind!='free'){ship(0,0);ship(-180,150);ship(180,200)}
spawnWings(save.bots||0)}
function flip(w){w.on=!w.on;w.g.rotation.x=w.on?-.6:.6;sfx.click();flying=switches.every(x=>x.on)}

const PT=[['Flip all 3 red switches','Touch each one with your hand'],['Push the throttle up','Grip it and push forward'],['Pull the stick back','Grip it and pull toward you'],['Climb to 100 m','Keep pulling gently'],['Bank left or right','Tilt the stick sideways'],['Fire your guns','Hold grip on stick, pull trigger'],['Shoot down the target','Follow the red triangle'],['Fly back to the base','Follow the yellow triangle'],['Land on the runway','Lever low, level wings, touch gently'],['Stop on the runway','Pull the throttle all the way down']];
const TT=[['Flip all 3 red switches','Touch each one with your hand'],['Drive forward','Grip both levers and push'],['Turn the turret','Grip the left crank, spin clockwise'],['Fire the cannon','Pull the right trigger'],['Destroy the target tank','Left crank aims, right crank raises']];
function tutor(dt,roll,trig){
 if(veh=='tank'){
  if(step==0&&flying)step=1;else if(step==1&&Math.abs(vel)>4){if((prog+=dt)>1.5){step=2;prog=0}}else if(step==2&&T3.cranked>4)step=3;else if(step==3&&cool>0)step=4}
 else{
  if(step==0&&flying)step=1;else if(step==1&&(throttle>.75||air))step=2;else if(step==2&&air)step=3;else if(step==3&&rig.position.y>106)step=4;
  else if(step==4&&air&&Math.abs(roll)>.4){if((prog+=dt)>1.2){step=5;prog=0}}
  else if(step==5&&trig&&flying){step=6;foe('f');const f=foes[foes.length-1],d=V(0,0,-1).applyQuaternion(rig.quaternion);d.y=0;d.normalize();f.position.copy(rig.position).addScaledVector(d,450);f.position.y=Math.max(100,rig.position.y);f.dummy=true;f.hp=f.full=2}
  else if(step==6&&kills>=need)step=7;else if(step==7&&Math.hypot(rig.position.x-(onShip?CX:0),rig.position.z-2000)<900)step=8;else if(step==8&&!air&&kills>=need)step=9}
 const L=(veh=='tank'?TT:PT)[step],head='Tutorial '+(step+1)+'/'+(veh=='tank'?TT:PT).length+': '+L[0];
 const sub=veh!='tank'&&hot?'Engine hot! Ease the throttle back':L[1];
 if(!tutC){tutTex=canvas(1024,192,()=>{});tutC=mesh(rig,new T.PlaneGeometry(.64,.12),new T.MeshBasicMaterial({map:tutTex,transparent:true,depthTest:false,fog:false}),0,.36,-1);tutC.renderOrder=7}
 if(head+sub!=tutMsg){if(tutMsg){sfx.beep(660);thump(880,880,.18,.18,'triangle',.12)}tutMsg=head+sub;const g=tutTex.image.getContext('2d');g.clearRect(0,0,1024,192);g.fillStyle='#14222ed0';g.fillRect(0,0,1024,192);g.fillStyle='#ffd21f';g.font='bold 52px sans-serif';g.fillText(head,28,78);g.fillStyle='#fff';g.font='40px sans-serif';g.fillText(sub,28,146);tutTex.needsUpdate=true}
}
function puff(pos,col,size,life,up=8){if(fx.length>140)return;const p=new T.Sprite(new T.SpriteMaterial({map:glow,color:col,depthWrite:false,transparent:true}));p.position.copy(pos);p.v=V(R(4),up,R(4));p.scale.setScalar(size);p.life=p.full=life;p.grow=size;scene.add(p);fx.push(p)}
let payout=()=>Math.round((200+level*50+Math.round(100*clamp(hp/max,0,1)))*gain('pay')),VOL=['high','medium','low','off'];
const clock=new T.Clock();
function tick(){
 const dt=Math.min(clock.getDelta(),.05),press=k=>keys[k]&&!prevKeys[k];
 let turnL=0,pitch=(keys.ArrowDown||0)-(keys.ArrowUp||0),roll=(keys.ArrowRight||0)-(keys.ArrowLeft||0),th=(keys.KeyW||0)-(keys.KeyS||0),trig=!!keys.Space,nav=(press('ArrowDown')?1:0)-(press('ArrowUp')?1:0),ok=press('Enter'),back=press('Escape');crankTurn=[0,0];
 const s=ren.xr.getSession();if(s)for(const src of s.inputSources){const p=src.gamepad,h=hands.find(h=>h.side==src.handedness);if(!p||!h)continue;
  const b=i=>p.buttons[i]&&p.buttons[i].pressed,sq=b(1),ay=p.axes[3]||0,ax=p.axes[2]||0,at=h.grip.position;
  h.fingers.forEach(f=>f.rotation.x=sq?-1.4:b(0)?-.7:-.15);
  const tilt=Math.abs(ay)>.6?Math.sign(ay):0;if(tilt&&tilt!=h.tilt)nav=tilt;h.tilt=tilt;
  if(b(0)&&!h.trig)ok=true;h.trig=b(0);
  if(src.handedness=='right'){const a=b(4);if(a&&!h.a&&mode=='fly'&&veh=='tank')hatch=!hatch;h.a=a}
  if(src.handedness=='left'){h.since=b(3)?h.since||performance.now():0;const m=b(12)||h.since&&performance.now()-h.since>1200;if(m&&!h.m)back=true;h.m=m}
  if(!sq){if(h.hold&&h.hold.what=='track')trk[h.hold.i]=0;h.hold=null}else if(!h.hold&&!h.sq&&stickObj&&veh!='tank'){if(at.distanceTo(V(0,-.45,-.42))<.16)h.hold={what:'stick',from:at.clone()};else if(at.distanceTo(lever.localToWorld(V(0,.15,0)).applyMatrix4(rig.matrixWorld.clone().invert()))<.14)h.hold={what:'lever',z:at.z,th:throttle}}
  if(sq&&!h.hold&&!h.sq&&veh=='tank'&&T3.levers){const cy=T3.crankYaw&&T3.crankYaw.position,ce=T3.crankElev&&T3.crankElev.position,py=pit.position.y;
   if(cy&&at.distanceTo(V(cy.x,cy.y+py,cy.z))<.18)h.hold={what:'crank',i:0,ang:Math.atan2(at.y-(cy.y+py),at.x-cy.x)};
   else if(ce&&at.distanceTo(V(ce.x,ce.y+py,ce.z))<.18)h.hold={what:'crank',i:1,ang:Math.atan2(at.y-(ce.y+py),at.x-ce.x)};
   else{const i=at.x<0?0:1;if(at.distanceTo(V(i?.22:-.22,-.37+py,-.5))<.17)h.hold={what:'track',i,z:at.z}}}
  h.sq=sq;
  if(h.hold&&!h.was)buzz(src.handedness,.4,30);h.was=!!h.hold;
  if(h.hold&&h.hold.what=='crank'){const c=h.hold.i?T3.crankElev.position:T3.crankYaw.position,na=Math.atan2(at.y-(c.y+pit.position.y),at.x-c.x);let d=na-h.hold.ang;if(d>Math.PI)d-=Math.PI*2;if(d<-Math.PI)d+=Math.PI*2;h.hold.ang=na;if(Math.hypot(at.x-c.x,at.y-c.y-pit.position.y)<.025)d=0;crankTurn[h.hold.i]-=d;h.ratchet=(h.ratchet||0)+Math.abs(d);if(h.ratchet>.52){h.ratchet=0;sfx.clank();buzz(src.handedness,.35,22)}trig=trig||b(0)}
  else if(h.hold&&h.hold.what=='track'){trk[h.hold.i]=clamp((h.hold.z-at.z)*9,-1,1);if(src.handedness=='right'){trig=trig||b(0)}}
  else if(h.hold&&h.hold.what=='stick'){roll+=clamp((at.x-h.hold.from.x)*8,-1,1);pitch+=clamp((at.z-h.hold.from.z)*8,-1,1);trig=trig||b(0)}
  else if(h.hold)throttle=clamp(h.hold.th+(h.hold.z-at.z)*4,0,1);
  else if(src.handedness=='right'){if(veh!='tank'){roll+=ax;pitch+=ay}trig=trig||b(0)}else{th-=ay;if(veh=='tank')turnL=ax}
  if(mode=='fly')switches.forEach(w=>{const near=at.clone().add(V(0,0,-.07).applyQuaternion(h.grip.quaternion)).distanceTo(w.g.position)<.045;if(near&&w.near!==h&&w.t<=0){flip(w);w.t=.6;w.near=h;buzz(src.handedness,.7,45)}else if(!near&&w.near===h)w.near=null})}
 if(mode=='menu'){const n=items().length;if(nav){sel=(sel+nav+n)%n;draw()}if(ok){note='';const it=items();it[Math.min(sel,it.length-1)][1]();keep();if(mode=='menu')draw()}else if(back&&run!==null){mode='fly';panel.visible=false}}
 else{
  if(back)menu();
  switches.forEach((w,i)=>{w.t-=dt;if(press('Digit'+(i+1)))flip(w)});
  if(end>0){if((end-=dt)<=0){run=null;menu(note)}}
  else if(veh=='tank'){
   if(press('KeyH'))hatch=!hatch;
   const kYaw=((keys.ArrowRight||0)-(keys.ArrowLeft||0))*dt*5,kElev=((keys.ArrowUp||0)-(keys.ArrowDown||0))*dt*2.4;
   const dYaw=crankTurn[0]+kYaw,dElev=crankTurn[1]+kElev;
   T3.yawAng-=dYaw;T3.crankYaw.rotation.z=T3.yawAng;T3.elevAng-=dElev;T3.crankElev.rotation.z=T3.elevAng;
   if(step==2)T3.cranked+=Math.abs(dYaw);
   const aimRate=(dmg.Gunner>0?.4:1);rig.rotateY(-dYaw*aimRate*CRANK_GEAR);
   elev=clamp(elev+dElev*aimRate*.06,-.08,.15);cool-=dt;
   if(flying){
    drive(dt,(dmg.Engine>0||dmg.Driver>0?.4:1)*clamp(th+(trk[0]+trk[1])/2,-1,1),(dmg.Tracks>0?.35:1)*clamp((keys.KeyA?-1:keys.KeyD?1:turnL)+(trk[0]-trk[1])/2,-1,1));
    if(cool<=0&&trig){cool=T3.reload=TANKS[save.tank][4]*(dmg['Gun breech']>0?1.8:1)*(1-gear('reload'));rig.updateMatrixWorld();fire(rig.localToWorld(ownTank?V(0,-1.05,-8.5):V(0,-.3,-4.5)),V(0,Math.sin(elev),-Math.cos(elev)).applyQuaternion(rig.quaternion),true);sfx.cannon();buzz('both',1,220);T3.casing.position.set(.55,-.42,-.3);T3.casing.v=V(-.25,.5,.9)}}
   if(hp<=0){boom(rig.position.clone().add(V(0,0,-8).applyQuaternion(rig.quaternion)),10);end=4;note='Tank destroyed';say('crash')}
   else if(kills>=need){const pay=payout();save.coins+=pay;if(!save.tdone.includes(level))save.tdone.push(level);keep();end=4;note='Mission done +'+pay;say('done')}
  }
  else{
   throttle=clamp(throttle+th*dt*.5,0,1);const gas=flying?throttle:0;
   temp+=gas>.8?(gas-.8)*20*dt:clamp((flying?40+gas*50:20)-temp,-5*dt,5*dt);temp=Math.min(temp,160);
   if(temp>=120){if(!hot){sfx.beep(520);sfx.beep(390);buzz('both',.5,200)}hot=true}else if(temp<95)hot=false;
   if(hot&&temp>=120)hp-=2*dt;
   const power=hot?Math.min(gas,.5):gas;vel+=(power*speed-vel)*dt*(air?.35:power<.1?1.2:flying?.6:1.2);
   if(air&&!inSpace){const f0=V(0,0,-1).applyQuaternion(rig.quaternion),bank=Math.abs(V(1,0,0).applyQuaternion(rig.quaternion).y);vel=clamp(vel-(f0.y*40+bank*8)*dt,0,speed*1.3);
    if(!stall&&vel<speed*.3&&rig.position.y>12){stall=true;beepT=0}else if(stall&&vel>speed*.4)stall=false;
    if(stall){pitch*=.25;rig.position.y-=18*dt;if(f0.y>-.6)rig.rotateX(-.8*dt);rig.rotateZ(Math.sin(performance.now()/180)*.3*dt)}}else stall=false;
   if(air){rig.rotateX(clamp(pitch,-1,1)*dt*.9);rig.rotateZ(-clamp(roll,-1,1)*dt*1.6);rig.rotateOnWorldAxis(V(0,1,0),V(1,0,0).applyQuaternion(rig.quaternion).y*dt*.6);
    if(liftT>0){liftT-=dt;if(V(0,0,-1).applyQuaternion(rig.quaternion).y<.14)rig.rotateX(.14*dt)}}
   else{rig.rotateY(-clamp(roll,-1,1)*dt*.5);const f=V(0,0,-1).applyQuaternion(rig.quaternion),level0=new T.Quaternion().setFromAxisAngle(V(0,1,0),Math.atan2(-f.x,-f.z));
    rig.quaternion.slerp(level0,1-Math.exp(-4*dt));rig.position.y+=(gy-rig.position.y)*(1-Math.exp(-6*dt));
    if(pitch<.1)armed=true;
    if(armed&&flying&&pitch>.25&&vel>speed*.4&&throttle>.5){air=true;liftT=1.5;if(run!=='free')say('go')}}
   const fwd=V(0,0,-1).applyQuaternion(rig.quaternion);rig.position.addScaledVector(air?fwd:V(fwd.x,0,fwd.z).normalize(),vel*dt);
   if(liftT>0&&air)rig.position.y=Math.max(rig.position.y,gy);
   if(!air&&!onBase(rig.position))hp=0;
   if(!inSpace&&air&&rig.position.y<(onBase(rig.position)?gy:6)){const tilt=V(1,0,0).applyQuaternion(rig.quaternion).y;
    if(onBase(rig.position)&&fwd.y>-.25&&Math.abs(tilt)<.35&&vel<speed*.65){air=false;armed=false;sfx.touch();buzz('both',.7,110);say('land')}else hp=0}
   if(!inSpace&&ships.some(q=>q.parent&&Math.abs(rig.position.x-q.position.x)<13&&Math.abs(rig.position.z-q.position.z)<66&&rig.position.y<28))hp=0;
   if((cool-=dt)<0&&trig&&flying){cool=.1;rig.updateMatrixWorld();for(const x of[-.17,.17])fire(rig.localToWorld(V(x,-.27,-4)),fwd,true);sfx.gun();buzz('right',.45,35);buzz('left',.25,35)}
   if(!foes.includes(shooter))shooter=foes.find(x=>x.type=='f');
   for(const f of foes){if(f.space||f.type=='s'||f.type=='p')continue;f.props.forEach(p=>p.rotation.z+=dt*26);
    if(f.type=='b'){const t=ships.find(x=>x.parent);if(!t)continue;const to=t.position.clone().sub(f.position);to.y=0;f.bomb=(f.bomb||0)-dt;
     if(to.length()<120&&f.bomb<0){f.bomb=9;t.hp-=35;boom(t.position.clone().add(V(0,20,0)),12);if(t.hp<=0){boom(t.position,60);scene.remove(t);say('ship')}}
     if(to.length()>60||!f.dir)f.dir=to.normalize();f.lookAt(f.position.clone().sub(f.dir));f.position.addScaledVector(f.dir,45*dt);
     if(f.position.length()>2200)f.dir=V(-f.position.x,0,-f.position.z).normalize();continue}
    if(f.dummy){f.position.x+=Math.sin(performance.now()/900)*8*dt;f.lookAt(f.position.clone().add(V(0,0,1)));continue}
    const hunt=f===shooter&&air;
    if(!f.t||!f.t.parent)f.t=ships.find(x=>x.parent);if(!hunt&&!f.t)continue;
    const to=(hunt?rig.position:f.t.position).clone().sub(f.position),d=to.length();f.run-=dt;f.gun=(f.gun||0)-dt;if(d<(hunt?120:250)&&f.run<0)f.run=5;
    const aim=f.run>0?V(-to.x,d*.4,-to.z):to;aim.normalize();if(f.position.y<80)aim.y=Math.max(aim.y,.3);aim.y=clamp(aim.y,-.45,.45);aim.normalize();
    f.quaternion.rotateTowards(new T.Quaternion().setFromRotationMatrix(new T.Matrix4().lookAt(V(),aim,V(0,1,0))),.7*dt);
    const nose=V(0,0,-1).applyQuaternion(f.quaternion);f.position.addScaledVector(nose,(hunt?85:70)*dt);f.position.y=Math.max(f.position.y,30);
    if(f.run<0&&d<500&&f.gun<0&&nose.dot(to.normalize())>.97){f.gun=hunt?.5:.8;fire(f.position.clone().addScaledVector(nose,8),nose,false);shots[shots.length-1].aimed=hunt}}
   wingmen(dt);
   if(inSpace)spaceTick(dt,fwd);else{
   const alive=ships.filter(x=>x.parent).length,done=run!='free'&&kills>=need;
   if(hp<=0){boom(rig.position.clone().addScaledVector(fwd,12),14);end=4;note='You crashed';say('crash')}
   else if(run!='free'){const close=Math.hypot(rig.position.x,rig.position.z)<1500;
    if(done){if(!air&&vel<15){say('done');const pay=payout();save.coins+=pay;if(!save.done.includes(level))save.done.push(level);keep();end=4;note='Mission done +'+pay}}
    else if(!alive){end=4;note='Fleet lost'}
    else if(close&&!wave&&run!==0){wave=1;for(let i=kills;i<need;i++)foe(level%3==1?'b':level%3==2&&i<need-1?'s':'f')}}
   way.visible=run!='free'&&!(run===0&&step<7);way.arrow.visible=way.visible;track(way,done||run=='free'?V(onShip?CX:0,gy,2000):V(0,30,0));if(run===0&&step<7)way.arrow.visible=false;if(run=='free'||(!done&&Math.hypot(rig.position.x,rig.position.z)<800))way.visible=way.arrow.visible=false;
   foes.forEach(f=>track(f.mk,f.position));
   }
  }
  if(run===0&&end<=0)tutor(dt,roll,trig);
  for(const f of foes)if(f.hp<=f.full/2&&(f.smoke=(f.smoke||0)-dt)<0){f.smoke=.15;puff(f.position.clone().add(V(0,veh=='tank'?5:1,0)),0x222222,veh=='tank'?3:6,1.4)}
  for(const b of[...shots]){const from=b.position.clone();b.position.addScaledVector(b.v,dt);b.life-=dt;let hit=b.life<0;
   if(b.mine){for(const f of foes)if(!hit&&near(f.type=='t'?f.position.clone().add(V(0,2.5,0)):f.type=='s'?f.position.clone().add(V(0,14,0)):f.position,from,b.position)<(f.rad||(f.type=='t'?7:f.type=='s'?30:f.type=='b'?20:12))){hit=true;f.hp-=.5*gain('damage');thump(1100,800,.07,.3,'triangle');buzz('right',.3,30);if(f.type=='t')strike(f,from,b);f.mk.set(Math.max(0,f.hp/f.full));if(f.hp<=0){drop(f.mk);marks.splice(marks.indexOf(f.mk),1);boom(f.position,f.type=='f'?14:f.type=='t'?8:35);say('kill');scene.remove(f);foes.splice(foes.indexOf(f),1);kills++;save.coins+=10;keep()}}}
   else{for(const q of ships){const o=b.position.clone().sub(q.position);if(!hit&&q.parent&&Math.abs(o.x)<15&&Math.abs(o.z)<65&&o.y<40){hit=true;if((q.hp-=4)<=0){boom(q.position,60);scene.remove(q);say('ship')}}}
    if(!hit&&b.aimed&&near(rig.position,from,b.position)<7){hit=true;hp-=veh=='tank'?15:5;if(veh=='tank')struck(b);sfx.clang(),shake=.35,buzz('both',1,veh=='tank'?200:110)}
   if(!hit&&b.aimed)for(const w of wings)if(!hit&&near(w.position,from,b.position)<11){hit=true;w.hp--;puff(w.position,0x222222,4,1);if(w.hp<=0){boom(w.position,9);scene.remove(w);wings.splice(wings.indexOf(w),1);note='Wingman down'}}}
   if(!hit&&veh=='tank'&&blocks.some(([x,z,r])=>near(V(x,b.position.y,z),from,b.position)<r-3)){hit=true;puff(b.position,0x8a7a66,5,.8)}
   const floor=veh=='tank'?4:onBase(b.position)?4.3:1;if(!hit&&b.position.y<floor){hit=true;puff(V(b.position.x,floor+1,b.position.z),veh=='tank'?0x8a7a66:0xeaf6ff,4,.7,14)}
   if(hit){scene.remove(b);shots.splice(shots.indexOf(b),1)}}
  for(const o of[...fx]){o.life-=dt;o.position.addScaledVector(o.v,dt);if(o.isSprite){o.scale.addScalar(o.grow*dt);o.material.opacity=Math.max(0,o.life/o.full)}else{o.v.y-=20*dt;o.rotation.x+=dt*4}if(o.life<0){scene.remove(o);fx.splice(fx.indexOf(o),1)}}
  if(veh=='tank'){const load=clamp(1-cool/T3.reload,0,1),kick=Math.max(0,cool-T3.reload+.3)/.3,c=T3.casing;
   T3.levers.forEach((l,i)=>l.rotation.x=-clamp(trk[i]||th,-1,1)*.35);
   T3.breech.position.z=-.55+kick*.22;T3.gun.position.z=-.95+kick*.25;T3.gun.rotation.x=elev;if(ownTank){ownTank.gun.rotation.x=-elev;ownTank.gun.position.z=ownTank.rest-kick*.35;ownTank.base.position.set(rig.position.x,4,rig.position.z);ownTank.base.rotation.y=hd+Math.PI}T3.sight.position.y=Math.tan(elev)*.88;T3.flash.visible=cool>T3.reload-.12;for(const k in dmg)dmg[k]-=dt;if(flying)T3.fan.rotation.z+=dt*(12+Math.abs(vel));T3.blaze.visible=dmg.Engine>0;T3.blaze.scale.setScalar(.3+Math.random()*.15);
   T3.shell.position.set(.78-.23*load,-.75+.33*load+Math.sin(load*3.14)*.12,.05-.38*load);T3.shell.visible=cool>0&&load<.95;
   if(c.v){c.v.y-=2.5*dt;c.position.addScaledVector(c.v,dt);if(c.position.y<-1){c.position.y=-.97;c.v=null}}
   pit.position.set(Math.sin(performance.now()/15)*(.008*kick+.02*shake),hatch?-.75:0,0);
   needles[0].rotation.z=2.36-Math.abs(vel)/TANKS[save.tank][3]*4.72;needles[1].rotation.z=2.36-(flying?.25+Math.abs(vel)/30:0)*4.72;
   const t=[end>0?note:!flying?'Switches '+switches.filter(w=>w.on).length+'/3':'Tanks '+kills+'/'+need,(hp<max*.3?'LOW ARMOR ':'Armor ')+Math.max(0,hp|0),Object.keys(dmg).find(k=>dmg[k]>0)?'Fix: '+Object.keys(dmg).find(k=>dmg[k]>0):cool>0?'Loading...':'Cannon ready','Coins '+save.coins];dashCtx.fillStyle='#e9dcb8';dashCtx.fillRect(0,0,256,256);dashCtx.fillStyle='#2b2016';dashCtx.font='bold 25px Georgia';t.forEach((l,i)=>dashCtx.fillText(l,10,48+i*55));dashTex.needsUpdate=true}else{
  pit.position.x=Math.sin(performance.now()/12)*.02*shake;for(const f of flashes){f.visible=cool>.05;f.scale.setScalar(.08+Math.random()*.06)}
  lever.position.z=-.4;lever.rotation.x=-(throttle-.65)*1.6;stickObj.rotation.set(clamp(pitch,-1,1)*.3,0,-clamp(roll,-1,1)*.3);
  const dial=(n,v)=>needles[n].rotation.z=2.36-clamp(v,0,8)*.59;dial(0,temp/20);dial(1,vel*3.6/200);dial(2,(rig.position.y-gy)/100);if(prop&&vel>1)prop.rotation.z-=dt*(4+vel*.3);if(ownJet)ownJet.gear.visible=!(ownJet.doors.visible=rig.position.y>60);
  const done=run!='free'&&kills>=need,lines=[end>0?note:(radioT-=dt)>0?radio.slice(0,20):stall?'STALL! Nose down':hot?'ENGINE HOT: slow down':!flying&&!(done&&!air)?'Switches on: '+switches.filter(w=>w.on).length+'/3':!air?(done?'Stop on runway':'Throttle up, pull back'):run=='free'?'Free fly':done?'Land at base':inSpace?'Destroy the enemy':'Fly to the fleet',run=='free'?'':'Targets '+kills+'/'+need,inSpace?(station?'Station '+Math.max(0,stationHp)+'%':'Deep space'):'Ships '+ships.filter(x=>x.parent).length,(hp<max*.3?'LOW HULL ':'Hull ')+Math.max(0,hp|0)+'/'+max,'Coins '+save.coins];
  dashCtx.fillStyle='#e9dcb8';dashCtx.fillRect(0,0,256,256);dashCtx.fillStyle='#2b2016';dashCtx.font='bold 23px Georgia';lines.forEach((l,i)=>dashCtx.fillText(l,10,40+i*46));dashTex.needsUpdate=true;}
 }
 if(tutC)tutC.visible=run===0&&mode=='fly'&&end<=0;
 shake=Math.max(0,shake-dt);
 cardT-=dt;if(card)card.visible=cardT>0&&mode=='fly';
 music();const wantKey=mode=='menu'&&shop?veh+Math.min(sel,2):'';if(wantKey!=modelKey){if(model)rig.remove(model);model=null;modelKey=wantKey;if(wantKey){const real=veh=='tank'&&tankModel(true,TANKS[Math.min(sel,2)][6]);if(real){model=new T.Group();real.root.position.y=-1.5;model.add(real.root);model.scale.setScalar([1,.85,1.2][Math.min(sel,2)])}else if(veh=='tank'){const q=TANKS[Math.min(sel,2)],m=std({map:metal,color:q[6]}),k=q[0]=='Heavy'?1.3:q[0]=='Scout'?.8:1;model=new T.Group();box(model,m,6*k,2,8*k,0,0,0);box(model,m,3.6*k,1.6*k,4,0,1.8,0);tube(model,m,.25*k,.25*k,5,0,1.8,-4);for(const x of[-3.4,3.4])box(model,std({color:0x222222}),1.2*k,1.6,9*k,x*k,-1,0)}else model=mini(Math.min(sel,2));model.scale.multiplyScalar(.035);model.position.set(.62,.05,-1);rig.add(model)}}if(model)model.rotation.set(.35,performance.now()/1200,0);
 if(engine){const live=mode=='fly'&&end<=0,on=flying&&live,f=veh=='tank'?32+Math.abs(vel)*1.3:42+throttle*70,now=performance.now();
  engine.frequency.value=f;engine2.frequency.value=f*.503;engineGain.gain.value=on?.11+(veh=='tank'?.04*Math.sin(now/45):throttle*.07+.015*Math.sin(now/30)):0;
  windGain.gain.value=live&&veh=='plane'?Math.min(.22,Math.abs(vel)/900):0;
  if(live){lowT-=dt;if(flying&&hp<max*.3&&lowT<=0){lowT=1.2;sfx.beep(330);sfx.beep(247)}beepT-=dt;rollT-=dt;clankT-=dt;gearT-=dt;
   if(veh=='plane'&&stall&&beepT<=0){beepT=.35;sfx.beep(880);buzz('both',.6,90)}
   else if(veh=='plane'&&hot&&beepT<=0){beepT=1;sfx.beep(440);buzz('left',.35,80)}
   if(veh=='plane'&&!air&&vel>10&&rollT<=0){rollT=.14;burst('lowpass',180,.12,.3);buzz('both',.1,30)}
   else if(veh=='plane'&&air&&on&&throttle>.85&&rollT<=0){rollT=.12;buzz('left',.12,40)}
   if(veh=='tank'&&on&&Math.abs(vel)>2&&clankT<=0){clankT=clamp(3/Math.abs(vel),.1,.5);sfx.clank();buzz('both',.15,30)}
   else if(veh=='tank'&&on&&gearT<=0){gearT=.2;buzz('both',.05,30)}}}
 sky.position.copy(rig.position);for(const q of ships)if(q.radar)q.radar.rotation.y+=dt*1.6;water.offset.x+=dt*.004;prevKeys=Object.assign({},keys);rig.updateMatrixWorld();ren.render(scene,cam);
}
function boot(){ac=new(window.AudioContext||window.webkitAudioContext)();engine=ac.createOscillator();engine.type='sawtooth';engineGain=ac.createGain();engineGain.gain.value=0;const l=ac.createBiquadFilter();l.frequency.value=300;engine2=ac.createOscillator();engine2.type='square';bus=ac.createDynamicsCompressor();master=ac.createGain();master.gain.value=[1,.6,.3,0][save.vol||0];master.connect(ac.destination);bus.connect(master);engine.connect(l);engine2.connect(l);l.connect(engineGain).connect(bus);engine.start();engine2.start();
 hiss=ac.createBuffer(1,ac.sampleRate*4,ac.sampleRate);const n=hiss.getChannelData(0);for(let i=0;i<n.length;i++)n[i]=Math.random()*2-1;
 const w=ac.createBufferSource(),wf=ac.createBiquadFilter();w.buffer=hiss;w.loop=true;wf.type='bandpass';wf.frequency.value=600;windGain=ac.createGain();windGain.gain.value=0;w.connect(wf).connect(windGain).connect(bus);w.start();if(ac.resume)ac.resume();
 $('m').style.display='none';cockpit();rig.position.set(0,250,600);menu();ren.setAnimationLoop(tick)}
$('flat').onclick=boot;
window.hasSave=()=>!!save.last;
window.continueSave=()=>{const l=save.last;if(!l)return;if(!ac)boot();l.v=='tank'?startTank(l.n):start(l.n)};
$('vr').onclick=async()=>{try{const s=await navigator.xr.requestSession('immersive-vr');ren.xr.setReferenceSpaceType('local');await ren.xr.setSession(s);s.onend=()=>location.reload();boot()}
 catch(e){$('h').textContent='VR did not start: '+e.name+': '+e.message}};
onkeydown=e=>keys[e.code]=1;onkeyup=e=>keys[e.code]=0;
