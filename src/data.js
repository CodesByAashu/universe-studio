export const MAX_BODIES=200,MAX_BYTES=500000,TYPES=['star','planet','moon'],SURFACES=['smooth','banded','rocky','sun','mercury','venus','earth','moon','mars','jupiter','saturn','uranus','neptune']
export const LIMITS={radius:[.1,8],mass:[0,1e6],distance:[0,200],period:[0,1e5],inclination:[-90,90],eccentricity:[0,.8],spin:[-10,10],phase:[0,360]}
export const uid=()=>crypto.randomUUID()
const text=(v,d)=>typeof v==='string'&&v.trim()?v.trim().slice(0,60):d
export function body(type,o={}){
 if(!TYPES.includes(type))throw Error('Unknown object type.')
 const [radius,mass,color,distance,period]={star:[4,333000,'#ffc56b',0,0],planet:[1,1,'#5aa9d6',14,365],moon:[.35,.01,'#b9b7b2',2.5,27]}[type]
 const b={id:text(o.id,uid()),type,name:text(o.name,type[0].toUpperCase()+type.slice(1)),parent:typeof o.parent==='string'?o.parent:null,color:/^#[0-9a-f]{6}$/i.test(o.color)?o.color:color,surface:SURFACES.includes(o.surface)?o.surface:'smooth'}
 const def={radius,mass,distance,period,inclination:0,eccentricity:0,spin:1,phase:0}
 for(const [k,[a,z]] of Object.entries(LIMITS)){const v=o[k]===undefined?def[k]:o[k];if(!Number.isFinite(v)||v<a||v>z)throw Error(`${k} must be between ${a} and ${z}.`);b[k]=v}
 return b
}
export function universe(o){
 if(o?.version!==1)throw Error('Unsupported or missing file version.')
 if(!Array.isArray(o.bodies)||o.bodies.length>MAX_BODIES)throw Error(`A universe needs a list of at most ${MAX_BODIES} objects.`)
 const bodies=o.bodies.map(b=>body(b?.type,b)),ids=new Map(bodies.map(b=>[b.id,b]))
 if(ids.size!==bodies.length)throw Error('Object IDs must be unique.')
 for(const b of bodies){const p=ids.get(b.parent)
  if(b.type==='star')b.parent=null
  else if(b.type==='moon'?p?.type!=='planet':b.parent&&p?.type!=='star')throw Error(`${b.name} has an invalid parent.`)}
 return{version:1,id:text(o.id,uid()),name:text(o.name,'Untitled universe'),updated:Number.isFinite(o.updated)?o.updated:Date.now(),bodies}
}
export function parse(s){if(s.length>MAX_BYTES)throw Error('File is larger than 500 KB.');let o;try{o=JSON.parse(s)}catch{throw Error('File is not valid JSON.')}return universe(o)}
export function sample(name='Solar System'){
 const sun=body('star',{name:'Sun',surface:'sun',radius:4}),bodies=[sun]
 const add=(type,name,parent,surface,radius,mass,distance,period,eccentricity,inclination)=>{const b=body(type,{name,parent:parent.id,surface,radius,mass,distance,period,eccentricity,inclination,phase:bodies.length*67%360});bodies.push(b);return b}
 const planet=(...a)=>add('planet',a[0],sun,a[0].toLowerCase(),...a.slice(1)),moon=(n,p,r,d,t,s='moon')=>add('moon',n,p,s,r,.012,d,t,0,0)
 planet('Mercury',.5,.055,8,88,.206,7);planet('Venus',.9,.815,11.5,224.7,.007,3.4)
 moon('Moon',planet('Earth',1,1,15.5,365.25,.017,0),.27,2,27.3)
 planet('Mars',.65,.107,20,687,.093,1.85)
 const j=planet('Jupiter',2.6,317.8,28,4333,.048,1.3);moon('Io',j,.25,3.6,1.77,'rocky');moon('Ganymede',j,.35,5,7.15)
 moon('Titan',planet('Saturn',2.2,95.2,39,10759,.054,2.5),.35,5.6,15.9,'venus')
 planet('Uranus',1.5,14.5,48,30687,.047,.8);planet('Neptune',1.45,17.1,57,60190,.009,1.8)
 return universe({version:1,name,bodies})
}
