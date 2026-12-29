// Update 1, round 3: story campaign, night and storms, new plane maps.
const WEATHER=['clear','sunset','night','storm'],LANDS=['Open ocean','Green islands','Ice field','Desert mesas','Volcano','Harbour city'];
//        name, briefing, war, type(0 fighters,1 bombers,2 ships), targets, weather, map
const STORY=[['First Light','Raiders are probing the fleet. Show them we are awake.',0,0,3,0,1],
 ['The Convoy','Bombers are hunting our supply ships. None get through.',0,1,3,1,1],
 ['Iron Coast','Their warships hold the strait. Break them open.',1,2,3,0,3],
 ['Night Raiders','The harbour is blacked out. Stop the bombers in the dark.',1,1,4,2,5],
 ['The Gale','A storm hides their fighters. Trust your gauges.',1,0,5,3,2],
 ['Cold Steel','Their northern fleet is moving under the storm. Sink it.',2,2,4,3,2],
 ['Black Sky','Ace squadron over the volcano. Watch for missiles.',2,0,6,2,4],
 ['LAST LIGHT','The flying fortress is heading for the capital. Bring it down.',2,1,4,2,5]];
let storyMenu=false,chapter=-1,isles,hills=[],landKey=0,applied=-1,rain,stars,bolt=4,brief,briefT=0,bossDone=false;
function makeLand(k){if(k==landKey)return;landKey=k;if(isles)scene.remove(isles);isles=null;hills=[];if(!k)return;isles=new T.Group();scene.add(isles);
 let n=k*97+13;const rnd=()=>(n=(n*75+74)%65537)/65537;
 const m=std({color:[0,0x4f7a3a,0xdbe9f2,0xb98a55,0x3a302c,0x565c66][k],metalness:0,roughness:1,flatShading:true}),lit=new T.MeshBasicMaterial({color:0xffd070}),sand=std({color:k==2?0xbfd4e2:0xd8c590,metalness:0,roughness:1});
 const geo=k==5?new T.BoxGeometry(1,1,1):k==3?new T.CylinderGeometry(.7,1,1,7):new T.ConeGeometry(1,1,k==2?5:8),pane=new T.PlaneGeometry(1,1),base=new T.CylinderGeometry(1,1.1,1,10);
 for(let i=0;i<70&&hills.length<40;i++){const a=rnd()*6.283,d=800+rnd()*3200,x=Math.cos(a)*d,z=Math.sin(a)*d;if(Math.abs(x-200)<800&&z>600&&z<3200)continue;
  const big=k==4&&!hills.length,r=big?420:k==5?25+rnd()*30:70+rnd()*150,h=big?230:40+rnd()*(k==2?70:120);
  const o=mesh(isles,geo,m,x,h/2,z);o.scale.set(k==5?r*2:r,h,k==5?r*2:r);if(k!=5)mesh(isles,base,sand,x,1,z).scale.set(r*1.25,3,r*1.25);
  else for(let y=12;y<h-6;y+=16){const w=mesh(isles,pane,lit,x,y,z+r+.2);w.scale.set(r*1.5,3,1)}
  if(big){const g=new T.Sprite(new T.SpriteMaterial({map:glow,color:0xff6020,blending:T.AdditiveBlending,depthWrite:false,transparent:true}));g.position.set(x,h+30,z);g.scale.setScalar(220);isles.add(g)}
  hills.push([x,z,r,h,k==5,k==3])}}
function lookAtSky(w){if(w==applied)return;applied=w;
 sky.material.color.set([0xffffff,0xff9a70,0x121a33,0x5a6470][w]);scene.fog.color.set([0x9fc0d8,0x8a5a58,0x0a1020,0x4a525c][w]);
 scene.fog.near=w==3?150:1500;scene.fog.far=w==3?3200:9000;hemi.intensity=[.9,.55,.28,.45][w];sun.intensity=[.9,.7,.18,.25][w];
 if(!stars){const p=[],q=[];for(let i=0;i<700;i++){const a=Math.random()*6.283,u=.05+Math.random()*.95,r=Math.sqrt(1-u*u);p.push(Math.cos(a)*r*11000,u*11000,Math.sin(a)*r*11000)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));stars=new T.Points(g,new T.PointsMaterial({color:0xffffff,size:2,sizeAttenuation:false,fog:false}));scene.add(stars);
  for(let i=0;i<500;i++){const x=R(90),y=R(60),z=R(90);q.push(x,y,z,x+.15,y-2.2,z)}
  const d=new T.BufferGeometry();d.setAttribute('position',new T.Float32BufferAttribute(q,3));rain=new T.LineSegments(d,new T.LineBasicMaterial({color:0xaabbd0,transparent:true,opacity:.5}));rain.frustumCulled=stars.frustumCulled=false;scene.add(rain)}
 stars.visible=w==2;rain.visible=w==3}
function weatherTick(dt){const flying_=mode=='fly'&&veh=='plane'&&!inSpace;
 lookAtSky(flying_?(chapter>=0?STORY[chapter][5]:save.weather||0):mode=='fly'?Math.max(0,applied):0);
 makeLand(flying_?(chapter>=0?STORY[chapter][6]:save.map||0):landKey);if(isles)isles.visible=veh=='plane'&&mode=='fly';
 if(brief)brief.visible=mode=='fly'&&chapter>=0&&(briefT-=dt)>0&&!flying;
 stars.position.copy(rig.position);
 if(rain.visible){rain.position.copy(rig.position);rain.position.y-=(performance.now()*.04)%20-10;
  if((bolt-=dt)<0){bolt=5+Math.random()*8;burst('lowpass',220,3,1,.4);thump(70,30,2,.6,'sine',.4)}
  hemi.intensity=bolt<.12?2.2:.45;if(flying_&&air&&Math.random()<dt)shake=Math.max(shake,.25)}
 if(chapter>=0&&veh=='plane'){if(save.done.includes(run)&&(save.story||0)<=chapter){save.story=chapter+1;keep();if(chapter==7)note='YOU WON THE WAR. WW4 awaits.';else note='Chapter '+(chapter+2)+' unlocked'}}
 if(!flying_)return;
 if(air)for(const[x,z,r,h,box_,flat]of hills){const dx=rig.position.x-x,dz=rig.position.z-z,d=box_?Math.max(Math.abs(dx),Math.abs(dz)):Math.hypot(dx,dz);if(d<r&&rig.position.y<(box_?h:flat?h*Math.min(1,(1-d/r)/.3):h*(1-d/r)))hp=0}
 if(chapter<0)return;
 if(chapter==7&&wave&&!bossDone){bossDone=true;const b=foes.find(f=>f.type=='b');if(b){b.scale.setScalar(5);b.hp=b.full=30;radio='There is the fortress!';radioT=4}foe('f');foe('f');need+=2}
 }
const combat0=combat;combat=function(dt){combat0(dt);weatherTick(dt)};
const storyId=c=>300+c*3+STORY[c][3],chapterOf=n=>n>=300?Math.floor((n-300)/3):-1;
const start2=start;
start=function(kind){chapter=chapterOf(kind);const q=STORY[chapter];
 if(q||spaceN(kind)>=0){if(save.myEra===undefined)save.myEra=save.era;save.era=q?q[2]:2}else if(save.myEra!==undefined){save.era=save.myEra;delete save.myEra}
 start2(kind);applied=-1;bossDone=false;briefT=25;
 if(!q)return;need=q[4];
 if(!brief){const t=canvas(1024,384,()=>{});t.generateMipmaps=false;t.minFilter=T.LinearFilter;brief=mesh(rig,new T.PlaneGeometry(.8,.3),new T.MeshBasicMaterial({map:t,depthTest:false,transparent:true,fog:false}),0,.27,-1.1);brief.renderOrder=8}
 const g=brief.material.map.image.getContext('2d');g.clearRect(0,0,1024,384);g.fillStyle='#14222ee8';g.fillRect(0,0,1024,384);g.fillStyle='#ffd21f';g.font='bold 56px Georgia';g.fillText('Chapter '+(chapter+1)+': '+q[0],36,86);g.fillStyle='#fff';g.font='36px sans-serif';
 let line='',y=160;for(const word of q[1].split(' ')){if((line+word).length>48){g.fillText(line,36,y);y+=50;line=''}line+=word+' '}g.fillText(line,36,y);
 g.fillStyle='#9fd0ff';g.fillText(ERA[q[2]]+'  |  '+WEATHER[q[5]]+'  |  '+LANDS[q[6]],36,330);brief.material.map.needsUpdate=true};
const tank0=startTank;startTank=function(n){chapter=-1;applied=-1;scene.fog.near=1500;scene.fog.far=9000;sun.intensity=.9;hemi.intensity=.9;if(rain)rain.visible=stars.visible=false;tank0(n)};
const pay0=payout;payout=()=>chapter>=0&&veh=='plane'?Math.round((400+chapter*150+100*clamp(hp/max,0,1))*gain('pay')):pay0();
const list1=list;
list=function(){if(!(veh=='plane'&&tab==0)){storyMenu=false;return list1()}
 const done=save.story||0;
 if(storyMenu)return[...STORY.map((q,i)=>[i>done?(i+1)+'. Locked':(i<done?'✓ ':'')+(i+1)+'. '+q[0]+'  ('+ERA[q[2]]+', '+WEATHER[q[5]]+')',()=>{if(i>done){note='Finish chapter '+(done+1)+' first';return}storyMenu=false;start(storyId(i))}]),['Back',()=>{storyMenu=false;hubSel=0}]];
 const rows=list1().map(r=>r[0].startsWith('Continue')&&save.last.n>=300?['Continue story: chapter '+(chapterOf(save.last.n)+1),r[1]]:r);
 return[['STORY: Last Light  ('+Math.min(done,8)+'/8)',()=>{storyMenu=true;hubSel=0}],...rows,
  ['Map: '+LANDS[save.map||0],()=>{save.map=((save.map||0)+1)%LANDS.length}],['Weather: '+WEATHER[save.weather||0],()=>{save.weather=((save.weather||0)+1)%4}]]};
