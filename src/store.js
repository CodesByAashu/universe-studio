let db
const open=()=>db??=new Promise((ok,no)=>{const r=indexedDB.open('universe-studio',1);r.onupgradeneeded=()=>r.result.createObjectStore('u',{keyPath:'id'});r.onsuccess=()=>ok(r.result);r.onerror=()=>{db=null;no(r.error)}})
async function run(mode,fn){const d=await open();return new Promise((ok,no)=>{const t=d.transaction('u',mode),r=fn(t.objectStore('u'));t.oncomplete=()=>ok(r.result);t.onabort=()=>no(t.error)})}
export const all=()=>run('readonly',s=>s.getAll())
export const put=u=>run('readwrite',s=>s.put(u))
export const remove=id=>run('readwrite',s=>s.delete(id))
