// Spaceships and their shop, tank and space stories, shot overlay, texture depth, Z-fighting fix.
const SHIPS=[['Rust Bucket (junker)',0,95,70,.6,0x8a5a32],['Banana Hopper',600,150,130,1,0xd8b030],['Comet Ape',1600,200,200,1.3,0x2f8fb0],['Silverback Dreadwing',3500,260,320,1.8,0xb8bec8]];
const shipOwn=()=>save.ships||(save.ships=[0]),shipN=()=>save.ship||0;
function shipModel(i,cockpit){const g=new T.Group(),m=std({map:metal,color:SHIPS[i][5],metalness:.7,roughness:i?.35:.95,emissive:SHIPS[i][5],emissiveIntensity:.18}),trim=std({color:0x1c1e24,metalness:.8,roughness:.4}),patch=std({map:camo,color:0x7a3a1c,roughness:1});
 const cone=(mat,r,l,x,y,z)=>mesh(g,new T.ConeGeometry(r,l,8),mat,x,y,z).rotation.x=-Math.PI/2;
 if(cockpit){cone(m,.55,3.2,0,-1.25,-3.4);for(const k of[-1,1]){box(g,m,.06,.45,1.6,k*.52,-.62,-.2);box(g,m,1.9,.12,1.3+i*.3,k*1.9,-1,-1.9).rotation.z=k*(i?.12:k<0?.3:.05);tube(g,trim,.13,.16,1.8,k*(2.3+i*.25),-.85,-2.4);if(i>1)tube(g,trim,.1,.12,1.4,k*1.4,-.8,-2.6);box(g,trim,.05,.05,1.9,k*.85,.62,-.9).rotation.x=.55}
  box(g,trim,1.75,.05,.05,0,1.14,-.1);if(!i)for(const[x,z]of[[-1.7,-1.6],[2.1,-2.2],[.1,-3]])box(g,patch,.5,.04,.4,x,-.88,z).rotation.y=x}
 else{tube(g,m,.8,1,4,0,0,0);cone(m,.8,2.6,0,0,-3.3);mesh(g,new T.SphereGeometry(.55,16,10),std({color:0x0a2a30,metalness:1,roughness:.05}),0,.75,-.8).scale.z=1.8;
  for(const k of[-1,1]){box(g,m,2.6+i*.5,.18,1.6,k*(1.8+i*.25),0,.8).rotation.y=-k*.35;tube(g,trim,.3,.38,2.2+i*.4,k*(2.9+i*.45),0,1.1);if(i||k>0)glowDot(g,0x40b0ff,1.6,k*(2.9+i*.45),0,2.4+i*.2)}
  if(i>1)box(g,m,.15,1.6,1.4,0,1.2,1.6);if(!i)box(g,patch,1.2,.5,1,.6,.7,1).rotation.z=.3}
 return g}
// Shop and menu when Spaceship is picked.
const CH=['Junkyard Launch','Moon Toll','The Rock Run','Hold the Station','Break the Fleet','The Mothership'];
['You bought a scrap ship. Raiders want it back.','The raiders tax the Moon. Refuse to pay.','Their scouts hide in the belt. Flush them out.','Your new friends need you. Guard the station.','The fleet is coming. Sink both cruisers.','One ship left between them and Earth. Yours.'].forEach((t,i)=>{SPACE[i][0]=CH[i];SPACE[i][1]=t});
const listF=list;list=function(){if(!(fleet&&veh=='plane'))return listF();const done=save.space||0;
 if(tab==0){const n=Math.min(done,5);return[['Continue story: '+(n+1)+'. '+SPACE[n][0],()=>start('sp'+n)],...SPACE.map((q,i)=>[(i<done?'✓ ':'')+(i>done?'Locked':q[0]),()=>{if(i<=done)start('sp'+i);else note='Finish chapter '+(done+1)+' first'}]),['Change vehicle',()=>{fleet=false;veh=null}]]}
 if(tab==1)return SHIPS.map((q,i)=>[(shipN()==i?'● ':'')+(shipOwn().includes(i)?'Use ':'Buy '+q[1]+': ')+q[0]+'  spd '+q[2]+' hull '+q[3],()=>{if(!shipOwn().includes(i)){if(save.coins<q[1]){note='Not enough coins';return}save.coins-=q[1];shipOwn().push(i)}save.ship=i;note='Selected '+q[0];keep()}]);
 return listF()};
let showS,showN=-1;const hubF=hubTick;hubTick=function(dt){hubF(dt);const on=fleet&&veh=='plane'&&mode=='menu';
 if(show)show.visible=!on;if(on&&showN!==shipN()){if(showS)hub.remove(showS);showN=shipN();showS=shipModel(showN);hub.add(showS);const c=show&&show.children[0];if(c){showS.position.copy(c.position);showS.position.y+=1.2}}if(showS){showS.visible=on;showS.rotation.y=performance.now()*.0003}};
// Flying your ship.
let tchap=-1,card2,cardT2=0;
function chapterCard(title,text){if(!card2){const t=canvas(1024,192,()=>{});t.generateMipmaps=false;t.minFilter=T.LinearFilter;card2=mesh(rig,new T.PlaneGeometry(.9,.17),new T.MeshBasicMaterial({map:t,depthTest:false,transparent:true,fog:false,toneMapped:false}),0,.3,-1.1);card2.renderOrder=20}
 const g=card2.material.map.image.getContext('2d');g.fillStyle='#14222e';g.fillRect(0,0,1024,192);g.fillStyle='#ffd21f';g.font='bold 46px Georgia';g.fillText(title,30,70);g.fillStyle='#fff';g.font='30px sans-serif';g.fillText(text,30,140);card2.material.map.needsUpdate=true;cardT2=9}
const startF=start;start=function(kind){const space=spaceN(kind)>=0;cardT2=0;tchap=-1;
 if(save.myPlane!==undefined){save.plane=save.myPlane;delete save.myPlane}if(space){save.myPlane=save.plane;save.plane=0}
 startF(kind);if(!space)return;const s=SHIPS[shipN()];hp=max=Math.round(s[3]*gain('armor'));
 pit.traverse(o=>{if(o.material&&o.material.map===camo)o.visible=false});pit.add(shipModel(shipN(),true))};
const spaceF=spaceTick;spaceTick=function(dt,fwd){const s=SHIPS[shipN()];rig.position.addScaledVector(fwd,vel*(s[2]/130-1)*dt);
 if(!shipN()&&flying){if(Math.random()<dt*.15){vel*=.55;radio='Engine sputtering!';radioT=2;buzz('both',.6,200)}rig.position.x+=R(.04)}
 const before=end;spaceF(dt,fwd);if(before<=0&&end>0&&kills>=need)chapterCard('Chapter complete',spaceN(save.last.n)<5?'Spend your coins on a better ship.':'Earth is safe. The junker pilot is a legend.')};
const hurtF=hurt;hurt=function(f,d){if(!foes.includes(f))return;const s=glowDot(scene,0xffffff,f.rad?f.rad*.8:9,f.position.x,f.position.y,f.position.z);s.material.depthTest=false;s.renderOrder=15;setTimeout(()=>scene.remove(s),90);hurtF(f,inSpace?d*SHIPS[shipN()][4]:d)};
// Your shots draw over the cockpit and gauges.
roundMine.depthTest=false;roundMine.transparent=true;const fireF=fire;fire=function(p,d,mine){fireF(p,d,mine);if(mine)shots[shots.length-1].renderOrder=18};
// Tank story.
const TS=[['Iron Dawn','Your crew gets one old tank. Hold the crossroads.',1],['The Jungle Road','The convoy is trapped. Clear the way.',4],['Red Rock','Their armour is digging in. Dig them out.',5],['Ash and Snow','Winter came early. So did their best crews.',6],['The Last Gate','Break their commander and go home.',8]];
const itemsF=items;items=function(){const r=itemsF();if(veh!='tank'||shop||market)return r;const d=save.tchap||0;
 return[...TS.map((q,i)=>[(i<d?'✓ ':'')+'Story '+(i+1)+': '+(i>d?'Locked':q[0]),()=>{if(i>d){note='Finish story '+(d+1)+' first';return}startTank(q[2]);tchap=i;chapterCard(q[0],q[1])}]),...r]};
const tankF=startTank;startTank=function(n){tchap=-1;cardT2=0;tankF(n)};
// Depth on every texture, and no more flickering surfaces.
cam.near=.15;cam.updateProjectionMatrix();Object.assign(sea.material,{polygonOffset:true,polygonOffsetFactor:2,polygonOffsetUnits:4});
const deep=new WeakSet();let scanT=0;
const combatF=combat;combat=function(dt){combatF(dt);if(card2){card2.visible=(cardT2-=dt)>0&&mode=='fly'}
 if(tchap>=0&&veh=='tank'&&end>0&&kills>=need){save.tchap=Math.max(save.tchap||0,tchap+1);keep();tchap=-1}
 if((scanT-=dt)>0)return;scanT=1;scene.traverse(o=>{const m=o.material;if(!m||deep.has(m))return;deep.add(m);
  if(m.isMeshStandardMaterial&&m.map&&!m.normalMap){m.bumpMap=m.map;m.bumpScale=.015;m.needsUpdate=true}
  if(o.geometry&&o.geometry.type=='PlaneGeometry'&&Math.abs(o.rotation.x)>1.5){m.polygonOffset=true;m.polygonOffsetFactor=-2;m.polygonOffsetUnits=-4}})};
