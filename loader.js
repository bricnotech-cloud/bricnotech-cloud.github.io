// Only redraw the boards when something on them changes: redrawing every frame stalls the headset.
let lastSig='',jobs=null,total=0,loadCard,loadTex,ready=false;
const paint0=paint;
paint=function(){const sig=[tab,hubSel,pin,note,save.coins,save.era,save.nation,veh,...list().map(r=>r[0])].join('|');if(sig!==lastSig){lastSig=sig;paint0()}};
// Loading screen: build and draw every display model once, one per frame, before the menu opens.
function loadBar(f){const g=loadTex.image.getContext('2d');g.fillStyle='#14222e';g.fillRect(0,0,512,256);g.fillStyle='#e8e2d0';g.textAlign='center';g.font='bold 44px Georgia';g.fillText('Endless War',256,80);g.font='28px sans-serif';g.fillText('Loading '+Math.round(f*100)+'%',256,140);g.fillStyle='#3a4a55';g.fillRect(56,180,400,22);g.fillStyle='#ffd21f';g.fillRect(56,180,400*f,22);loadTex.needsUpdate=true}
function warm(v,i){const keepV=veh;veh=v;showKey='';display(i);show.traverse(o=>o.frustumCulled=false);show.visible=true;veh=keepV}
function loadTick(){if(!jobs){if(!inHub)enter();pit.visible=panel.visible=false;
  loadTex=canvas(512,256,()=>{});loadTex.generateMipmaps=false;loadTex.minFilter=T.LinearFilter;loadCard=mesh(rig,new T.PlaneGeometry(1,.5),new T.MeshBasicMaterial({map:loadTex,depthTest:false,fog:false}),0,0,-1.2);loadCard.renderOrder=20;
  jobs=[...PLANES.map((q,i)=>()=>warm('plane',i)),()=>{if(GLB.tank&&ren.initTexture)ren.initTexture(GLB.tank.paint.map)},()=>warm('tank',save.tank||0),()=>paint(),()=>ren.compile&&ren.compile(scene,cam)];total=jobs.length;loadBar(0);ren.render(scene,cam);return}
 const job=jobs.shift();if(job)try{job()}catch(e){console.warn('load step failed',e)}
 loadBar(1-jobs.length/total);sky.position.copy(rig.position);rig.updateMatrixWorld();ren.render(scene,cam);
 if(!jobs.length){ready=true;rig.remove(loadCard);for(const k in made)made[k].visible=false;showKey='';trigWas=[true,true];clock.getDelta()}}
const hubTick0=hubTick;
// If anything on the loading screen fails, open the menu anyway instead of freezing.
function finishLoad(){ready=true;if(loadCard)rig.remove(loadCard);trigWas=[true,true];clock.getDelta()}
hubTick=function(){if(ready)return hubTick0();try{loadTick()}catch(e){console.warn('loading skipped',e);finishLoad()}};
