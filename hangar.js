// Update 1, round 1: walkable base, tabbed boards, mission map, display aircraft, smart wingmen.
const HUB=V(-20000,100,0),FLOOR=-1.5,TABS=['Campaign','Shop','Settings','Multiplayer'];
let hub,boards=[],tab=0,hov=-1,pin=-1,inHub=false,saved=null,show,showKey='',vh=V(),hubSel=0,laser,trigWas=[false,false],palm=[null,null],moveMode='arms';
try{moveMode=localStorage.endlessMove||'arms'}catch(e){}
const THEATRE=[['Western Front','Flanders','Eastern Front','German Front','Italian Front'],['Pacific','English Channel','Stalingrad','North Africa','Mediterranean'],['Arctic Line','North Sea','Siberia','Central Europe','Alpine Front']];
function list(){
 if(!veh){tab=0;shop=false;return items()}
 if(tab==3)return[['Create a session (coming in round 4)',()=>{}],['Browse sessions (coming in round 4)',()=>{}]];
 shop=tab==1;if(tab!=1)market=false;const all=items();
 if(tab==1)return all.filter(r=>market||r[0]!='Back');
 const set=r=>/^(Music|Effects|Change vehicle)/.test(r[0]);
 if(tab==2)return[...all.filter(set),['Move: '+(moveMode=='arms'?'arms (gorilla style)':'joystick'),()=>{moveMode=moveMode=='arms'?'stick':'arms';try{localStorage.endlessMove=moveMode}catch(e){}}]];
 return all.filter(r=>!set(r)&&!/^(Hangar shop|Tank shop|Market)/.test(r[0])).map(r=>r[0]=='Resume'?['Resume',()=>{leave(true);mode='fly'}]:r)}
function makeBoard(x,z,ry){const g=new T.Group();g.position.set(x,0,z);g.rotation.y=ry;hub.add(g);const wood=std({color:0x4a3526,metalness:0});
 box(g,wood,1.72,1.22,.06,0,0,-.04);for(const s of[-.75,.75])box(g,wood,.08,1.5,.08,s,-.75,-.06);
 const t=canvas(1024,704,()=>{});t.generateMipmaps=false;t.minFilter=T.LinearFilter;const m=mesh(g,new T.PlaneGeometry(1.6,1.1),new T.MeshBasicMaterial({map:t,fog:false}));boards.push({m,t,g:t.image.getContext('2d')})}
function paint(){const[a,b]=boards,g=a.g,rows=list(),h=Math.min(62,500/rows.length);
 g.fillStyle='#e8d8bc';g.fillRect(0,0,1024,704);g.textAlign='center';g.font='bold 34px Georgia';
 TABS.forEach((n,i)=>{g.fillStyle=i==tab?'#2f8a4a':'#1f4a32';g.fillRect(12+i*252,14,244,70);g.fillStyle='#fff';g.fillText(n,134+i*252,60)});
 g.textAlign='left';g.font='30px Georgia';rows.forEach((r,i)=>{if(i==hubSel){g.fillStyle='#c9a85a';g.fillRect(16,104+i*h,992,h-4)}g.fillStyle='#2b2016';g.fillText(r[0],30,104+i*h+h*.68)});
 g.fillText('Funds '+save.coins+'   '+note,30,676);a.t.needsUpdate=true;
 const q=b.g,era=save.era,nat=save.nation;q.fillStyle=['#a9c3bd','#9fbfc4','#24384a'][era];q.fillRect(0,0,1024,704);
 // schematic theatre: the coastline depends on the war and the country
 let n=era*5+nat+2;const rnd=()=>(n=(n*73+41)%997)/997;q.fillStyle=['#e6d9bd','#c9c49a','#566a55'][era];
 for(let k=0;k<4;k++){const cx=150+rnd()*720,cy=170+rnd()*420;q.beginPath();for(let i=0;i<14;i++){const an=i*.449,r=90+rnd()*150;q.lineTo(cx+Math.cos(an)*r,cy+Math.sin(an)*r)}q.fill()}
 q.fillStyle='#fff';q.fillRect(20,20,740,70);q.fillStyle='#6a2f22';q.font='bold 36px Georgia';q.textAlign='left';q.fillText(THEATRE[era][nat]+' - '+ERA[era]+' - '+NATIONS[nat][0],36,68);
 q.textAlign='center';pins().forEach((p,i)=>{q.fillStyle=i==pin?'#ffd21f':'#b3261e';q.beginPath();q.arc(p.x,p.y,44,0,7);q.fill();q.fillStyle=i==pin?'#000':'#fff';q.font='bold 40px Georgia';q.fillText(i+1,p.x,p.y+14);q.fillStyle='#000';q.font='bold 24px Georgia';q.fillText(p.name,p.x,p.y+76)});b.t.needsUpdate=true}
function pins(){if(!veh)return[];const d=veh=='tank'?save.tdone||[]:save.done;let s=0;while([0,1,2].every(i=>d.includes(s*3+i)))s++;
 return[0,1,2].map(i=>({x:220+i*290,y:[480,260,440][(i+save.nation)%3],name:veh=='tank'?'Tank battle':i||s?MIS[i]:'Tutorial',go:()=>veh=='tank'?startTank(s*3+i):start(s*3+i)}))}
function engineStand(jet){const g=new T.Group(),steel=std({map:metal,color:0x9aa0a6,metalness:.8}),dark=std({color:0x22252a}),brass=std({color:0xb89650,metalness:.8});
 box(g,dark,1,.1,1.3,0,.05,0);for(const x of[-.35,.35])box(g,dark,.08,.6,.08,x,.4,0);
 const e=new T.Group();e.position.y=.95;g.add(e);
 if(jet){tube(e,steel,.3,.3,1.3,0,0,0);for(let i=0;i<5;i++)mesh(e,new T.TorusGeometry(.31,.025,8,24),brass,0,0,-.5+i*.25);tube(e,dark,.22,.16,.4,0,0,.8);for(let i=0;i<12;i++)box(e,dark,.04,.52,.02,0,0,-.66).rotation.z=i*.26}
 else{tube(e,steel,.2,.2,.45,0,0,0);for(let i=0;i<9;i++){const c=new T.Group();c.rotation.z=i*.698;e.add(c);for(let k=0;k<5;k++)mesh(c,new T.CylinderGeometry(.09,.09,.025,12),steel,0,.24+k*.05,0);mesh(c,new T.SphereGeometry(.07),dark,0,.5,0)}mesh(e,new T.SphereGeometry(.09),brass,0,0,-.28)}
 return g}
const made={};
function display(i){const key=veh+i+save.nation;if(key==showKey)return;showKey=key;if(show)show.visible=false;show=made[key];if(show){show.visible=true;return}
 show=made[key]=new T.Group();hub.add(show);if(!veh)return;
 let o;if(veh=='tank'){const real=tankModel(true,TANKS[i][6]);o=real?real.root:new T.Group()}else o=mini(i);
 const bb=new T.Box3().setFromObject(o),z=bb.getSize(V()),k=6/Math.max(z.x,z.z,1),c=bb.getCenter(V()),w=new T.Group();o.position.sub(c);w.add(o);w.scale.setScalar(k);w.position.set(0,FLOOR+z.y*k/2+.35,0);
 const turn=new T.Group();turn.position.set(-4.5,0,-6);turn.rotation.y=2.5;turn.add(w);show.add(turn);
 const e=engineStand(veh=='tank'?false:['jet','f22'].includes(PLANES[i][4]));e.position.set(-2.3,FLOOR,-2.6);show.add(e)}
function buildHub(){hub=new T.Group();hub.position.copy(HUB);scene.add(hub);
 const dirt=std({map:noise('#6a5842',['#4a3c2c','#83705a','#55622f'],24),metalness:0,roughness:1});mesh(hub,new T.PlaneGeometry(80,80),dirt,0,FLOOR,0).rotation.x=-Math.PI/2;
 const wall=std({map:metal,color:0x77807a}),roof=std({color:0x4a5048});
 for(const[x,z]of[[-14,-20],[2,-24],[17,-16]]){box(hub,wall,10,4,7,x,FLOOR+2,z);box(hub,roof,10.6,.5,7.6,x,FLOOR+4.2,z);box(hub,std({color:0x1b1d1c}),4,3,.1,x,FLOOR+1.5,z+3.55)}
 for(const x of[-9,11])for(const z of[-9,-8]){box(hub,std({color:0x3a2c20}),.3,7,.3,x+(z+8.5)*3,FLOOR+3.5,z)}
 for(const x of[-9,11])box(hub,std({color:0x3a2c20}),3.6,1.6,1.6,x,FLOOR+7.5,-8.5);
 makeBoard(0,-2.2,0);makeBoard(1.95,-1.5,-.65);
 laser=box(hub,new T.MeshBasicMaterial({color:0xbfe8ff}),.006,.006,1,0,0,0);boards.forEach(b=>b.m.updateMatrixWorld())}
function enter(){if(!hub)buildHub();inHub=true;saved=run!==null?{p:rig.position.clone(),q:rig.quaternion.clone()}:null;rig.position.copy(HUB);rig.quaternion.identity();vh.set(0,0,0);palm=[null,null];hub.visible=true;hubSel=0;trigWas=[true,true]}
function leave(resume){inHub=false;hub.visible=false;pit.visible=true;if(resume&&saved){rig.position.copy(saved.p);rig.quaternion.copy(saved.q)}}
function pick(a){note='';a();keep();if(mode!='menu'){if(inHub)leave(false)}else paint()}
function hubTick(){const dt=Math.min(clock.getDelta(),.05);if(!inHub)enter();
 pit.visible=panel.visible=false;if(tutC)tutC.visible=false;if(card)card.visible=false;if(model){rig.remove(model);model=null;modelKey=''}for(const m of marks)m.arrow.visible=false;
 if(engine)engineGain.gain.value=windGain.gain.value=0;
 const s=ren.xr.getSession(),press=k=>keys[k]&&!prevKeys[k],head=ren.xr.isPresenting?cam.position:V();let mx=(keys.KeyD||0)-(keys.KeyA||0),mz=(keys.KeyS||0)-(keys.KeyW||0),aimed=false;
 hov=pin=-1;laser.visible=false;rig.updateMatrixWorld();
 if(s)for(const src of s.inputSources){const h=hands.find(h=>h.side==src.handedness),p=src.gamepad;if(!p||!h)continue;const i=src.handedness=='left'?0:1,at=h.grip.position,b=n=>!!(p.buttons[n]&&p.buttons[n].pressed);
  h.fingers.forEach(f=>f.rotation.x=b(1)?-1.4:-.15);
  if(moveMode=='arms'){if(at.y<-.65){if(palm[i]){const d=palm[i].clone().sub(at);d.y=0;d.multiplyScalar(2);rig.position.add(d);vh.copy(d).multiplyScalar(1/Math.max(dt,.01))}else buzz(src.handedness,.3,25);palm[i]=at.clone()}else palm[i]=null}
  else if(i==0){mx+=p.axes[2]||0;mz+=p.axes[3]||0}
  // point at a board and pull the trigger
  const from=at.clone().add(rig.position).sub(HUB),dir=V(0,-.35,-1).normalize().applyQuaternion(h.grip.quaternion);let hit=null;
  boards.forEach((bd,n)=>{const g=bd.m.parent,inv=g.quaternion.clone().invert(),o=from.clone().sub(g.position).applyQuaternion(inv),d=dir.clone().applyQuaternion(inv),t=-o.z/d.z;if(d.z<0&&t>0&&(!hit||t<hit.t)){const u=(o.x+d.x*t)/1.6+.5,v=.5-(o.y+d.y*t)/1.1;if(u>=0&&u<=1&&v>=0&&v<=1)hit={n,t,x:u*1024,y:v*704}}});
  const trig=b(0),click=trig&&!trigWas[i];trigWas[i]=trig;
  if(hit&&(!aimed||click)){aimed=true;laser.visible=true;laser.scale.z=hit.t;laser.position.copy(from).addScaledVector(dir,hit.t/2);laser.lookAt(from.clone().add(HUB));
   if(hit.n==0){const rows=list(),r=Math.floor((hit.y-104)/Math.min(62,500/rows.length));if(hit.y<90){if(click){tab=clamp(Math.floor((hit.x-12)/252),0,3);hubSel=0;market=false}}else if(r>=0&&r<rows.length){hov=hubSel=r;if(click)pick(rows[r][1])}}
   else pins().forEach((q,k)=>{if(Math.hypot(hit.x-q.x,hit.y-q.y)<60){pin=k;if(click)pick(q.go)}});
   if(click)buzz(src.handedness,.5,30)}}
 if(mode!='menu')return;
 if(press('ArrowRight')||press('ArrowLeft')){tab=(tab+(keys.ArrowRight?1:3))%4;hubSel=0}
 const rows=list();if(press('ArrowDown'))hubSel=(hubSel+1)%rows.length;if(press('ArrowUp'))hubSel=(hubSel+rows.length-1)%rows.length;
 if(press('Enter')&&rows[hubSel])pick(rows[hubSel][1]);if(press('Escape')&&saved){leave(true);mode='fly'}
 prevKeys=Object.assign({},keys);if(mode!='menu')return;
 if(Math.hypot(mx,mz)>.2){const d=V(mx,0,mz).applyQuaternion(cam.quaternion);d.y=0;rig.position.addScaledVector(d.normalize(),2.5*dt)}
 else if(!palm[0]&&!palm[1]){rig.position.addScaledVector(vh,dt);vh.multiplyScalar(Math.max(0,1-4*dt))}
 rig.position.x=clamp(rig.position.x,HUB.x-15,HUB.x+15);rig.position.z=clamp(rig.position.z,HUB.z-12,HUB.z+15);
 const m=/(?:Use|Buy) (.+?)  /.exec(hov>=0&&tab==1?list()[hubSel][0]:''),V_=veh=='tank'?TANKS:PLANES,found=m?V_.findIndex(q=>q[0]==m[1]):-1;
 display(found>=0?found:veh=='tank'?save.tank:save.plane);paint();music();sky.position.copy(rig.position);ren.render(scene,cam)}
// Wingmen choose their own targets, attack, break away, dodge and come back to you.
function wingmen(dt){const taken=new Set(),air=foes.filter(f=>f.type!='s');
 for(const w of wings){w.gun-=dt;w.evade=(w.evade||0)-dt;if(w.hp<(w.was||3))w.evade=2.5;w.was=w.hp;
  const score=f=>f.position.distanceTo(w.position)-(f===shooter?900:0)-(f.type=='b'?400:0)+(taken.has(f)?700:0);
  const far=w.position.distanceTo(rig.position)>1600,t=far?null:air.slice().sort((a,b)=>score(a)-score(b))[0];if(t)taken.add(t);
  const goal=t?t.position.clone():rig.position.clone().add(V(w.slot*40,8,-60).applyQuaternion(rig.quaternion)),to=goal.sub(w.position),d=to.length();to.normalize();
  if(t&&d<110)w.evade=Math.max(w.evade,1.8);
  const aim=w.evade>0?V(-to.z*(w.slot<0?-1:1),.35,to.x*(w.slot<0?-1:1)).normalize():to.clone();if(w.position.y<60)aim.y=.5;aim.normalize();
  w.quaternion.rotateTowards(new T.Quaternion().setFromRotationMatrix(new T.Matrix4().lookAt(V(),aim,V(0,1,0))),(w.evade>0?1.4:1.1)*dt);
  const nose=V(0,0,-1).applyQuaternion(w.quaternion),pace=t?95:clamp(d*.8,45,speed*1.1);w.position.addScaledVector(nose,pace*dt);w.position.y=Math.max(30,w.position.y);
  w.props.forEach(p=>p.rotation.z+=dt*26);
  if(t&&w.evade<=0&&w.gun<0&&d<600&&nose.dot(to)>.97){w.gun=.7+Math.random();fire(w.position.clone().addScaledVector(nose,10),nose,true)}}}
const boot0=boot;
boot=function(){boot0();ren.setAnimationLoop(()=>mode=='menu'?hubTick():(inHub&&leave(false),tick()))};
$('flat').onclick=boot;
