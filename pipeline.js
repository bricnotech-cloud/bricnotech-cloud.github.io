// Rendering upgrade: filmic colour, sky reflections, rippled water, sun glare, sharper textures.
ren.toneMapping=T.ACESFilmicToneMapping;ren.toneMappingExposure=.95;
// One reflection map per kind of sky, built before VR starts so nothing stalls mid-flight.
const ENV=[['#3f6f9e','#c4d8e4','#27404e'],['#4a4a78','#e89a68','#2a2430'],['#050813','#18223a','#020305'],['#3c434d','#77808a','#1c232a'],['#020309','#0c1228','#142a4a']].map(c=>{
 const s=new T.Scene(),map=canvas(4,256,g=>{const q=g.createLinearGradient(0,0,0,256);q.addColorStop(0,c[0]);q.addColorStop(.5,c[1]);q.addColorStop(.56,c[2]);q.addColorStop(1,c[2]);g.fillStyle=q;g.fillRect(0,0,4,256)});
 s.add(new T.Mesh(new T.SphereGeometry(10,24,16),new T.MeshBasicMaterial({map,side:T.BackSide,color:0x777777,toneMapped:false})));const p=new T.PMREMGenerator(ren),t=p.fromScene(s,.02).texture;p.dispose();return t});
scene.environment=ENV[0];
skyTex.image.getContext('2d').clearRect(0,0,4,256);{const g=skyTex.image.getContext('2d'),q=g.createLinearGradient(0,0,0,128);[[0,'#123f7a'],[.55,'#3d7ab8'],[.85,'#9cc4e0'],[1,'#dbe6ea']].forEach(([a,c])=>q.addColorStop(a,c));g.fillStyle=q;g.fillRect(0,0,4,256);skyTex.needsUpdate=true}
// Tileable ripple normals for the sea.
const ripples=canvas(256,256,g=>{const d=g.createImageData(256,256),W=[[3,1,.5],[-2,5,.35],[7,4,.22],[11,-9,.14],[-17,-13,.09]];
 for(let y=0;y<256;y++)for(let x=0;x<256;x++){let dx=0,dy=0;for(const[a,b,s]of W){const c=Math.cos((a*x+b*y)*Math.PI/128)*s/Math.hypot(a,b);dx+=c*a;dy+=c*b}const n=V(-dx*.5,-dy*.5,1).normalize(),i=(y*256+x)*4;d.data.set([n.x*127+128,n.y*127+128,n.z*127+128,255],i)}g.putImageData(d,0,0)});
ripples.wrapS=ripples.wrapT=T.RepeatWrapping;Object.assign(sea.material,{normalMap:ripples,roughness:.24,metalness:.55});sea.material.normalScale.set(.3,.3);sea.material.needsUpdate=true;
const sunGlow=new T.Sprite(new T.SpriteMaterial({map:canvas(256,256,g=>{const q=g.createRadialGradient(128,128,4,128,128,128);q.addColorStop(0,'#ffffff');q.addColorStop(.08,'#fff6d8');q.addColorStop(.2,'#ffd98a55');q.addColorStop(1,'#ffb04000');g.fillStyle=q;g.fillRect(0,0,256,256)}),blending:T.AdditiveBlending,depthWrite:false,transparent:true,fog:false,toneMapped:false}));
sunGlow.scale.setScalar(2600);scene.add(sunGlow);
// Menus, gauges and labels keep their true colours, and all textures stay sharp at shallow angles.
const tuned=new WeakSet(),sharp=Math.min(8,ren.capabilities.getMaxAnisotropy());let sweep=0;
function tune(){scene.traverse(o=>{const m=o.material;if(!m||tuned.has(m))return;tuned.add(m);
 if(m.map){m.map.anisotropy=sharp;if(!m.isMeshStandardMaterial){m.toneMapped=false;m.needsUpdate=true}}})}
const combatP=combat;combat=function(dt){combatP(dt);if((sweep-=dt)<0){sweep=.5;tune()}
 const flying_=mode=='fly'&&veh=='plane',w=inSpace&&mode=='fly'?4:flying_?Math.max(0,applied):0;
 if(scene.environment!==ENV[w])scene.environment=ENV[w];
 sunGlow.visible=mode=='fly'&&w!=2&&w!=3;sunGlow.material.color.set(w==1?0xff8a50:0xffffff);sunGlow.position.copy(rig.position).add(V(1,w==1?.25:2,w==1?-2:1).normalize().multiplyScalar(9000))};
