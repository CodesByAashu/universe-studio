import './style.css'
import {createScene} from './scene.js'
import {sample} from './data.js'
const el=document.querySelector('#preview')
try{createScene(el).load(sample().bodies)}catch{el.dataset.error='The 3D preview needs WebGL.'}
document.querySelector('#year').textContent=new Date().getFullYear()
