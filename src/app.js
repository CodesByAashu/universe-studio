import './style.css'
import {createScene} from './scene.js'
import * as D from './data.js'
import * as db from './store.js'
const $=s=>document.querySelector(s)
const h=(tag,props={},...kids)=>{const e=Object.assign(document.createElement(tag),props);e.append(...kids);return e}
let list=[],u,sel=null,timer,toastTimer,scene,dirty=false
const say=m=>{$('#toast').textContent=m;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').textContent='',5000)}
const status=m=>$('#status').textContent=m
async function save(){
 clearTimeout(timer);if(!dirty)return
 dirty=false
 try{await db.put(structuredClone(u));status('Saved in this browser')}catch{dirty=true;status('Not saved');say('Could not save (storage may be full or blocked). Export to keep your work.')}
}
function changed(){u.updated=Date.now();dirty=true;status('Saving…');clearTimeout(timer);timer=setTimeout(save,600)}
function redraw(){changed();scene?.load(u.bodies);tree()}
function pick(id){sel=id;scene?.select(id);tree();form()}
function tree(){
 const row=(b,d)=>[h('button',{className:`d${d}`,textContent:`${b.name} (${b.type})`,ariaPressed:String(b.id===sel),onclick:()=>pick(b.id)}),...u.bodies.filter(c=>c.parent===b.id).flatMap(c=>row(c,d+1))]
 $('#tree').replaceChildren(...u.bodies.filter(b=>!b.parent).flatMap(b=>row(b,0)))
}
function insert(b){if(u.bodies.length>=D.MAX_BODIES)return say('Object limit reached.');u.bodies.push(b);redraw();pick(b.id)}
function add(type){
 const cur=u.bodies.find(b=>b.id===sel),want=type==='moon'?'planet':'star'
 const parent=type==='star'?null:(cur?.type===want?cur:u.bodies.find(b=>b.type===want))?.id??null
 if(type==='moon'&&!parent)return say('Add a planet first.')
 const n=u.bodies.filter(b=>b.parent===parent).length
 insert(D.body(type,{parent,...(type==='planet'&&{distance:Math.min(200,14+n*7),phase:n*70%360}),...(type==='moon'&&{distance:2.5+n%100}),...(type==='star'&&u.bodies.length&&{distance:45,period:4000})}))
}
const names={radius:'Radius',mass:'Mass (Earths, information only)',distance:'Orbit distance',period:'Orbit period (days, 0 = still)',inclination:'Inclination (degrees)',eccentricity:'Eccentricity',spin:'Spin',phase:'Starting angle (degrees)'}
function form(){
 const box=$('#props'),b=u.bodies.find(x=>x.id===sel)
 box.hidden=!b
 if(!b)return box.replaceChildren()
 const field=(label,key,input)=>{input.value=b[key]??'';input.onchange=()=>{
   if(input.type==='number'){const[a,z]=D.LIMITS[key],v=input.valueAsNumber;if(Number.isFinite(v))b[key]=Math.min(z,Math.max(a,v));input.value=b[key]}
   else b[key]=key==='parent'?input.value||null:input.value.trim()||b[key]
   redraw()};return h('label',{},label,input)}
 const options=a=>h('select',{},...a.map(([v,t])=>new Option(t,v)))
 const button=(textContent,onclick,className='')=>h('button',{textContent,onclick,className})
 const parents=u.bodies.filter(p=>p.type===(b.type==='moon'?'planet':'star')).map(p=>[p.id,p.name])
 const more=Object.entries(names).filter(([k])=>!['radius','distance','period'].includes(k))
 const num=([k,l])=>field(l,k,h('input',{type:'number',step:'any',min:D.LIMITS[k][0],max:D.LIMITS[k][1]}))
 box.replaceChildren(button('Close',()=>pick(null)),field('Name','name',h('input',{maxLength:60})),field('Color','color',h('input',{type:'color'})),field('Surface','surface',options(D.SURFACES.map(s=>[s,s]))),
  ...(b.type==='star'?[]:[field('Orbits','parent',options([...(b.type==='planet'?[['','Scene center']]:[]),...parents]))]),
  ...['radius','distance','period'].map(k=>num([k,names[k]])),h('details',{},h('summary',{textContent:'More settings'}),...more.map(num)),
  h('div',{className:'row'},
   button('Focus',()=>scene?.focus()),
   button('Duplicate',()=>insert(D.body(b.type,{...b,id:D.uid(),name:`${b.name} copy`,phase:(b.phase+30)%360}))),
   button('Reset',()=>{Object.assign(b,D.body(b.type,{id:b.id,name:b.name,parent:b.parent}));redraw();form()}),
   button('Delete',()=>{
    const gone=new Set([b.id]);for(let i=0;i<2;i++)for(const x of u.bodies)if(gone.has(x.parent))gone.add(x.id)
    if(!confirm(`Delete ${b.name} and anything orbiting it (${gone.size} total)?`))return
    u.bodies=u.bodies.filter(x=>!gone.has(x.id));sel=null;redraw();pick(null)},'danger')))
}
function menu(){$('#projects').replaceChildren(...list.map(p=>new Option(p.name,p.id)));$('#projects').value=u.id}
function show(next){u=next;sel=null;if(!list.includes(u))list.push(u);$('#name').value=u.name;scene?.load(u.bodies);scene?.rewind();pick(null);menu();status('Saved in this browser')}
async function create(next){await save();show(next);dirty=true;await save()}
async function init(){
 try{scene=createScene($('#view'),pick)}catch{$('#view').dataset.error='3D view unavailable: WebGL could not start. You can still manage and export projects.'}
 try{let bad=0;for(const r of await db.all())try{list.push(D.universe(r))}catch{bad++}
  if(bad)say(`${bad} damaged saved project(s) were skipped.`)}catch{say('Browser storage is unavailable. Export your work before leaving.')}
 list.sort((a,b)=>b.updated-a.updated)
 if(list[0])show(list[0]);else await create(D.sample())
 const on=(id,fn)=>$(id).onclick=fn
 on('#objects',()=>$('#side').hidden=!$('#side').hidden)
 $('#projects').onchange=async e=>{const next=list.find(p=>p.id===e.target.value);await save();show(next)}
 $('#name').onchange=e=>{u.name=e.target.value.trim().slice(0,60)||u.name;e.target.value=u.name;changed();menu()}
 on('#new',()=>create(D.sample()))
 on('#save',()=>{dirty=true;save()})
 on('#copy',()=>create({...structuredClone(u),id:D.uid(),name:`${u.name} copy`.slice(0,60)}))
 on('#del',async()=>{if(!confirm(`Delete "${u.name}" permanently?`))return;clearTimeout(timer);dirty=false;try{await db.remove(u.id)}catch{return say('Could not delete.')}list=list.filter(p=>p!==u);list[0]?show(list[0]):await create(D.sample());say('Universe deleted.')})
 on('#export',()=>{const a=h('a',{href:URL.createObjectURL(new Blob([JSON.stringify(u,null,1)],{type:'application/json'})),download:`${u.name.replace(/[^\w-]+/g,'_')}.universe.json`});a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);say('Export started.')})
 $('#import').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return
  try{if(!f.name.endsWith('.json')||f.size>D.MAX_BYTES)throw Error('Choose a .json file under 500 KB.');await create({...D.parse(await f.text()),id:D.uid()});say('Imported as a new universe.')}catch(x){say(`Import failed. ${x.message}`)}}
 for(const t of D.TYPES)on(`#add-${t}`,()=>add(t))
 $('#play').textContent=scene?.playing?'Pause':'Play'
 on('#play',e=>e.target.textContent=scene?.toggle()?'Pause':'Play')
 on('#step',()=>scene?.step());on('#rewind',()=>scene?.rewind());on('#home',()=>scene?.reset())
 $('#speed').oninput=e=>scene?.setSpeed(+e.target.value)
 setInterval(()=>$('#day').textContent=`Day ${scene?.day??0}`,200)
 addEventListener('visibilitychange',()=>document.hidden&&save())
}
init()
