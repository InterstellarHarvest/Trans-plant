const fs=require('fs'),{PNG}=require('pngjs')
process.chdir(__dirname)
const W=168,H=118,N=48,{sin,cos,PI,round,hypot}=Math
let base,pal,p,phase,t
const coord=(x,y)=>round(y)*W+round(x)
function set(x,y,c){p[coord(x,y)]=c}
function row(x,y,s){for(let i=0;i<s.length;i++)if(s[i]!='.')set(x+i,y,s[i])}
function rect(x,y,w,h,c){for(let j=0;j<h;j++)row(x,y+j,c.repeat(w))}
function line(x,y,u,v,c,r=0){
let n=Math.ceil(2*hypot(u-x,v-y))||1
for(let i=0;i<=n;i++)for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++)if(a*a+b*b<=r*r)set(x+a+(u-x)*i/n,y+b+(v-y)*i/n,c)}
function dot(x,y,r,c){line(x,y,x,y,c,r)}
const cyc=(t,n=N)=>(t%n+n)%n
const ease=v=>(1-cos(PI*Math.min(1,Math.max(0,v))))/2
function tower(x,y,dt,colors){let f=cyc(t-dt,24);if(f<4)set(x,y,colors[f])}
function metropolis(){
 // Reconstruct the rail recess between two tunnel portals.
 for(let x=49;x<=94;x++){
 let y=64-Math.floor((x-49)/13)
 for(let j=0;j<=5;j++)set(x,y-j,['a','b','c','b','a','g'][j])
 if(x>=76&&x<=88)set(x,57,'c')
 let u=cyc(x-49+5-t),i=u%12
 if(u>=36)continue
 let car=['bllllllllllb','lnnnkkknnnnl','lkbbcbbcbbkl','lkdckwckdckl','lkkkkkkkkkkl','..nkkkkkkkn.']
 for(let j=0;j<6;j++){let c=car[j][i];if(c!=='.')set(x,y-j,c)}
 if(u===35){set(x,y-1,'h');set(x,y-3,'b');set(x,y-4,'b')}
 }
 for(let x of [48,95]){let y=x===48?64:61;for(let j=0;j<6;j++)set(x,y-j,'a');set(x,y-6,'f')}
 tower(101,17,4,'nwhk');tower(123,39,13,'nwwk')
 for(let [x,y,d] of [[35,57,2],[53,35,14],[119,59,29],[130,54,8],[76,78,32],[83,90,20]]){
 if(cyc(t-d)<17)rect(x,y,1,2,'s')}
 for(let i=0;i<7;i++)if(cyc(t-2*i,16)<3)row(126+5*i,88,'hw')
}
function robot(){
 // Preserve the inner edges of the fixed housing.
 let edge=[17,13,12,10,8,7,6,5,4,3,2,1,1,1,1,2,2,2,13,15,15]
 for(let y=49;y<=69;y++){
 let k=edge[y-49];for(let x=40+k;x<124-k;x++)set(x,y,' ')}
 for(let y=69;y<72;y++)row(54,y,['a','e','b'][y-69].repeat(55))
 let belt=round(8*ease((t-34)/13))
 for(let x=55;x<=108;x++)if(cyc(x-belt,4)===0)set(x,72,'h')
 function box(x,y){
 for(let j=0;j<6;j++)for(let i=0;i<7;i++)if(round(x)+i-3>=55&&round(x)+i-3<=107)set(round(x)+i-3,round(y)+j-2,['aaaaaaa','allllka','aklxkka','akkkcka','ackkkca','aaaaaaa'][j][i])}
 for(let j=0;j<2;j++){
 let f=t-3*j,s=j? -1:1,bx=j?116:46,by=64
 let swing=ease((f-8)/14),back=ease((f-29)/15)
 let lift=round((j?6:8)*(ease((f-6)/6)-ease((f-19)/6)))
 let wx=round(62+32*j+8*swing-8*back),wy=63-lift-round(6*(1-ease(f/6)+ease((f-25)/6)))
 box(62+32*j+round(8*swing)+belt,69-lift)
 let a=(wx-bx)*s,b=wy-by,L=13,M=14
 let len=hypot(a,b),z=(len*len+L*L-M*M)/(2*len),h=Math.sqrt(L*L-z*z)
 let ex=round(bx+s*(a*z+b*h)/len),ey=round(by+(b*z-a*h)/len)
 function link(x,y,u,v,r){
 line(x,y,u,v,'a',r+1);line(x,y,u,v,'o',r);line(x,y-1,u,v-1,'h',r-1);line(x,y-1,u,v-1,'g')}
 link(bx,by,ex,ey,2);link(ex,ey,wx,wy,2)
 for(let [x,y,r] of [[bx,by,4],[ex,ey,3],[wx,wy,2]]){
 dot(x,y,r+1,'a');dot(x,y,r,'o');dot(x,y-1,r-1,'h');dot(x,y,r-1,'d');dot(x,y,r-2,'j');set(x,y-1,'p')}
 let open=f<5||f>25
 for(let side of [-1,1]){
 let xx=wx+side*(open?5:3)
 line(wx+side,wy+1,xx,wy+4,'a',1);line(xx,wy+4,xx,wy+6,'a',1)
 line(wx+side,wy+1,xx,wy+4,'q');line(xx,wy+4,xx,wy+6,'o');set(xx,wy+6,'h')}
 rect(bx-6,68,13,1,'o');row(bx-5,69,'ggmiiiigggg')
 }
 box(78+round(8*ease((t-6)/20))+belt,69)
 box(46+round(8*ease((t-6)/20))+belt,69)
 for(let k=0;k<8;k++)if(t%24>=5&&t%24<=9)row(68+4*k,92,'uu')
 for(let x of [49,99]){let i=Math.floor(t/2)%24;if(i<12)row(x+i,38,'uu')}
 tower(88,10,0,'clxl')
}
function seas(){
 // Replace painted fish with the surrounding water before moving the shoal.
 for(let [x,y,w,h] of [[49,44,4,7],[55,50,8,3],[50,54,10,3],[47,52,3,5]])rect(x,y,w,h,'t')
 function fish(x,y,s,off){
 let tail=cyc(t+off,12)<6;let direction=cos(phase-(off===5?.4:off===3?-.4:0));if(direction<0){x+=s*6;s=-s}
 for(let [j,str] of ['..lmml.','plmqmlp','..lpl..'].entries())for(let i=0;i<7;i++)if(str[i]!=='.'&&(tail||i>0))set(x+s*i,y+j,str[i])
 if(tail){set(x,y,'l');set(x,y+2,'p')}
 }
 fish(51+round(6*sin(phase)),49+round(1.6*cos(phase)),1,0)
 fish(46+round(6*sin(phase-.4)),54+round(1.5*cos(phase-.4)),1,5)
 fish(131-round(5*sin(phase+.4)),56+round(2*cos(phase)), -1,3)
 for(let [x,y,h,o] of [[48,52,13,4],[51,48,12,21],[56,47,9,1],[124,57,9,19],[122,58,11,0],[103,81,10,14],[103,81,10,34]]){
 let v=cyc(t+o),yy=y-Math.floor(h*v/N),xx=x+round(sin(v*.2))
 if(v>43)continue
 if(v<10||v>37)set(xx,yy,'l')
 else {set(xx,yy,'m');set(xx+1,yy,'p');set(xx,yy+1,'p');if(v>19&&v<33)set(xx+1,yy+1,'l')}
 }
 // Passenger follows the elbow of the top pipe behind the pressure fittings.
 let path=[[68,21],[76,21],[83,22],[89,25],[93,30]]
 if(t<35){let i=Math.floor(t/9),f=(t%9)/9,x=round(path[i][0]*(1-f)+path[i+1][0]*f),y=round(path[i][1]*(1-f)+path[i+1][1]*f)
 for(let j=0;j<4;j++)for(let k=0;k<6;k++)if(x-k>=69&&x-k<92&&y+j<30&&'tmlpsq'.includes(p[coord(x-k,y+j)])){
 let c=['..uu..','.uvvuw','wukkk.','..ww..'][j][k];if(c!=='.')set(x-k,y+j,c)}}
 tower(127,23,5,'joio');tower(13,39,16,'joro')
 for(let k=0;k<4;k++)if(cyc(t-6*k,24)<4){let x=[55,65,55,44][k],y=[77,86,96,86][k];row(x-1,y,'ifi')}
}
for(let [id,draw] of [['01',metropolis],['08',robot],['11',seas]]){
 let src=PNG.sync.read(fs.readFileSync('../logical/STA-'+id+'.png')),keys=' abcdefghijklmnopqrstuvwxyz',colors=[]
 base=Array.from({length:W*H},(_,i)=>{let c=src.data.readUInt32BE(4*i);if(!colors.includes(c))colors.push(c);return keys[colors.indexOf(c)]})
 let atlas=new PNG({width:W*8,height:H*6}),frames={},dirs=['frames/'+id,'candidates/STA-'+id]
 for(let d of dirs)fs.mkdirSync(d,{recursive:true})
 let paths=[],changes=new Set()
 for(t=0;t<N;t++){
 phase=2*PI*t/N;p=base.slice();draw()
 let frame=new PNG({width:W,height:H}),x=t%8*W,y=Math.floor(t/8)*H,key='f'+String(t).padStart(2,'0')
 frames[key]={frame:{x,y,w:W,h:H},rotated:false,trimmed:false,spriteSourceSize:{x:0,y:0,w:W,h:H},sourceSize:{w:W,h:H}}
 for(let i=0;i<p.length;i++){if(!keys.includes(p[i]))throw Error(i)
 if(p[i]!==base[i])changes.add(i)
 let c=colors[keys.indexOf(p[i])];frame.data.writeUInt32BE(c,i*4);atlas.data.writeUInt32BE(c,4*((y+Math.floor(i/W))*atlas.width+x+i%W))}
 fs.writeFileSync(dirs[0]+'/'+key+'.png',PNG.sync.write(frame));paths.push(p)
 }
 let dif=paths.map((a,i)=>a.reduce((s,c,j)=>s+(c!==paths[cyc(i-1)][j]),0))
 let png=PNG.sync.write(atlas)
 fs.writeFileSync(dirs[1]+'/spritesheet.png',png)
 fs.writeFileSync(dirs[1]+'/spritesheet.json',JSON.stringify({frames,meta:{image:'spritesheet.png',scale:'1',size:{w:atlas.width,h:atlas.height}}},null,2))
 console.log(id,png.length,changes.size,dif.join(','))
}
