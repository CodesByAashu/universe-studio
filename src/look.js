import * as T from 'three'
import stars from './sky/stars.6.json'
import milky from './sky/mw.json'
const files=Object.fromEntries(Object.entries(import.meta.glob('./textures/*.{jpg,png}',{eager:true,query:'?url',import:'default'})).map(([p,u])=>[p.split('/').pop().replace(/^\dk_|(_surface|_atmosphere|_daymap)?\.\w+$/g,''),u]))
const P={sun:['#b83a00','#ff8c1a','#ffe08a'],mercury:['#55504b','#8d857c','#bdb5aa'],venus:['#a8783a','#d9b073','#f0d9a8'],earth:['#123a73','#1f5f99','#4f8a4a'],moon:['#555555','#8c8c8c','#c4c4c4'],mars:['#6e2b17','#b5532d','#d98c5f'],jupiter:['#8a5e44','#c9a27e','#eee0c8'],saturn:['#a88b5c','#cfb583','#ecdcb4'],uranus:['#8fc8cc','#a5dbdd','#bde8e8'],neptune:['#1e3f9e','#3464c9','#5b8ae0']}
const hash=(x,y,z)=>{const s=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453;return s-Math.floor(s)}
function noise(x,y,z){const i=[x,y,z].map(Math.floor),f=[x,y,z].map((v,k)=>{const t=v-i[k];return t*t*(3-2*t)});let r=0
 for(let c=0;c<8;c++){let w=1;const q=i.map((v,k)=>{const b=c>>k&1;w*=b?f[k]:1-f[k];return v+b});r+=w*hash(...q)}return r}
function canvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]}
const toTexture=c=>{const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t}
function paint(b){
 const [c,x]=canvas(256,128),img=x.createImageData(256,128),own=new T.Color(b.color).getStyle()
 const base=new T.Color(own),pal=(P[b.surface]?P[b.surface].map(h=>new T.Color(h)):[base.clone().multiplyScalar(.5),base,base.clone().lerp(new T.Color('#fff'),.3)])
 const banded=['jupiter','saturn','uranus','neptune','venus','banded'].includes(b.surface),tmp=new T.Color()
 for(let j=0;j<128;j++)for(let i=0;i<256;i++){
  const la=(.5-j/128)*Math.PI,lo=i/256*Math.PI*2,px=Math.cos(la)*Math.cos(lo),py=Math.sin(la),pz=Math.cos(la)*Math.sin(lo)
  let n=0;for(let o=0,f=3,a=.5;o<4;o++,f*=2.1,a/=2)n+=a*noise(px*f,py*f,pz*f)
  let v=banded?.5+.4*Math.sin(py*18+n*5)*(b.surface==='uranus'?.2:1):b.surface==='smooth'?.5:(n-.47)*2.4+.5
  v=Math.min(1,Math.max(0,v))*2;tmp.copy(pal[v<1?0:1]).lerp(pal[v<1?1:2],v%1||(v===2?1:0))
  if(b.surface==='jupiter'&&((lo-2)*3)**2+((la+.38)*9)**2<1)tmp.set('#a8432a')
  if(b.surface==='mars'&&Math.abs(py)>.93)tmp.set('#eee8e2')
  tmp.getStyle().match(/\d+/g).forEach((v,k)=>img.data[(j*256+i)*4+k]=v);img.data[(j*256+i)*4+3]=255
 }
 x.putImageData(img,0,0);return toTexture(c)
}
export function surface(b,material){
 const url=files[b.surface]
 if(!url){material.map=paint(b);return}
 material.map=new T.TextureLoader().load(url);material.map.colorSpace=T.SRGBColorSpace
}
export function glow(color,size){
 const [c,x]=canvas(128,128),g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,color);g.addColorStop(.35,color+'66');g.addColorStop(1,color+'00');x.fillStyle=g;x.fillRect(0,0,128,128)
 const s=new T.Sprite(new T.SpriteMaterial({map:toTexture(c),blending:T.AdditiveBlending,depthWrite:false}));s.scale.setScalar(size);s.raycast=()=>{};return s
}
export function label(text){
 const [c,x]=canvas(256,48);x.font='24px system-ui';x.textAlign='center';x.fillStyle='#dfe6ff';x.fillText(text,128,32,250)
 const s=new T.Sprite(new T.SpriteMaterial({map:toTexture(c),sizeAttenuation:false,depthTest:false,transparent:true}));s.scale.set(.16,.03,1);s.center.set(.5,-.4);s.raycast=()=>{};return s
}
const sky=(lon,lat,r=1000)=>new T.Vector3().setFromSphericalCoords(r,T.MathUtils.degToRad(90-lat),T.MathUtils.degToRad(lon))
function cloud(pos,col,size){
 const g=new T.BufferGeometry().setFromPoints(pos);if(col)g.setAttribute('color',new T.Float32BufferAttribute(col.flatMap(c=>c.toArray()),3))
 return new T.Points(g,new T.PointsMaterial({size,sizeAttenuation:false,vertexColors:!!col,color:col?'#fff':'#7f8fc4',transparent:true,opacity:col?1:.22,depthWrite:false}))
}
export function backdrop(){
 const group=new T.Group()
 for(const [min,max,size] of [[-2,2,3.5],[2,4,2.2],[4,9,1.3]]){
  const list=stars.features.filter(s=>s.properties.mag>=min&&s.properties.mag<max)
  group.add(cloud(list.map(s=>sky(...s.geometry.coordinates)),list.map(s=>{const bv=+s.properties.bv||0;return new T.Color(bv<0?'#a9c4ff':bv<.6?'#ffffff':bv<1.2?'#ffe6b5':'#ffc089')}),size))
 }
 const band=milky.features.flatMap(f=>f.geometry.coordinates.flat(2))
 group.add(cloud(band.flatMap(([a,d])=>[0,1,2].map(()=>sky(a+Math.random()*6-3,d+Math.random()*6-3,1100))),null,1.8))
 for(const [name,a,d,n] of [['Andromeda Galaxy',10.7,41.3,500],['Large Magellanic Cloud',80.9,-69.8,600],['Small Magellanic Cloud',13.2,-72.8,300]]){
  group.add(cloud(Array.from({length:n},()=>sky(a+(Math.random()-.5)*(Math.random()*16),d+(Math.random()-.5)*(Math.random()*6),990)),null,2))
  const l=label(name);l.position.copy(sky(a,d,980));l.material.depthTest=true;group.add(l)
 }
 return group
}
