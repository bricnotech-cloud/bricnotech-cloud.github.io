// Space update: six missions, opened from the normal Campaign board.
const SO=V(0,30000,0),SPACE=[ // name, briefing, fighters, gunships, capital ships, mothership
 ['Launch Window','Raiders are waiting above Earth. Clear them out.',3,0,0,0],
 ['Moon Patrol','Enemy scouts are hiding near the Moon.',5,0,0,0],
 ['Asteroid Belt','Hunt them through the rocks. Do not hit any.',6,0,0,0],
 ['Save the Station','Gunships are heading for our station.',2,3,0,0],
 ['Star Fleet','Destroy both enemy cruisers.',3,0,2,0],
 ['The Mothership','Destroy the mothership and end WW4.',5,0,0,1]];
const spaceN=k=>typeof k=='string'&&k.startsWith('sp')?+k.slice(2):-1;
let spaceMenu=false,sm=-1,sky_,rocks=[],station,stationHp=0,spawned=false,painted=false,card_;
function spaceScene(i){if(sky_)scene.remove(sky_);sky_=new T.Group();scene.add(sky_);rocks=[];station=null;
 const p=[];for(let k=0;k<1500;k++){const v=V(R(2),R(2),R(2)).normalize().multiplyScalar(11000);p.push(v.x,v.y,v.z)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));const st=new T.Points(g,new T.PointsMaterial({color:0xffffff,size:2,sizeAttenuation:false,fog:false}));st.frustumCulled=false;sky_.add(st);sky_.stars=st;
 const ball=(r,tex,x,y,z)=>mesh(sky_,new T.SphereGeometry(r,48,32),new T.MeshStandardMaterial({map:tex,roughness:1,fog:false}),SO.x+x,SO.y+y,SO.z+z);
 ball(2600,noise('#1d5a9e',['#3f7a42','#ffffffaa','#8a7a50'],2),-2500,-4200,-5000);
 ball(i==1?900:300,noise('#9a9a98',['#77777a','#bcbcb8'],3),i==1?1500:3500,i==1?-200:1500,-4000);
 const rock=std({color:0x6b6058,roughness:1,metalness:0,flatShading:true});
 if(i==2)for(let k=0;k<70;k++){const r=15+Math.random()*50,v=V(R(2600),R(700),R(2600)).add(SO);if(v.distanceTo(V(0,0,1800).add(SO))<400)continue;mesh(sky_,new T.DodecahedronGeometry(r),rock,v.x,v.y,v.z).rotation.set(R(6),R(6),0);rocks.push([v,r])}
 if(i==3){station=new T.Group();station.position.copy(SO);sky_.add(station);const m=std({map:metal,color:0xc8ccd4});mesh(station,new T.TorusGeometry(90,14,12,40),m).rotation.x=Math.PI/2;tube(station,m,16,16,150,0,0,0).rotation.x=0;box(station,m,180,5,8,0,0,0);box(station,m,8,5,180,0,0,0);stationHp=100}}
function alien(type,i){const g=new T.Group();g.type=type;g.space=true;g.props=[];const m=std({map:metal,color:type=='f'?0x8a4a4a:0x5a4a66}),lit=new T.MeshBasicMaterial({color:0x7affc0});
 let a=Math.random()*6.283,pos=V(Math.cos(a)*700,R(300),Math.sin(a)*700);
 if(type=='f'){tube(g,m,.3,1.2,8,0,0,0);box(g,m,9,.2,2,0,0,2);for(const x of[-4.5,4.5])box(g,m,.3,2,3,x,0,2);mesh(g,new T.SphereGeometry(.7),lit,0,.6,0);g.scale.setScalar(1.6);g.hp=3}
 else if(type=='b'){box(g,m,14,7,22,0,0,0);for(const x of[-11,11]){box(g,m,6,3,14,x,0,3);mesh(g,new T.SphereGeometry(1.6),lit,x,0,10.5)}g.hp=8;g.rad=20;pos=V((i-1)*300,80,-1400)}
 else{const big=type=='m';if(big){const d=mesh(g,new T.SphereGeometry(110,32,20),m);d.scale.y=.3;mesh(g,new T.TorusGeometry(115,6,8,48),lit).rotation.x=Math.PI/2;mesh(g,new T.SphereGeometry(35),lit,0,28,0)}
  else{box(g,m,30,20,140,0,0,0);box(g,m,16,18,30,0,18,30);for(let z=-55;z<60;z+=22)box(g,lit,31,1.5,6,0,0,z)}
  g.hp=big?45:18;g.rad=big?95:45;pos=V(big?0:(i?350:-350),0,-600)}
 g.position.copy(SO).add(pos);g.full=g.hp;scene.add(g);g.mk=mark(type=='f'?'#ff3b30':'#c020ff',true);foes.push(g)}
function spaceTick(dt,fwd){const q=SPACE[sm];way.visible=way.arrow.visible=false;
 if(flying&&!spawned){spawned=true;say('go');for(let i=0;i<q[2];i++)alien('f',i);for(let i=0;i<q[3];i++)alien('b',i);for(let i=0;i<q[4];i++)alien('c',i);if(q[5])alien('m',0)}
 for(const f of foes){const to=rig.position.clone().sub(f.position),d=to.length();to.normalize();f.gun=(f.gun===undefined?3:f.gun)-dt;
  if(f.type=='f'){f.run=(f.run||0)-dt;if(d<130&&f.run<0)f.run=4;const aim=f.run>0?V(-to.x,-to.y+.4,-to.z).normalize():to;
   f.quaternion.rotateTowards(new T.Quaternion().setFromRotationMatrix(new T.Matrix4().lookAt(V(),aim,V(0,1,0))),.7*dt);const nose=V(0,0,-1).applyQuaternion(f.quaternion);f.position.addScaledVector(nose,80*dt);
   if(f.run<0&&d<500&&f.gun<0&&nose.dot(to)>.97){f.gun=.6;fire(f.position.clone().addScaledVector(nose,9),nose,false);shots[shots.length-1].aimed=true}}
  else{if(f.type=='b'&&station){const s=station.position.clone().sub(f.position);if(s.length()>220){f.position.addScaledVector(s.normalize(),28*dt);f.lookAt(f.position.clone().sub(s))}else if((f.bomb=(f.bomb||0)-dt)<0){f.bomb=6;stationHp-=12;boom(station.position.clone().add(V(R(120),R(40),R(120))),14)}}
   if(d<1100&&f.gun<0){f.gun=f.type=='m'?.6:1.4;const from=f.position.clone().addScaledVector(to,(f.rad||30)+10),lead=rig.position.clone().add(V(R(16),R(16),R(16))).sub(from).normalize();fire(from,lead,false);shots[shots.length-1].aimed=true}
   if(d<(f.type=='m'?70:25))hp=0}}
 if(rocks.some(([v,r])=>v.distanceTo(rig.position)<r))hp=0;
 if(rig.position.distanceTo(SO)>4000){radio='Turn back!';radioT=1}
 if(hp<=0){boom(rig.position.clone().addScaledVector(fwd,12),14);end=4;note='Ship destroyed';say('crash')}
 else if(station&&stationHp<=0){end=4;note='Station lost'}
 else if(spawned&&kills>=need){const pay=payout();save.coins+=pay;if((save.space||0)<=sm)save.space=sm+1;keep();end=4;note='Mission done +'+pay;say('done')}
 foes.forEach(f=>track(f.mk,f.position))}
const startS=start;
start=function(kind){sm=spaceN(kind);inSpace=false;if(sky_)sky_.visible=false;startS(kind);if(sm<0)return;
 const q=SPACE[sm];inSpace=true;spawned=false;need=q[2]+q[3]+q[4]+q[5];air=true;liftT=0;rig.position.set(0,0,1800).add(SO);spawnWings(save.bots||0);spaceScene(sm);
 if(!card_){const t=canvas(1024,192,()=>{});t.generateMipmaps=false;t.minFilter=T.LinearFilter;card_=mesh(rig,new T.PlaneGeometry(.8,.15),new T.MeshBasicMaterial({map:t,depthTest:false,transparent:true,fog:false}),0,.3,-1.1);card_.renderOrder=8}
 const g=card_.material.map.image.getContext('2d');g.fillStyle='#14222e';g.fillRect(0,0,1024,192);g.fillStyle='#ffd21f';g.font='bold 50px Georgia';g.fillText('Space '+(sm+1)+': '+q[0],30,75);g.fillStyle='#fff';g.font='34px sans-serif';g.fillText(q[1],30,145);card_.material.map.needsUpdate=true};
const tankS=startTank;startTank=function(n){inSpace=false;if(sky_)sky_.visible=false;tankS(n)};
const paySpace=payout;payout=()=>inSpace?Math.round((500+sm*200+100*clamp(hp/max,0,1))*gain('pay')):paySpace();
const combatS=combat;combat=function(dt){combatS(dt);const on=inSpace&&mode=='fly';
 if(sky_){sky_.visible=on;if(on)sky_.stars.position.copy(rig.position)}if(card_)card_.visible=on&&!flying;
 if(on){painted=true;sky.material.color.set(0x04050c);scene.fog.near=20000;scene.fog.far=30000;sun.intensity=1.1;hemi.intensity=.45}else if(painted){painted=false;applied=-1;sky.material.color.set(0xffffff)}};
const listS=list;
list=function(){if(!(veh=='plane'&&tab==0)){spaceMenu=false;return listS()}const done=save.space||0;
 if(spaceMenu)return[...SPACE.map((q,i)=>[i>done?(i+1)+'. Locked':(i<done?'✓ ':'')+(i+1)+'. '+q[0],()=>{if(i>done){note='Finish mission '+(done+1)+' first';return}spaceMenu=false;start('sp'+i)}]),['Back',()=>{spaceMenu=false;hubSel=0}]];
 const rows=listS();if(storyMenu)return rows;const l=save.last&&spaceN(save.last.n);
 return[rows[0],['SPACE missions  ('+done+'/'+SPACE.length+')',()=>{spaceMenu=true;hubSel=0}],...rows.slice(1).map(r=>l>=0&&r[0].startsWith('Continue')?['Continue space: mission '+(l+1),r[1]]:r)]};
