const {PNG}=require('pngjs'),fs=require('fs')
process.chdir(__dirname)
let read=f=>PNG.sync.read(fs.readFileSync(f)),bg=read('bg.png')
for(let id of (process.argv.length>2?process.argv.slice(2):['01','08','11'])){
let folder='frames/'+id+'/',sheet=read('candidates/STA-'+id+'/spritesheet.png'),src=read('../logical/STA-'+id+'.png')
let colors=new Set(),edges=0,mask=new Set(),changes=new Set()
for(let i=0;i<src.data.length;i+=4)colors.add(src.data.readUInt32BE(i))
let count=Object.keys(JSON.parse(fs.readFileSync("candidates/STA-"+id+"/spritesheet.json")).frames).length,cols=sheet.width/168
for(let t=0;t<count;t++){
let f=read(folder+'f'+String(t).padStart(2,'0')+'.png'),a=Buffer.from(bg.data),b=new PNG({width:168,height:118})
for(let y=0;y<118;y++)for(let x=0;x<168;x++){
let i=(168*y+x)*4,c=f.data.readUInt32BE(i),sa=src.data.readUInt32BE(i)
if(c!==sheet.data.readUInt32BE(4*((118*Math.floor(t/cols)+y)* sheet.width+x+t%cols*168))||!colors.has(c))throw Error('palette or atlas')
if(c!==sa)changes.add(i)
if((c&255)===255||(sa&255)===255)mask.add(i)
if((c&255)===255&&(x<2||x>=166||y<2||y>=116||(x>=131&&y<24)))edges++
b.data.writeUInt32BE((c&255)===255?c:0x101925ff,i)
if(!(c&255))continue
for(let j=0;j<3;j++)for(let k=0;k<3;k++)a.writeUInt32BE(c,4*((y*3+119+j)*960+x*3+228+k))
}
fs.writeFileSync(folder+'b'+String(t).padStart(2,'0')+'.png',PNG.sync.write(b))
fs.writeFileSync(folder+'c'+String(t).padStart(2,'0')+'.png',PNG.sync.write({width:960,height:640,data:a},{deflateLevel:1,filterType:0}))
}
if(edges)throw Error(id+" clearance")
console.log(id,edges,'changed',changes.size,'of',mask.size)
}
