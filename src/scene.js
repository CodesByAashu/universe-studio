import {surface,glow,label,backdrop} from './look.js'
import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
function orbit(b,a,v=new T.Vector3()){
 const e=b.eccentricity;let E=a;for(let i=0;i<6;i++)E-=(E-e*Math.sin(E)-a)/(1-e*Math.cos(E))
 const z=b.distance*Math.sqrt(1-e*e)*Math.sin(E),i=T.MathUtils.degToRad(b.inclination)
 return v.set(b.distance*(Math.cos(E)-e),z*Math.sin(i),-z*Math.cos(i))
}
export function createScene(el,onPick){
 const r=new T.WebGLRenderer({antialias:true});r.setPixelRatio(Math.min(devicePixelRatio,2));r.shadowMap.enabled=true;el.append(r.domElement)
 const scene=new T.Scene();scene.background=new T.Color('#02030a')
 const cam=new T.PerspectiveCamera(50,1,.1,3000),home=new T.Vector3(0,80,95);cam.position.copy(home)
 const c=new OrbitControls(cam,r.domElement);c.enableDamping=true;c.minDistance=3;c.maxDistance=600
 const group=new T.Group()
 scene.add(group,backdrop(),new T.AmbientLight('#8899cc',.35))
 const ring=new T.Mesh(new T.SphereGeometry(1,16,12),new T.MeshBasicMaterial({color:'#8fe3d2',wireframe:true,transparent:true,opacity:.35}));ring.visible=false;scene.add(ring)
 const items=new Map()
 let selected,time=0,speed=5,playing=!matchMedia('(prefers-reduced-motion: reduce)').matches,follow=false,homing=false,last=performance.now(),down
 function load(bodies){
  group.traverse(o=>{o.geometry?.dispose();o.material?.map?.dispose();o.material?.dispose();if(o.isLight)o.dispose()});group.clear();items.clear()
  let lights=0
  for(const b of bodies){
   const star=b.type==='star',mesh=new T.Mesh(new T.SphereGeometry(b.radius,32,24),star?new T.MeshBasicMaterial():new T.MeshStandardMaterial({roughness:.95}))
   surface(b,mesh.material);const tag=label(b.name);tag.position.y=b.radius;mesh.add(tag);if(star)mesh.add(glow(b.color,b.radius*5))
   if(b.surface==='saturn'){const ring=new T.Mesh(new T.RingGeometry(b.radius*1.3,b.radius*2.2,64),new T.MeshBasicMaterial({color:'#bda779',side:T.DoubleSide,transparent:true,opacity:.65}));ring.rotation.x=-1.2;mesh.add(ring)}
   mesh.userData.id=b.id;mesh.castShadow=mesh.receiveShadow=!star
   if(star&&lights<4){const l=new T.PointLight(b.color,3,0,0);l.castShadow=!lights++;mesh.add(l)}
   group.add(mesh);items.set(b.id,{b,mesh})
  }
  for(const it of items.values())if(it.b.distance){
   it.line=new T.Line(new T.BufferGeometry().setFromPoints(Array.from({length:129},(_,i)=>orbit(it.b,i/64*Math.PI))),new T.LineBasicMaterial({color:'#39426b'}));group.add(it.line)
  }
 }
 function place(it,done){
  if(done.has(it))return;done.add(it)
  const {b,mesh,line}=it,p=items.get(b.parent);if(p)place(p,done)
  orbit(b,T.MathUtils.degToRad(b.phase)+(b.period?time/b.period%1*Math.PI*2:0),mesh.position)
  if(p){mesh.position.add(p.mesh.position);line?.position.copy(p.mesh.position)}
  mesh.rotation.y=time*b.spin*.2
 }
 const ray=new T.Raycaster()
 r.domElement.addEventListener('pointerdown',e=>{down=[e.clientX,e.clientY];homing=false})
 r.domElement.addEventListener('pointerup',e=>{
  if(!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>6)return
  const q=r.domElement.getBoundingClientRect();ray.setFromCamera(new T.Vector2((e.clientX-q.left)/q.width*2-1,1-(e.clientY-q.top)/q.height*2),cam)
  const hit=ray.intersectObjects([...items.values()].map(i=>i.mesh),false)[0];if(hit)onPick?.(hit.object.userData.id)
 })
 new ResizeObserver(()=>{const w=el.clientWidth||1,h=el.clientHeight||1;r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}).observe(el)
 r.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();el.dataset.error='Graphics context lost. Reload if it does not recover.'})
 r.domElement.addEventListener('webglcontextrestored',()=>delete el.dataset.error)
 r.setAnimationLoop(now=>{
  const dt=Math.max(0,Math.min((now-last)/1000,.1));last=now;if(playing)time+=dt*speed
  const done=new Set();items.forEach(i=>place(i,done))
  const s=items.get(selected);ring.visible=!!s;if(s){ring.position.copy(s.mesh.position);ring.scale.setScalar(s.b.radius*1.35)}
  if(follow&&s){const d=s.mesh.position.clone().sub(c.target).multiplyScalar(1-Math.exp(-6*dt));c.target.add(d);cam.position.add(d)}
  if(homing){const k=1-Math.exp(-5*dt);cam.position.lerp(home,k);c.target.multiplyScalar(1-k);if(cam.position.distanceTo(home)<.2)homing=false}
  c.update();r.render(scene,cam)
 })
 return{load,select:id=>{selected=id;follow=false},focus:()=>{follow=true;homing=false},reset:()=>{follow=false;homing=true},
  toggle:()=>playing=!playing,get playing(){return playing},setSpeed:v=>speed=v,step:()=>time++,rewind:()=>time=0,get day(){return Math.floor(time)}}
}
