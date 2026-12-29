// Update 1, round 4: multiplayer over the Firebase Realtime Database REST API.
const BIG=1e6,netUrl=p=>MP_URL.replace(/\/+$/,'')+'/ew_rooms'+p+'.json';
let mp=null,rooms=[],netNote='',offset=0,sendT=0,busy=false,mpEra,mpMap;
const call=(p,method='GET',body)=>fetch(netUrl(p),{method,body:body===undefined?undefined:JSON.stringify(body),keepalive:method=='DELETE'}).then(r=>{if(!r.ok)throw Error(r.status);return r.json()});
const fail=e=>{netNote='No connection to the server ('+e.message+')'};
const stamp={'.sv':'timestamp'},pid=Math.random().toString(36).slice(2,10),callsign=['Falcon','Viper','Raven','Hawk','Wolf','Comet'][Math.random()*6|0]+' '+(10+(Math.random()*90|0));
function browse(){netNote='Searching...';call('').then(all=>{const now=Date.now()+offset;rooms=[];for(const id in all||{}){const r=all[id],live=Object.values(r.players||{}).filter(p=>now-p.t<10000).length;
  if(live)rooms.push({id,...r,live});else if(now-r.made>300000)call('/'+id,'DELETE').catch(()=>{})}netNote=rooms.length?rooms.length+' session(s) found':'No sessions yet. Create one.'}).catch(fail)}
function create(){netNote='Creating...';const room={name:callsign+"'s battle",era:save.era,map:save.map||0,made:stamp};const id='r'+pid+(Date.now()%100000);
 call('/'+id,'PUT',room).then(r=>{offset=r.made-Date.now();join(id,room)}).catch(fail)}
function join(id,room){if(room.live>=8){netNote='That session is full';return}leaveRoom();netNote='';
 mp={id,room,others:{},dealt:{},taken:{},kills:0,deaths:0,by:'',safe:3,es:new EventSource(netUrl('/'+id+'/players'))};
 const apply=e=>{if(!mp||mp.id!==id)return;const{path,data}=JSON.parse(e.data),keys_=path.split('/').filter(Boolean),all=mp.others;
  if(!keys_.length){if(e.type=='put')for(const k in all)if(!data||!data[k])gone(k);for(const k in data||{})update(k,data[k])}
  else if(data===null&&keys_.length==1)gone(keys_[0]);else update(keys_[0],keys_.length==1?data:{[keys_[1]]:data})};
 mp.es.addEventListener('put',apply);mp.es.addEventListener('patch',apply);mp.es.onerror=()=>{netNote='Connection lost, retrying...'};
 mpEra=save.era;mpMap=save.map;save.era=room.era;save.map=room.map;const bots=save.bots;save.bots=0;start('free');save.bots=bots;save.myEra=mpEra;respawn()}
function update(k,d){if(k==pid||!d||!mp)return;const o=mp.others[k]||(mp.others[k]={s:{}}),old=o.s;o.s=Object.assign({},old,d);const s=o.s;
 if(d.t!==undefined)o.seen=performance.now();
 if(old.d!==undefined&&s.d>old.d&&s.by==pid){mp.kills++;save.coins+=50;keep();say('kill');radio='You shot down '+s.n;radioT=3}
 const dealt=s.hit&&s.hit[pid]||0;if(mp.taken[k]===undefined)mp.taken[k]=dealt;
 if(dealt>mp.taken[k]){if(mp.safe<=0){hp-=(dealt-mp.taken[k])*8;mp.by=k;sfx.clang();shake=.35;buzz('both',.9,110)}mp.taken[k]=dealt}}
function gone(k){const o=mp&&mp.others[k];if(!o)return;if(o.f){drop(o.f.mk);marks.splice(marks.indexOf(o.f.mk),1);scene.remove(o.f);const i=foes.indexOf(o.f);if(i>=0)foes.splice(i,1)}delete mp.others[k]}
function leaveRoom(){if(!mp)return;for(const k in mp.others)gone(k);mp.es.close();call('/'+mp.id+'/players/'+pid,'DELETE').catch(()=>{});mp=null;save.map=mpMap;run=null;saved=null}
function respawn(){const a=Math.random()*6.283;rig.position.set(Math.cos(a)*900,250,Math.sin(a)*900);rig.quaternion.setFromAxisAngle(V(0,1,0),Math.atan2(Math.cos(a),Math.sin(a)));
 switches.forEach(w=>{w.on=true;w.g.rotation.x=-.6});flying=true;air=true;vel=speed*.7;throttle=.7;temp=40;hot=false;stall=false;hp=max;end=0;ammo={...LOAD};mp.safe=3}
function netTick(dt){if(!mp)return;const playing=mode=='fly'&&veh=='plane';mp.safe-=dt;
 if(playing){if(end>0||hp<=0){mp.deaths++;boom(rig.position.clone().add(V(0,0,-12).applyQuaternion(rig.quaternion)),10);respawn();radio='Shot down! Back in the air';radioT=3;mp.died=mp.by;mp.by=''}
  for(const k in mp.others){const o=mp.others[k],s=o.s;if(s.x===undefined)continue;const fresh=performance.now()-o.seen<3000;
   if(!fresh){if(o.f){const last=o.s;gone(k);mp.others[k]={s:last,seen:o.seen}}continue}
   let f=o.f;if(!f){f=o.f=new T.Group();f.type='p';const body=mini(clamp(s.pl|0,0,PLANES.length-1));body.scale.multiplyScalar(1.5);f.add(body);f.props=[];f.hp=f.full=BIG;f.position.set(s.x,s.y,s.z);scene.add(f);f.mk=mark('#ff3b30',true);foes.push(f);radio=s.n+' is flying';radioT=3}
   if(f.hp<BIG){mp.dealt[k]=(mp.dealt[k]||0)+(BIG-f.hp);f.hp=BIG}f.mk.set(clamp(s.hp/s.max,0,1));
   const age=(performance.now()-o.seen)/1000,q=new T.Quaternion(s.qx,s.qy,s.qz,s.qw),p=V(s.x,s.y,s.z).addScaledVector(V(0,0,-1).applyQuaternion(q),s.v*age);
   f.position.lerp(p,clamp(dt*10,0,1));f.quaternion.slerp(q,clamp(dt*10,0,1));
   if(s.gun&&(o.gun=(o.gun||0)-dt)<0){o.gun=.12;const n=V(0,0,-1).applyQuaternion(f.quaternion);fire(f.position.clone().addScaledVector(n,10),n,false)}}}
 // send my state about 8 times a second
 if((sendT-=dt)<0&&!busy){sendT=.125;busy=true;const q=rig.quaternion,p=rig.position,r=n=>Math.round(n*1000)/1000;
  const me={n:callsign,t:stamp,hp:Math.max(0,hp|0),max,k:mp.kills,d:mp.deaths,by:mp.died||'',hit:mp.dealt};
  if(playing)Object.assign(me,{x:r(p.x),y:r(p.y),z:r(p.z),qx:r(q.x),qy:r(q.y),qz:r(q.z),qw:r(q.w),v:r(vel),pl:save.plane,gun:cool>0});
  call('/'+mp.id+'/players/'+pid,'PATCH',me).then(x=>{offset=x.t-Date.now();if(netNote.startsWith('Connection'))netNote=''}).catch(fail).finally(()=>busy=false)}}
const combat3=combat;combat=function(dt){combat3(dt);netTick(dt)};
const list2=list;
list=function(){if(!(veh&&tab==3))return list2();const info=t=>[t,()=>{}];
 if(!MP_URL)return[info('Multiplayer is not set up yet.'),info('Add the database address to config.js.')];
 if(veh=='tank')return[info('Multiplayer is planes only for now.')];
 if(mp)return[['Resume flight',()=>{leave(true);mode='fly'}],['Leave session',()=>{leaveRoom();netNote='You left the session'}],info(mp.room.name+'  ('+ERA[mp.room.era]+')'),info('You: '+callsign+'   '+mp.kills+' kills, '+mp.deaths+' deaths'),
  ...Object.values(mp.others).filter(o=>performance.now()-o.seen<3000).map(o=>info(o.s.n+'   '+(o.s.k|0)+' kills, '+(o.s.d|0)+' deaths'))];
 return[['Create a session',create],['Refresh the list',browse],...rooms.slice(0,7).map(r=>['Join '+r.name+'  '+r.live+'/8  '+ERA[r.era],()=>join(r.id,r)]),...(netNote?[info(netNote)]:[])]};
// starting any other mission leaves the session
const start3=start;start=function(k){if(mp&&k!=='free')leaveRoom();start3(k)};
const tank1=startTank;startTank=function(n){leaveRoom();tank1(n)};
addEventListener('pagehide',leaveRoom);
