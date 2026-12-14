import {defineConfig} from 'vite'
import config from './vercel.json' with {type:'json'}
const rewrite=s=>{s.middlewares.use((q,_,n)=>{if(/^\/app(\?|$)/.test(q.url))q.url='/app/index.html';n()})}
export default defineConfig({appType:'mpa',plugins:[{name:'app-route',configureServer:rewrite,configurePreviewServer:rewrite}],
 preview:{headers:Object.fromEntries(config.headers[0].headers.map(h=>[h.key,h.value]))},
 build:{sourcemap:false,rollupOptions:{input:['index.html','app/index.html','404.html']}}})
