// Side-by-side size check. The 12 s strip repeats each 2, 3 or 4 second loop exactly.
const fs=require('fs'),{PNG}=require('pngjs')
process.chdir(__dirname)
const ids=['02','03','04','05','07','09']
const sets=ids.map(id=>fs.readdirSync('frames/'+id).filter(x=>/^b\d+.png$/.test(x)).sort().map(x=>PNG.sync.read(fs.readFileSync('frames/'+id+'/'+x))))
fs.mkdirSync('frames/scale',{recursive:true})
for(let i=0;i<144;i++){
 let dst=new PNG({width:504,height:236})
 sets.forEach((frames,n)=>PNG.bitblt(frames[i%frames.length],dst,0,0,168,118,n%3*168,Math.floor(n/3)*118))
 fs.writeFileSync('frames/scale/'+String(i).padStart(3,'0')+'.png',PNG.sync.write(dst,{filterType:0,deflateLevel:1}))
}
