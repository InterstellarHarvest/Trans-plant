// Run from docs/station-approaches with node motion/batch4.js.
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
// Machine cycle with a short pause at both ends of the stroke.
function travel(n){return round(n*Math.min(1,Math.max(0,.5-.67*cos(phase))))}
function archive(){
 let y=78+travel(7)
 area(29,85,9,5,(x,j)=>pixel(x,j,'h'))
 ;['evssssqbe','ijjjiebbg','egsqqppbe','eqqbbpbbe','ggggggggh'].forEach((s,j)=>stroke(29,y+j,s))
 for(let k=0;k<4;k++){
 let x=74+19*k
 area(x-3,42+k*7,6,14,(i,j,c)=>{
 if('df'.includes(c))pulse(i,j,9+k*3+round((j-42-k*7)/4),'drsvsrdd')
 })
 }
 for(let i=0;i<8;i++)glow(69+11*i,87+round(i*.65),10+i,'pswvq')
 pulse(44,10,2,'frvdf')
}
function relay(){
 for(let side of [-1,1]){
 area(side<0?40:84,58,44,10,(x,y,c)=>{
 if('tvwxnh'.includes(c))pulse(x,y,10-round(Math.abs(x-83.5)/4),'xtcict')
 })
 area(79,side<0?39:66,9,24,(x,y,c)=>{
 if('enhlic'.includes(c))pulse(x,y,12+round(Math.abs(y-65)/3),'ntcic')
 })
 }
 area(77,7,14,104,(x,y,c)=>{
 if((y<=32||y>=93)&&'enhl'.includes(c))pulse(x,y,16+round(Math.abs(x-84)/2),'nhicn')
 })
}
function yard(){
 // Raise the tackle, keeping both cables attached to the load.
 let lift=travel(5)
 area(70,51,12,6,(x,y)=>pixel(x,y,'c'))
 for(let y=47;y<52-lift;y++)stroke(74,y,'blnb')
 for(let side of [-1,1]){
 for(let y=56;y<=63;y++)stroke((side<0?62:86)+side*(y-63),y,'ccc')
 for(let y=54-lift;y<=63;y++){
 let dx=round(4+8*(y-54+lift)/(9+lift))
 stroke(75+side*dx,y,side<0?'jln':'nlj')
 }
 }
 ;['ajmlllllia','bllllllnnj','bllmlllnnj','bjjbbbbbjj'].forEach((s,j)=>stroke(71,52-lift+j,s))
 // Stagger the weld arc and falling hot metal.
 let x=61+round(22*(1-cos(phase)))
 let y=x<65?78:x>95?78:80
 if(t%6<5){stroke(x-2,y,'twuwt');stroke(x-1,y-1,'vrv')}
 for(let j=0;j<6;j++){
 let age=mod(t-5*j,6)
 if(age<5)pixel(x+(j%2?1:-1)*(age+1),y+1+round(.31*age*age),'umlot'[age])
 }
}
function terminal(){
 // Commuter slips behind the doorway at both ends.
 let x=105+round(48*(.5-.5*cos(phase/2)))
 ;['    fgggggff   ','  gggggggggff  ',' fwtqtqtqtqtgk ','hfffffffffffffg','mkdddddddddddkd','  obbboobbbbo  '].forEach((s,j)=>{
 for(let i=0;i<s.length;i++)if(s[i]!==' '&&x+i>=120&&x+i<=149)pixel(x+i,85+j,s[i])
 })
 for(let i=0;i<6;i++)glow(126+i*6,94,4+i*4,'opuwup')
 for(let i of [127,138])glow(i+2,83,13,'opulllupo')
 pulse(129,33,1,'hipupih')
}
function market(){
 let y=75+travel(12)
 for(let j=74;j<88;j++)if(j!==79&&j!==80)stroke(69,j,'mjeejm')
 ;['kggggk','jchchj','jffffj','mbbbbm','oooooo'].forEach((s,j)=>{
 if(y+j!==79&&y+j!==80)stroke(69,y+j,s)
 })
 for(let [x,y,start] of [[35,58,1],[57,58,9],[78,40,13],[99,57,18],[121,73,23],[97,81,27],[48,81,31]]){
 area(x-10,y-3,20,7,(i,j,c)=>{
 if('hfc'.includes(c))pulse(i,j,start+round((i-x)/5),'hfcgggccffhdd')
 })
 }
}
function solar(){
 for(let side of [-1,1])area(side<0?10:93,28,65,63,(x,y,c)=>{
 if(!'esuo'.includes(c))return
 let dx=Math.abs(x-84)
 if(dx<22||y>94-(dx-30)*.73)return
 let bank=Math.floor((y-28+(dx-74)*.39)/9)
 let delay=3*bank+round((74-dx)*.19)+(side>0?4:0)
 pulse(x,y,delay,c==='e'?'uwwu':'wnxmnw')
 })
 for(let i=0;i<6;i++)glow(79+i*2,67,15+i,'uwxwu')
 pulse(84,22,10,'suxus')
}
for(let [id,N0,draw] of [['16',24,archive],['17',24,relay],['18',36,yard],['19',36,terminal],['20',36,market],['21',24,solar]]){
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
