const fs=require('fs'),cp=require('child_process'),{PNG}=require('pngjs')
process.chdir(__dirname)
for(let id of (process.argv.length>2?process.argv.slice(2):['01','08','11'])){
 let folder='candidates/STA-'+id+'/',a=PNG.sync.read(fs.readFileSync(folder+'spritesheet.png')),meta=JSON.parse(fs.readFileSync(folder+'spritesheet.json'))
 let f=Object.values(meta.frames)
 if(f.length<1||f.length>60||a.width!==meta.meta.size.w||a.height!==meta.meta.size.h)throw Error('metadata')
 for(let kind of ['3x.gif','5x.gif','Native.apng','Cockpit.apng']){
 let gif=kind.endsWith('gif'),tag=gif?'b':kind==='Native.apng'?'f':'c'
 let file='review/STA-'+id+'-'+kind
 let raw=cp.execFileSync('ffmpeg',['-v','error','-i',file,'-vf',gif?'scale=168:118:flags=neighbor':'null','-fps_mode','passthrough','-pix_fmt','rgba','-f','rawvideo','-'],{maxBuffer:130000000})
 for(let t=0;t<f.length;t++){
 let ref=PNG.sync.read(fs.readFileSync('frames/'+id+'/'+tag+String(t).padStart(2,'0')+'.png')).data
 if(raw.length!==ref.length*f.length||!ref.equals(raw.subarray(t*ref.length,(t+1)*ref.length)))throw Error(file+' mismatch '+t)
 if(tag==='f')for(let y=0;y<118;y++){
 let i=4*(a.width*(f[t].frame.y+y)+f[t].frame.x)
 if(!ref.subarray(672*y,672*(y+1)).equals(a.data.subarray(i,i+672)))throw Error('sheet '+t)
 }}
 console.log(file,'verified frames OK')
 }
}
