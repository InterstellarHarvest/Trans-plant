// Run from docs/station-approaches with node motion/batch5.js.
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
// Keep housing, attachment points and silhouette on the native grid.
function glow(x,y,start,c){
 for(let j=-1;j<=1;j++)pulse(x+j,y,start+Math.abs(j),c)
}
function fault(){
 // Follow the mineral vein behind the bridge.
 area(55,17,54,80,(x,y,c)=>{
 if('nopst'.includes(c))pulse(x,y,round((94-y)*.32),({n:'noosson',o:'osppso',s:'sppvvpps',p:'pvvvvp',t:'tnonnt'})[c])
 })
 // Two ore cars travel behind the piers and diagonal braces.
 for(let delay of [0,10]){
 let left=36+round(98*t/N)-delay
 for(let x=left;x<left+8;x++){
 if(!((x>=47&&x<=66)||(x>=78&&x<=103)||(x>=114&&x<=125)))continue
 for(let y=62;y<=65;y++)if('abcfgl'.includes(base[at(x,y)])){
 pixel(x,y,['bonssnob','jrrrrrrh','hqqqqqqk','babbbaab'][y-62][x-left])
 }
 }
 }
 for(let x of [43,72,108,131])glow(x,64,round((x-36)*N/98),'qruurq')
}
function post(){
 // Double transmission, followed by an acknowledgement on the receiver.
 for(let start of [0,5]){
 area(107,13,4,3,(x,y,c)=>{if('prs'.includes(c))pulse(x,y,start,'txet')})
 glow(109,30,start+1,'utxm')
 }
 area(74,13,13,13,(x,y,c)=>{
 if('spr'.includes(c))pulse(x,y,10+round((y-13)*.3),'rtxtr')
 })
 for(let [x,y,w,d] of [[23,90,22,0],[46,92,24,5],[75,92,26,10],[113,82,21,15]]){
 area(x,y,w,6,(i,j,c)=>{
 if('tux'.includes(c))pulse(i,j,d+round((i-x)*.35),'txmmxtu')
 })
 }
 area(51,80,14,8,(x,y,c)=>{
 if('me'.includes(c))pulse(x,y,12+round((x-51)*.4),'hwhe')
 })
}
function vault(){
 // A light pass moves up through the leaf veins without changing their outline.
 area(64,29,39,29,(x,y,c)=>{
 let k=round((55-y)*.55+Math.abs(x-84)*.3)
 if('stu'.includes(c))pulse(x,y,k,({s:'stttttss',t:'ttuuuutt',u:'uuxxxxuu'})[c])
 })
 for(let x of [74,78,83,88,92])glow(x,64,round(Math.abs(x-83)*.5),'fgggeeggff')
 // Condensation beads at the edge of the reflection, then slides down.
 if(t<31){
 let y=34+round(20*Math.pow(Math.max(0,t-8)/22,1.65))
 let x=65-round(Math.min(2,(y-34)/3))
 if(t>4&&t<29){
 stroke(x-1,y,'pro');stroke(x-1,y+1,'qpn');pixel(x,y+2,'n')
 if(t>11)pixel(x,y-1,'p')
 }else pixel(x,y,'q')
 }
}
for(let [id,N0,draw] of [['22',36,fault],['23',24,post],['24',36,vault]]){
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
