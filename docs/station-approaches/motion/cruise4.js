// Side-by-side size check. The 6 s strip repeats each 2 or 3 second loop exactly.
const fs=require('fs'),{PNG}=require('pngjs')
process.chdir(__dirname)
const ids=['16','17','18','19','20','21']
const sets=ids.map(id=>fs.readdirSync('frames/'+id).filter(x=>/^b\d+.png$/.test(x)).sort().map(x=>PNG.sync.read(fs.readFileSync('frames/'+id+'/'+x))))
fs.mkdirSync('frames/scale4',{recursive:true})
for(let i=0;i<72;i++){
 let dst=new PNG({width:504,height:236})
 sets.forEach((frames,n)=>PNG.bitblt(frames[i%frames.length],dst,0,0,168,118,n%3*168,Math.floor(n/3)*118))
 fs.writeFileSync('frames/scale4/'+String(i).padStart(3,'0')+'.png',PNG.sync.write(dst,{filterType:0,deflateLevel:1}))
}
