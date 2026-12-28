// Run from docs/station-approaches with node motion/batch3.js.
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
// Keep housing, attachment points and silhouette on the native grid.
function glow(x,y,start,c){
 for(let j=-1;j<=1;j++)pulse(x+j,y,start+Math.abs(j),c)
}
function barter(){
 // A cargo trolley crosses behind the diagonal truss braces.
 let x=54+round(36*(1-cos(phase)))
 area(x,58,9,5,(i,j,c)=>{
  if('abckqux'.includes(c))pixel(i,j,['qgggggggq','xvvvvvvvx','xwxxwxxwx','xwwwwwwwx','bbuuuuubb'][j-58][i-x])
 })
 // A tracking reflection follows the dish. Receiver flashes on lock.
 area(102,17,30,23,(i,j,c)=>{
 let f=mod(t-2)-round((i-102)*.55+(j-18)*.18)
 if(f>=0&&f<4&&'dglr'.includes(c))pixel(i,j,f===2?'o':'l')
 })
 for(let a of [21,25])glow(124,19,a,'fto')
 for(let [i,j,s] of [[66,80,3],[76,81,10],[92,81,18],[101,79,29],[126,76,23]])glow(i,j,s,'irttlrf')
 pulse(79,22,3,'pnptp')
}
function crown(){
 // Convection is clipped to the hot material. Armor stays in shadow.
 area(62,48,44,28,(x,y,c)=>{
 let r=Math.hypot(x-84,(y-62)*1.27)
 if(r>21||!'duv'.includes(c))return
 let a=Math.atan2(y-62,x-84)
 let v=sin(.55*r-2*phase+sin(3*a+phase))+.45*cos(.6*x+.43*y+phase*3)
 if(v>.55)pixel(x,y,c==='d'?'u':'v')
 else if(v<-.6)pixel(x,y,c==='v'?'u':'d')
 })
 for(let [sign,delay] of [[1,0],[-1,8]])area(sign>0?92:11,21,65,56,(x,y,c)=>{
 let r=Math.hypot(x-84,y-72)
 let age=mod(t-delay-round((r-37)*.48)-round(Math.abs(x-84)*.1))
 if(r>36&&age<6&&'ijed'.includes(c))pixel(x,y,age===2||age===3?'d':({j:'i',i:'e',e:'d',d:'d'})[c])
 })
 pulse(84,10,5,'ieuvue')
 for(let x of [19,148])glow(x,94,18,'pdur')
}
function measures(){
 // Sequentially light the recesses of the stone arcade.
 const arch=[[22,47],[38,43],[53,39],[68,37],[83,36],[101,37],[116,40],[129,45],[141,51],[149,59],[143,69],[125,79],[101,83],[83,82],[64,82],[43,78],[27,71],[16,60]]
 arch.forEach(([x,y],k)=>{
 let a=mod(t-k*2)
 if(a<6)area(x-3,y-1,7,3,(i,j,c)=>{
 if('arpklhenbcj'.includes(c))pixel(i,j,a<2?'c':a<4?'i':'e')
 })
 })
 area(10,12,39,35,(x,y,c)=>{
 let q=mod(t-3)-round(.41*(x-11)+.17*(y-13))
 if(q>=0&&q<=3&&'icjdf'.includes(c))pixel(x,y,q===1?'q':'d')
 })
 for(let [x,y,k] of [[37,17,14],[20,36,7],[45,24,22]]){
 pulse(x,y,k,'idqqdi')
 for(let d of [-1,1]){pulse(x+d,y,k+1,'dqdi');pulse(x,y+d,k+1,'dqdi')}
 }
 for(let k=0;k<8;k++)pulse(68+4*k,95,18+k,'jidqij')
}
function resort(){
 // Glass lift follows the curve of the hotel tower.
 let [x,y]=point([[37,70],[39,58],[42,48],[46,37],[51,27],[57,19]],(1-cos(phase))*.5)
 ;['gggg','gxwg','gtwg','gnng','bggb'].forEach((s,k)=>stroke(x-1,y+k,s))
 area(64,87,20,6,(i,j,c)=>{
 if('utwv'.includes(c)&&sin(i*.75+j+phase*(j%2?2:-2))>.68)pixel(i,j,c==='w'?'t':'w')
 })
 for(let [i,j,a] of [[62,36,6],[74,53,17],[99,65,23],[111,78,2],[58,47,27]])
 if(mod(t-a)<12)area(i-2,j-2,5,5,(x,y,c)=>{if('nimr'.includes(c))pixel(x,y,'l')})
 for(let k=0;k<9;k++)pulse(119+4*k,87,2*k,'mnrfni')
 pulse(36,26,11,'opfrp')
}
function orchard(){
 // Fixed axle, three separately valved growing bays inside the glass.
 for(let [left,right,top,bottom,delay] of [[35,63,43,75,0],[62,94,50,86,13],[93,119,60,89,26]]){
 area(left,top,right-left,bottom-top,(x,y,c)=>{
 let v=mod(t-delay)-round(.49*(y-top)-.12*(x-left))
 if(v>=0&&v<6&&'wuvt'.includes(c))pixel(x,y,({w:'v',v:'u',u:'t',t:'s'})[c])
 if(v>=0&&v<=2&&'wuv'.includes(c)&&mod(x*5+y*7,11)===0)pixel(x,y,'r')
 })
 }
 // Fixed panel seams bound the moving reflection.
 area(12,29,132,70,(x,y,c)=>{
 if((x<58&&y>84||x>104&&y<41)&&'eng'.includes(c)){
 let d=mod(t-(x<58?0:21))-round(.48*(x-(x<58?12:104))+.35*(y-(x<58?84:29)))
 if(d>=0&&d<3)pixel(x,y,c==='g'?'k':'n')
 }})
 pulse(38,13,4,'joclc');pulse(99,28,17,'joclc')
 for(let k=0;k<4;k++)pulse(141+3*k,79,30+k*2,'ioxlo')
}
function nursery(){
 const pods=[[36,99,8,11],[57,91,9,12],[78,95,12,17],[101,91,9,12],[120,99,8,11]]
 for(let k=0;k<5;k++){
 let [x,y,r,h]=pods[k],s=[0,6,12,18,24][k]
 glow(x,y-h-2,s,'strrt')
 area(x-r,y-h,2*r+1,2*h+1,(i,j,c)=>{
 let a=mod(t-s-round((j-y+h)*.25))
 if(a<8&&'wmno'.includes(c))pixel(i,j,a<2||a>5?({w:'m',m:'n',n:'o',o:'o'})[c]:({w:'n',m:'o',n:'q',o:'q'})[c])
 })
 }
 for(let sign of [-1,1])area(sign>0?100:11,25,48,28,(x,y,c)=>{
 let d=mod(t-round(Math.abs(x-78)*.25)-12)
 if(d<3&&'mng'.includes(c))pixel(x,y,c==='g'?'l':'o')
 })
}
for(let [id,N0,draw] of [['06',36,barter],['10',36,crown],['12',36,measures],['13',36,resort],['14',48,orchard],['15',36,nursery]]){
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
