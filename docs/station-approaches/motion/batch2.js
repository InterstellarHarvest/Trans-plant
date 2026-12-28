// Run from docs/station-approaches with node motion/batch2.js.
// Colors use the approved PNG's first-occurrence palette order.
const {PNG}=require('pngjs'),fs=require('fs'),assert=require('node:assert/strict')
process.chdir(__dirname)
const W=168,H=118,{round,sin,cos,PI}=Math
let base,p,N,t,phase
const at=(x,y)=>round(y)*W+round(x)
const mod=(x,n=N)=>((x%n)+n)%n
function pixel(x,y,c){if(base[at(x,y)]!==' ')p[at(x,y)]=c}
function stroke(x,y,c){for(let i=0;i<c.length;i++)pixel(x+i,y,c[i])}
function pulse(x,y,start,colors){let i=mod(t-start);if(i<colors.length)pixel(x,y,colors[i])}
function area(x,y,w,h,fn){for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)fn(i,j,base[at(i,j)])}
function point(path,f){
 let k=Math.min(path.length-2,Math.floor(f*(path.length-1))),a=path[k],b=path[k+1]
 return a.map((v,i)=>round(v+(b[i]-v)*(f*(path.length-1)-k)))
}
function harvest(){
 // Successive grow-light banks beneath the glass. Keep the ribs fixed.
 for(let [x,y,w,h,start] of [[52,29,46,6,0],[39,42,62,6,8],[26,57,81,12,16]]){
 area(x,y,w,h,(i,j,c)=>{
 const q=mod(t-start-Math.floor((i-x)/10))
 if(q<7)pixel(i,j,(q<2||q>=5?{d:'c',c:'e'}:{b:'d',d:'e',c:'e',e:'n'})[c]||c)
 })}
 for(let k=0;k<2;k++){
 let level=round(4+3*sin(phase+k*PI))
 for(let j=0;j<8;j++)stroke(77+9*k,79-j,j<level?'st':'xw')
 }
 for(let k=0;k<6;k++)pulse(125+4*k,87,3*k,'vupnu')
 pulse(118,18,24,'ihnhi')
}
function foundry(){
 // Lift the original sling and its container as a rigid unit.
 let rise=round(3.5*(1-cos(phase)))
 area(6,54,21,24,(x,y)=>{p[at(x,y)]=' '})
 area(6,54,21,24,(x,y,c)=>{
 if(c===' '||y-rise<48)return
 p[at(x,y-rise)]=c
 })
 for(let y=48;y<55-rise;y++)for(let x=14;x<=19;x++)p[at(x,y)]=base[at(x,50)]
 for(let [x,s] of [[60,0],[90,13]])area(x,71,16,10,(i,j,c)=>{
 let a=sin(phase*3+s+(i-x)*.26)+.55*sin(phase*7+j*.25+s)
 if(a>.22)pixel(i,j,({i:'j',j:'m',m:'o',o:'x',x:'v'})[c]||c)
 if(a<-.57)pixel(i,j,({v:'x',x:'o',o:'m',m:'j'})[c]||c)
 })
 pulse(75,30,10,'imxmi');pulse(134,27,27,'imxmi')
}
function pelagia(){
 // A wave follows the spiral before reaching each hanging chamber.
 let path=[[48,38],[52,37],[53,33],[49,30],[42,30],[38,34],[39,40],[44,46],[51,49],[57,51],[58,56],[55,62],[49,65]]
 for(let j=0;j<8;j++){let v=mod(t-j);if(v>29)continue
 let [x,y]=point(path,v/29)
 stroke(x,y,j<3?'qx':'wp');pixel(x,y-1,j<2?'n':'q')}
 for(let [x,y,r,s] of [[32,64,5,18],[44,76,10,24],[69,83,5,30],[77,74,5,34],[87,90,4,38]]){
 area(x-r,y-r,2*r+1,2*r+1,(i,j,c)=>{
 let a=mod(t-s-Math.floor((j-y+r)/2));if(a>10)return
 pixel(i,j,(a>2&&a<8?{s:'v',r:'w',v:'x',w:'x'}:{s:'r',r:'v',v:'w',w:'x'})[c]||c)
 })}
 for(let j=0;j<8;j++)pulse(127+3*j,65+j,2*j,'fqnf')
}
function cut(){
 let y=round(46+30*(.5-.5*cos(phase)))
 for(let k=0;k<5;k++){
 for(let x=40;x<=46;x++)p[at(x,57+k)]=base[at(x,51+k)]
 for(let x=40;x<=46;x++)p[at(x,y+k)]=base[at(x,57+k)]
 }
 // Narrow work train behind the bridge rail.
 let u=mod(t-5)
 if(u<36)for(let j=0;j<7;j++){
 let x=55+u-j;if(x>=55&&x<=83){pixel(x,35,j===0?'x':j===4?'a':'w');pixel(x,34,j===4?'a':'u')}}
 for(let k=0;k<6;k++)pulse(69+4*k,84,2*k+12,'uuxdvu')
 pulse(66,30,0,'udxu');pulse(85,30,19,'udxu')
}
function queue(){
 // Independent traffic lanes on the resin ridges.
 for(let [start,path] of [[0,[[65,18],[63,26],[61,33],[58,41],[53,49],[49,56],[42,62],[34,66]]],[12,[[17,52],[23,57],[29,62],[36,66],[43,70],[53,74],[62,77],[70,80]]],[21,[[121,85],[114,86],[107,86],[100,84],[94,81],[88,78],[81,77],[75,76]]]]){
 for(let delay of [0,6,12]){
 let f=mod(t-start-delay)
 if(f>=21)continue
 let [x,y]=point(path,f/20)
 stroke(x-1,y,'add');stroke(x-1,y-1,'kwh');pixel(x,y+1,'a')
 }}
 for(let [x,y,d] of [[45,48,2],[32,44,11],[58,60,19],[73,77,26],[102,81,32]])
 area(x-4,y-2,9,5,(i,j,c)=>{if(mod(t-d)<6)pixel(i,j,({f:'w',v:'x',o:'v',w:'t'})[c]||c)})
}
function third(){
 // Three paths run toward incompatible vanishing points.
 let routes=[[[61,59],[70,49],[79,39],[88,29],[97,19]],[[103,36],[111,45],[118,54],[126,63],[134,72]],[[146,83],[128,83],[110,83],[92,83],[74,83],[56,83],[38,83]]]
 routes.forEach((route,k)=>{
 for(let d=0;d<6;d++){
 let f=mod(t-k*8-d)
 if(f>17)continue
 let [x,y]=point(route,f/17)
 stroke(x-1,y,d<2?'jgf':d<4?'orr':'nno')
 if(d<2){pixel(x,y-1,'j');pixel(x,y+1,'r')}
 }})
 area(72,93,34,13,(x,y,c)=>{if('rjvu'.includes(c)&&mod(t-(y-93)*2)<6)pixel(x,y,'g')})
}
for(let [id,N0,draw] of [['02',36,harvest],['03',36,foundry],['04',48,pelagia],['05',36,cut],['07',36,queue],['09',24,third]]){
 N=N0
 let src=PNG.sync.read(fs.readFileSync('../logical/STA-'+id+'.png')),keys=' abcdefghijklmnopqrstuvwxyz',colors=[]
 base=Array.from({length:W*H},(_,i)=>{let c=src.data.readUInt32BE(4*i);if(!colors.includes(c))colors.push(c);return keys[colors.indexOf(c)]})
 let atlas=new PNG({width:W*6,height:H*N/6}),frames={},dirs=['frames/'+id,'candidates/STA-'+id]
 for(let d of dirs)fs.mkdirSync(d,{recursive:true})
 let paths=[],changes=new Set()
 for(t=0;t<N;t++){
 phase=2*PI*t/N;p=base.slice();draw()
 let frame=new PNG({width:W,height:H}),x=t%6*W,y=Math.floor(t/6)*H,key='f'+String(t).padStart(2,'0')
 frames[key]={frame:{x,y,w:W,h:H},rotated:false,trimmed:false,spriteSourceSize:{x:0,y:0,w:W,h:H},sourceSize:{w:W,h:H}}
 for(let i=0;i<p.length;i++){if(!keys.includes(p[i]))throw Error(i)
 if(p[i]!==base[i])changes.add(i)
 let c=colors[keys.indexOf(p[i])];assert(c!==undefined);frame.data.writeUInt32BE(c,i*4);atlas.data.writeUInt32BE(c,4*((y+Math.floor(i/W))*atlas.width+x+i%W))}
 fs.writeFileSync(dirs[0]+'/'+key+'.png',PNG.sync.write(frame));paths.push(p)
 }
 let dif=paths.map((a,i)=>a.reduce((s,c,j)=>s+(c!==paths[mod(i-1)][j]),0))
 let png=PNG.sync.write(atlas)
 fs.writeFileSync(dirs[1]+'/spritesheet.png',png)
 fs.writeFileSync(dirs[1]+'/spritesheet.json',JSON.stringify({frames,meta:{image:'spritesheet.png',scale:'1',size:{w:atlas.width,h:atlas.height}}},null,2))
 console.log(id,png.length,changes.size,dif.join(','))
}
