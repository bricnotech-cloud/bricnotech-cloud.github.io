// Grit update: worn textures, GPU particles and more maps.
function wear(t,n){const c=t.image,g=c.getContext('2d'),w=c.width,h=c.height,r=()=>Math.random();
 for(let i=0;i<14*n;i++){const x=r()*w,y=r()*h,s=8+r()*34,q=g.createRadialGradient(x,y,0,x,y,s);q.addColorStop(0,'rgba(20,14,8,.42)');q.addColorStop(1,'rgba(20,14,8,0)');g.fillStyle=q;g.fillRect(x-s,y-s,s*2,s*2)}
 for(let i=0;i<30*n;i++){g.strokeStyle=r()<.6?'rgba(225,225,215,.4)':'rgba(10,8,6,.45)';g.lineWidth=.5+r();const x=r()*w,y=r()*h;g.beginPath();g.moveTo(x,y);g.lineTo(x+R(10),y+4+r()*26);g.stroke()}
 for(let i=0;i<45*n;i++){const x=r()*w,y=r()*h;g.fillStyle='#c9c6bc';g.fillRect(x,y,1+r()*3,1+r()*2);g.fillStyle='#4a2a14';g.fillRect(x+1,y+2,1+r()*2,2+r()*6)}
 t.needsUpdate=true}
for(const[t,n]of[[metal,2],[camo,2],[tankSteel,1],[tankDeck,1],[shipSteel,2],[dash,1],[land,1]])wear(t,n);
// Grime and soot on the detailed F-22.
const grimed=new WeakSet(),jetM=jetModel;
jetModel=function(...a){const o=jetM(...a);if(o){const m=o.body.material;if(!grimed.has(m)){grimed.add(m);m.roughness=Math.min(1,(m.roughness||.5)+.15);
 m.onBeforeCompile=s=>{s.vertexShader='varying vec3 vG;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvG=position;');
  s.fragmentShader='varying vec3 vG;\nfloat hs(vec3 p){return fract(sin(dot(floor(p),vec3(12.9,78.2,37.7)))*43758.5);}\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nfloat dirt=hs(vG*1.7)*.5+hs(vG*6.0)*.5;diffuseColor.rgb*=1.0-.35*smoothstep(.45,.9,dirt);if(hs(vG*14.0)>.985)diffuseColor.rgb+=.22;')};m.needsUpdate=true}}return o};
// GPU particles: the graphics chip moves them, the game only writes each one once.
const t0=performance.now(),clockP=()=>(performance.now()-t0)/1000;
function cloudOf(max,add){const g=new T.BufferGeometry(),at=(n,k)=>{const a=new T.BufferAttribute(new Float32Array(max*k),k);a.setUsage(T.DynamicDrawUsage);g.setAttribute(n,a);return a};
 const A={position:at('position',3),vel:at('vel',3),col:at('col',3),dat:at('dat',4)};
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:add?T.AdditiveBlending:T.NormalBlending,uniforms:{now:{value:0},h:{value:800}},
  vertexShader:'attribute vec3 vel,col;attribute vec4 dat;uniform float now,h;varying vec3 c;varying float a;void main(){float t=now-dat.x,k=t/dat.y;vec3 p=position+vel*(1.0-exp(-1.5*t))/1.5;p.y+=dat.w*t*t;vec4 mv=modelViewMatrix*vec4(p,1.0);gl_Position=projectionMatrix*mv;c=col;a=(k<0.0||k>1.0)?0.0:1.0-k;gl_PointSize=min(256.0,dat.z*(1.0+k)*projectionMatrix[1][1]*h*.5/max(1.0,-mv.z));if(a==0.0)gl_Position=vec4(2.0,2.0,2.0,1.0);}',
  fragmentShader:'varying vec3 c;varying float a;void main(){float d=length(gl_PointCoord-.5)*2.0;if(d>1.0)discard;gl_FragColor=vec4(c,a*(1.0-d*d));}'});
 const o=new T.Points(g,m);o.frustumCulled=false;scene.add(o);let i=0;const tint=new T.Color();
 return{m,emit(p,v,color,life,size,grav=0){tint.set(color);A.position.setXYZ(i,p.x,p.y,p.z);A.vel.setXYZ(i,v.x,v.y,v.z);A.col.setXYZ(i,tint.r,tint.g,tint.b);A.dat.setXYZW(i,clockP(),life,size,grav);i=(i+1)%max;this.dirty=true},
  tick(){m.uniforms.now.value=clockP();m.uniforms.h.value=ren.xr.isPresenting?1800:innerHeight;if(this.dirty){for(const k in A)A[k].needsUpdate=true;this.dirty=false}}}}
const fire_=cloudOf(1500,true),smoke=cloudOf(1500,false),jit=n=>V(R(n),R(n),R(n));
puff=(pos,col,size,life,up=8)=>smoke.emit(pos,V(R(4),up,R(4)),col,life,size*1.6);
boom=function(pos,size){for(let i=0;i<50;i++)fire_.emit(pos,jit(size*5),i%3?0xff8a20:0xffe0a0,.4+Math.random()*.8,size*.7);
 for(let i=0;i<60;i++)fire_.emit(pos,jit(size*11),0xffc060,.6+Math.random()*1.2,size*.09+.3,-7);
 for(let i=0;i<35;i++)smoke.emit(pos,jit(size*3),i%2?0x1c1a18:0x4a443e,1.5+Math.random()*2,size*1.3,1.5);
 for(let i=0;i<12;i++){const d=box(scene,hull,size/6,size/10,size/4);d.position.copy(pos);d.v=V(R(size*5),Math.random()*size*3,R(size*5));d.life=3;fx.push(d)}
 const v=clamp(300/(1+pos.distanceTo(rig.position)),.15,1);sfx.boom(v);if(v>.3)buzz('both',v,120+v*250)};
let emitT=0;
const combatG=combat;combat=function(dt){combatG(dt);fire_.tick();smoke.tick();
 if(mode!='fly'||veh!='plane'||(emitT-=dt)>0)return;emitT=.05;
 const back=V(0,0,1).applyQuaternion(rig.quaternion),tail=rig.position.clone().addScaledVector(back,7);
 if(hp<max*.5&&end<=0)smoke.emit(tail,back.clone().multiplyScalar(20).add(jit(5)),0x26211d,1.6,3);
 for(const f of foes)if(f.hp<f.full*.7)smoke.emit(f.position,jit(6),0x1c1a18,2,f.rad?14:5,2)};
// Four more plane maps.
LANDS.push('Red canyon','Jungle delta','Scorched front','Frozen fjords');
const land0=makeLand;makeLand=function(k){if(k<6)return land0(k);if(k==landKey)return;landKey=k;if(isles)scene.remove(isles);hills=[];isles=new T.Group();scene.add(isles);
 let n=k*131+7;const rnd=()=>(n=(n*75+74)%65537)/65537,j=k-6,tex=noise(['#a0512e','#2f5a2a','#3d3630','#aebdc8'][j],[['#7d3a20','#c4774a'],['#1f421c','#4f7a34'],['#1f1a17','#5a4a3a'],['#dde8f0','#76858f']][j],3);
 const m=std({map:tex,metalness:0,roughness:1,flatShading:true}),geo=j==0?new T.CylinderGeometry(.75,1,1,8):new T.ConeGeometry(1,1,j==1?10:6),flatG=new T.CylinderGeometry(1,1.15,1,12);
 for(let i=0;i<200&&hills.length<50;i++){const a=rnd()*6.283,d=750+rnd()*3300,x=Math.cos(a)*d,z=Math.sin(a)*d;if(Math.abs(x-200)<800&&z>600&&z<3200)continue;
  const r=60+rnd()*(j==1?200:130),h=j==0?120+rnd()*170:j==1?20+rnd()*40:j==2?30+rnd()*70:150+rnd()*190;
  mesh(isles,geo,m,x,h/2,z).scale.set(r,h,r);mesh(isles,flatG,m,x,3,z).scale.set(r*1.5,6,r*1.5);hills.push([x,z,r,h,false,j==0]);
  if(j==2&&i%3==0){const f=V(x,h+8,z);isles.add(new T.Sprite(new T.SpriteMaterial({map:glow,color:0xff5a10,depthWrite:false,blending:T.AdditiveBlending})));const s=isles.children[isles.children.length-1];s.position.copy(f);s.scale.setScalar(45)}}};
// Three more tank maps.
MAPS.push(['Jungle','#2f5230',['#1f3a1e','#5a5230','#476b32'],0x8fa890,0xd0e8d0],['Red rock','#9c5434',['#7a3c22','#c07a4a','#5e3420'],0xd09a78,0xffc8a0],['Ash winter','#8d8f92',['#4a4a4c','#d4d8dc','#2e2a28'],0x8c9096,0xaab0ba]);
