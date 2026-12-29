// Space wars: warp-ins, reinforcements, plasma fire, speed dust and big death blasts.
const plasma=new T.MeshBasicMaterial({color:0xff3df0,toneMapped:false,fog:false});
let dust,reinforced=false,blasts=[],known=new Set();
function warp(f){glowFx(f.position,f.rad?f.rad*7:45,0x70c8ff)}
function glowFx(p,size,color){const s=glowDot(scene,color,size,p.x,p.y,p.z);blasts.push({s,t:.7,size})}
const spaceT=spaceTick;
spaceTick=function(dt,fwd){const fresh=!spawned;spaceT(dt,fwd);
 if(fresh){reinforced=false;known.clear()}
 for(const f of foes)if(!known.has(f)){known.add(f);warp(f)}
 for(const s of shots)if(s.aimed&&!s.tinted){s.tinted=true;if(s.material){s.material=plasma;s.scale.multiplyScalar(1.8)}}
 // Second wave once half the first is down.
 if(spawned&&!reinforced&&end<=0&&kills>=Math.ceil(need/2)){reinforced=true;const n=3+Math.min(3,sm);for(let i=0;i<n;i++)alien('f',i);need+=n;hp=Math.min(max,hp+25);radio='Enemy reinforcements!';radioT=4;buzz('both',.8,300)}
 // Capital ships break apart in a chain of explosions.
 for(const f of known)if(f.rad>40&&!f.parent&&!f.blown){f.blown=true;for(let i=0;i<8;i++)blasts.push({wait:i*.18,p:f.position.clone().add(V(R(f.rad*1.6),R(f.rad*.5),R(f.rad*1.6)))})}};
const combatX=combat;combat=function(dt){combatX(dt);const on=inSpace&&mode=='fly';
 blasts=blasts.filter(b=>{if(b.p){if((b.wait-=dt)>0)return true;boom(b.p,22);glowFx(b.p,200,0xffa040);return false}b.t-=dt;b.s.scale.setScalar(b.size*(1.5-b.t));b.s.material.opacity=Math.max(0,b.t/.7);if(b.t>0)return true;scene.remove(b.s);return false});
 if(!dust){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(Array.from({length:1200},()=>R(240)),3));dust=new T.Points(g,new T.PointsMaterial({color:0x9ac8ff,size:.6,fog:false,transparent:true,opacity:.7}));dust.frustumCulled=false;scene.add(dust)}
 dust.visible=on;if(!on)return;
 // Dust stays put and wraps round the ship, so you can feel your speed.
 const a=dust.geometry.attributes.position,c=[rig.position.x,rig.position.y,rig.position.z];dust.position.copy(rig.position);
 dust.userData.last=dust.userData.last||c.slice();for(let i=0;i<a.array.length;i++){let v=a.array[i]-(c[i%3]-dust.userData.last[i%3]);if(v>120)v-=240;else if(v<-120)v+=240;a.array[i]=Math.max(-120,Math.min(120,v))}a.needsUpdate=true;dust.userData.last=c};
