const fs=require('fs')
process.chdir(__dirname)
const image=file=>'data:image/png;base64,'+fs.readFileSync(file).toString('base64')
const list=fs.readFileSync('../Register.csv','utf8').trim().split('\n').slice(1).map(line=>{
 const row=line.split(','),dir='../approach/'+row[16]+'/'
 return {id:row[0],name:row[1],pool:row[18],sheet:image(dir+'spritesheet.png'),still:image('../'+row[5]),
 frames:Object.values(JSON.parse(fs.readFileSync(dir+'spritesheet.json')).frames).map(o=>o.frame)}
})
fs.mkdirSync('review',{recursive:true})
fs.writeFileSync('review/Station-Review-24.html',`<!doctype html><html lang=en><meta charset=utf-8>
<meta name=viewport content="width=device-width,initial-scale=1"><title>Trans-plant • Station review</title>
<style>
*{box-sizing:border-box}body{background:#0b101b;color:#f5ebd3;font:14px monospace;margin:0 auto;max-width:1680px;padding:0 3vw 36px}
header{padding:26px 0 14px}h1{margin:8px 0;font:700 30px system-ui}small{color:#7ddbd0;letter-spacing:2px}
nav{position:sticky;top:0;background:#0b101bf5;display:flex;gap:6px;flex-wrap:wrap;padding:10px 0;border-block:1px solid #334358}
button,select{cursor:pointer;background:#192639;border:1px solid #425268;padding:8px;color:inherit;font:inherit;border-radius:4px}
button:hover,select:hover{border-color:#72e0ce}#play{color:#101824;background:#ffc378;min-width:74px}
main{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,var(--size)),1fr));gap:12px;margin-top:16px}
article{background:#101925;border:1px solid #27374a;text-align:center;padding:9px 0 0;overflow:hidden;border-radius:5px}
canvas{display:block;margin:0 auto;max-width:100%;image-rendering:pixelated}
footer{border-top:1px solid #29374a;background:#172232;text-align:left;padding:10px;line-height:1.5}
span{color:#ffc378}p{margin:3px 0 0;color:#9db1c5;font-size:12px}b{font-size:13px}
</style>
<header><small>TRANS-PLANT &nbsp; / &nbsp; ART REVIEW</small><h1>Station approaches</h1>
<p>24 stations · 8 resident pools · 12 FPS · Cockpit mockup without bobbing</p></header>
<nav><select id="scale" aria-label="Preview size"><option value="1">1× Cruise</option><option value="2">2×</option><option value="3">3×</option><option value="0">Cockpit</option></select>
<select id="pool" aria-label="Resident pool"><option value="">All residents</option></select>
<select id="station" aria-label="Station"><option value="">All stations</option></select>
<button id="play">Pause</button><button id="step">Step +1</button><button id="compare">Show stills</button></nav>
<main></main><script>
const items=${JSON.stringify(list)},$=id=>document.getElementById(id),grid=document.querySelector('main')
function load(src){const im=new Image();im.src=src;return im}
const bg=load('${image('bg.png')}')
for(const pool of [...new Set(items.map(i=>i.pool))].sort())$('pool').add(new Option(pool,pool))
for(const item of items){
 $('station').add(new Option(item.id+' '+item.name,item.id))
 item.sheet=load(item.sheet);item.still=load(item.still)
}
let visible=[],running=true,still=false,tick=0,last=0
function layout(){
 let n=+$('scale').value,w=n?168*n:960,h=n?118*n:640
 grid.style.setProperty('--size',w+2+'px');grid.replaceChildren()
 visible=items.filter(i=>(!$('pool').value||i.pool===$('pool').value)&&(!$('station').value||i.id===$('station').value))
 for(let i of visible){
 let box=document.createElement('article')
 box.innerHTML='<canvas></canvas><footer><span>'+i.id.slice(4)+'</span> <b>'+i.name+'</b><p>'+i.pool+' · '+i.frames.length/12+'s · <output></output></p></footer>'
 grid.append(box);let c=box.querySelector('canvas');c.width=w;c.height=h
 i.ctx=c.getContext('2d');i.ctx.imageSmoothingEnabled=false;i.label=box.querySelector('output')
 }
 draw()
}
function draw(){
 let n=+$('scale').value
 for(const i of visible){
 let c=i.ctx,k=tick%i.frames.length,f=i.frames[k],s=n||3
 c.clearRect(0,0,c.canvas.width,c.canvas.height)
 if(!n)c.drawImage(bg,0,0)
 c.drawImage(still?i.still:i.sheet,still?0:f.x,still?0:f.y,168,118,n?0:228,n?0:119,168*s,118*s)
 i.label.value=still?'still':(k+1)+'/'+i.frames.length
 }
}
function mode(run,original){
 running=run;still=original;last=performance.now()
 $('play').textContent=running&&!still?'Pause':'Play';$('compare').textContent=still?'Show motion':'Show stills';draw()
}
$('compare').onclick=()=>mode(running,!still)
$('play').onclick=()=>mode(still||!running,false)
$('step').onclick=()=>{tick++;mode(false,false)}
$('pool').onchange=()=>{$('station').value='';layout()}
$('station').onchange=()=>{$('pool').value='';layout()}
$('scale').onchange=layout
function loop(now){
 if(running&&!still){
 let frames=Math.floor((now-last)*12/1000)
 if(frames>0){tick+=frames;last+=frames*1000/12;draw()}
 }
 requestAnimationFrame(loop)
}
Promise.all([bg,...items.flatMap(i=>[i.sheet,i.still])].map(im=>im.decode())).then(()=>{layout();last=performance.now();requestAnimationFrame(loop)})
</script></html>`)
