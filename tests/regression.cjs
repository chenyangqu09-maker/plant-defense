// Run from repository root with node tests/regression.cjs.
// Headless rules tests. Canvas calls are stubbed, visual checks are separate.
const vm=require('node:vm'), fs=require('node:fs')
const noop=()=>{}, gradient={addColorStop:noop};
const el=()=>{const e={width:800,height:600,style:{},appendChild:noop,addEventListener:noop,setAttribute:noop,classList:{add:noop,remove:noop,toggle:noop},getBoundingClientRect:()=>({left:0,top:0,width:800,height:600})};
const ctx=new Proxy({canvas:e,getTransform:()=>({a:1,b:0,c:0,d:1,e:0,f:0}),measureText:t=>({width:10*String(t).length}),createLinearGradient:()=>gradient,createRadialGradient:()=>gradient},{get:(x,k)=>x[k]??noop});e.getContext=()=>ctx;return e}
const box={document:{body:el(),head:el(),documentElement:el(),getElementById:el,createElement:el,addEventListener:noop},devicePixelRatio:1,localStorage:{getItem:()=>null,setItem:noop,removeItem:noop},performance,console,setTimeout:noop,clearTimeout:noop,getComputedStyle:()=>({display:'none'}),addEventListener:noop,requestAnimationFrame:noop,navigator:{getGamepads:()=>[]}}
box.window=box
vm.createContext(box)
const run=(s,name)=>vm.runInContext(s,box,{filename:name,timeout:85000})
for(const m of fs.readFileSync('index.html','utf8').matchAll(/script src="([^"]+)"/g))run(fs.readFileSync(m[1].split("?")[0],'utf8'),m[1])
for (const suite of ["rules.js","simulation.js","tide.js","orbit.js","forge.js"]) {
  run('(()=>{\n'+fs.readFileSync(__dirname+'/'+suite,'utf8')+'\n})()',suite);
}
