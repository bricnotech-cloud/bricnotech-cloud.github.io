// Better-looking spaceships, planes and tanks.
const flat=c=>new T.MeshBasicMaterial({color:c,side:T.DoubleSide});
const PAINT={white:flat(0xe8e4d8),red:flat(0xb02a20),blue:flat(0x1f3f8a),black:flat(0x111111),yellow:flat(0xe0a81c)};
const glowDot=(p,color,size,x,y,z)=>{const s=new T.Sprite(new T.SpriteMaterial({map:glow,color,blending:T.AdditiveBlending,depthWrite:false,transparent:true}));s.position.set(x,y,z);s.scale.setScalar(size);p.add(s);return s};
const prop0=propPlane;
propPlane=function(kind,m){const g=prop0(kind,m),big=kind=='bomber',bi=kind=='biplane',enemy=m===skinFoe,L=big?14:9,r=big?1.05:.72,span=big?10.5:bi?4.6:5.6,dark=std({color:0x1b1d1f,metalness:.7});
 const disc=(mat,rad,x,y,z)=>mesh(g,new T.CircleGeometry(rad,20),mat,x,y,z).rotation.x=-Math.PI/2;
 for(const k of[-1,1]){const x=k*span*.68,y=(bi?1.35:big?.3:-.25)+(bi?0:span*.68*.07)+.13,z=bi?-1:-.7;
  if(enemy){mesh(g,new T.BoxGeometry(1.2,.02,.32),PAINT.black,x,y,z);mesh(g,new T.BoxGeometry(.32,.03,1.2),PAINT.black,x,y,z)}else{disc(PAINT.blue,.7,x,y,z);disc(PAINT.white,.47,x,y+.01,z);disc(PAINT.red,.23,x,y+.02,z)}
  for(let i=0;i<4;i++)tube(g,dark,.07,.09,.45,k*r*.92,.12,-L*.3+i*.42);
  if(!big){box(g,dark,.09,1,.09,k*1.2,-.85,-1.6).rotation.z=k*.2;mesh(g,new T.CylinderGeometry(.34,.34,.2,14),PAINT.black,k*1.32,-1.35,-1.6).rotation.z=Math.PI/2}}
 const band=(mat,t,w)=>mesh(g,new T.CylinderGeometry(r*w,r*w,.35,18,1,true),mat,0,0,t*L-L*.42).rotation.x=Math.PI/2;
 band(enemy?PAINT.yellow:PAINT.white,.68,.62);band(enemy?PAINT.yellow:PAINT.red,.06,.76);
 box(g,dark,.03,.9,.03,0,r+.45,1.4);return g};
// F-22: engine flames and wingtip lights.
const jet0=jetModel;
jetModel=function(...a){const o=jet0(...a);if(o){const b=new T.Box3().setFromBufferAttribute(o.body.geometry.attributes.position);
 for(const x of[-.55,.55]){glowDot(o.body,0xff7a20,1.3,x,0,b.max.z-.3);glowDot(o.body,0x9fd0ff,.6,x,0,b.max.z-.15)}
 glowDot(o.body,0xff2020,.5,b.min.x,0,b.max.z*.3);glowDot(o.body,0x20ff50,.5,b.max.x,0,b.max.z*.3)}return o};
// Tanks: crew stowage, spare fuel drums, spare track links and a radio aerial.
const tank1x=tankModel;
tankModel=function(...a){const t=tank1x(...a);if(!t||!t.hull||!t.turret)return t;
 const olive=std({color:0x4f5432,roughness:.9,metalness:.1}),canvasM=std({color:0x7a6a48,roughness:1,metalness:0}),iron=std({color:0x26231f,roughness:.7,metalness:.6});
 const fit=o=>{if(!o.geometry)return null;o.geometry.computeBoundingBox();const b=o.geometry.boundingBox;return{b,s:b.getSize(V()),c:b.getCenter(V())}};
 const h=fit(t.hull),u=fit(t.turret);
 if(h){const{b,s,c}=h;for(const k of[-1,1]){const d=mesh(t.hull,new T.CylinderGeometry(s.x*.07,s.x*.07,s.x*.26,14),olive,c.x+k*s.x*.2,b.min.y+s.y*.72,b.min.z);d.rotation.z=Math.PI/2}
  for(let i=0;i<5;i++)box(t.hull,iron,s.x*.09,s.y*.3,s.z*.015,c.x+(i-2)*s.x*.11,c.y,b.max.z)}
 if(u){const{b,s,c}=u;for(let i=0;i<3;i++){const roll=tube(t.turret,i%2?olive:canvasM,s.x*.07,s.x*.07,s.x*.24,c.x+(i-1)*s.x*.27,c.y,b.min.z);roll.rotation.set(0,0,Math.PI/2)}
  box(t.turret,iron,s.x*.015,s.y*1.3,s.x*.015,c.x+s.x*.32,b.max.y+s.y*.45,b.min.z+s.z*.15)}
 return t};
// Spaceships: layered hulls, swept wings, lit windows and engine glow.
const alien0=alien;
alien=function(type,i){alien0(type,i);const g=foes[foes.length-1];g.clear();
 const hullM=std({map:metal,color:type=='f'?0x9a5248:type=='b'?0x6a7a52:0x6c6488,metalness:.75,roughness:.35}),trim=std({color:0x1d1f26,metalness:.8,roughness:.3}),lit=flat(0x7affd0),lamp=flat(0xffd27a);
 const cone=(mat,r,len,x,y,z,sides=8)=>{const o=mesh(g,new T.ConeGeometry(r,len,sides),mat,x,y,z);o.rotation.x=-Math.PI/2;return o};
 const jetAt=(x,y,z,r)=>{tube(g,trim,r,r*1.2,r*1.6,x,y,z);glowDot(g,0x40b0ff,r*5,x,y,z+r*1.2);glowDot(g,0xffffff,r*2,x,y,z+r)};
 if(type=='f'){cone(hullM,1.1,6,0,0,-2.5);tube(g,hullM,1.1,1.3,4,0,0,2.5);mesh(g,new T.SphereGeometry(.65,16,10),std({color:0x0a2a30,metalness:1,roughness:.05}),0,.85,-.4).scale.set(.8,.7,2);
  for(const k of[-1,1]){const w=taperedWing(5,3.6,.7,.16,hullM);if(k<0)w.rotation.z=Math.PI;w.rotation.y=-k*.45;w.position.set(k*.8,0,1.6);g.add(w);
   tube(g,trim,.14,.14,4,k*4.6,0,2.6);glowDot(g,0xff3030,.9,k*4.6,0,.5);box(g,trim,.15,1.8,1.6,k*1,1,3.6).rotation.z=-k*.4;jetAt(k*.7,0,4.7,.5)}}
 else if(type=='b'){box(g,hullM,10,5,18,0,0,0);cone(hullM,7,8,0,0,-13,4).scale.set(1,1,.5);box(g,trim,7,2,8,0,3.4,2);box(g,lamp,6,.5,.2,0,3.8,-2.1);
  for(const k of[-1,1]){box(g,trim,8,1,6,k*8,0,3);tube(g,hullM,2.4,2.4,15,k*12,0,2);cone(trim,2.4,4,k*12,0,-7.5);jetAt(k*12,0,10,1.6);tube(g,trim,.35,.35,8,k*3,-2,-11)}jetAt(0,0,9.5,2)}
 else if(type=='c'){box(g,hullM,30,14,120,0,0,0);box(g,trim,40,6,70,0,-3,20);cone(hullM,21,45,0,0,-82,4).scale.set(1,1,.34);box(g,hullM,18,14,34,0,13,30);box(g,trim,26,4,12,0,22,34);
  for(let z=-52;z<55;z+=9)for(const k of[-1,1]){box(g,lamp,.4,1,3,k*15.2,2,z);if(z%2)box(g,trim,6,3,5,k*9,8.5,z)}for(let z=-45;z<10;z+=22){tube(g,trim,.9,.9,14,0,10,z-6);box(g,hullM,7,4,7,0,9,z)}
  box(g,lit,16,1.5,.3,0,16,12.8);for(const x of[-9,0,9])jetAt(x,0,63,3.5)}
 else{const d=mesh(g,new T.SphereGeometry(110,48,24),hullM);d.scale.y=.22;for(const[r,y,m]of[[115,0,lit],[82,17,trim],[48,24,lamp]])mesh(g,new T.TorusGeometry(r,m===trim?6:2.5,8,64),m,0,y,0).rotation.x=Math.PI/2;
  mesh(g,new T.SphereGeometry(34,32,16,0,6.3,0,1.6),std({color:0x123a38,metalness:1,roughness:.1,emissive:0x0c4a40}),0,18,0);
  for(let k=0;k<12;k++){const a=k*.524,x=Math.cos(a)*100,z=Math.sin(a)*100;box(g,trim,14,9,14,x,-6,z).rotation.y=-a;glowDot(g,0x50ffc0,22,x,-13,z)}glowDot(g,0x9060ff,120,0,-34,0)}};
// No propeller spinning in space.
const combatL=combat;combat=function(dt){combatL(dt);if(prop)prop.visible=!inSpace};
