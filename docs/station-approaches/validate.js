// Offline review check. No game code is imported or changed.
const fs = require('node:fs')
const assert = require('node:assert/strict')
const {PNG} = require('pngjs')
process.chdir(__dirname)
const {version,pools} = require('./approach/manifest.json')
assert.equal(version,1)
const counts = {human:5,mixed:5,insect:2,rock:3,water:2,reptile:3,robot:2,unknown:2}
assert.deepEqual(Object.keys(pools).sort(),Object.keys(counts).sort())
const rows = fs.readFileSync('Register.csv','utf8').trim().split('\n').slice(1).map(r=>r.split(','))
const seen = new Set()
let sheets = 0
const read = file => PNG.sync.read(fs.readFileSync(file))
for(const [species,list] of Object.entries(pools)){
  assert.equal(list.length, counts[species])
  const root = 'approach/'+species+'/'
  assert.deepEqual(fs.readdirSync(root).sort(), list.map(x=>x.id).sort())
  for(const {id,animated} of list){
    assert.match(id,/^STA-(0[1-9]|1\d|2[0-4])$/)
    assert(!seen.has(id))
    seen.add(id)
    const r = rows.find(row=>row[0]===id)
    const dir = root+id+'/'
    assert.equal(r[18],species)
    assert.equal(r[7],'Approved')
    assert.equal(r[6],dir+'1.png')
    const a = read(r[5]), b = read(r[6])
    assert.deepEqual([a.width,a.height,b.width,b.height],[168,118,504,354])
    const colors = new Set()
    for(let y=0;y<354;y++)for(let x=0;x<504;x++){
      const v=a.data.readUInt32BE(4*(Math.floor(y/3)*168+Math.floor(x/3)))
      assert.equal(v,b.data.readUInt32BE(4*(y*504+x)),id)
      assert([0,255].includes(v&255))
      colors.add(v)
    }
    assert(colors.size<=25)
    const hasSheet=fs.existsSync(dir+'spritesheet.png')
    assert.equal(hasSheet,fs.existsSync(dir+'spritesheet.json'))
    assert.equal(typeof animated,'boolean')
    if(animated) assert(hasSheet && r[15]==='Approved')
    if(!hasSheet)continue
    sheets++
    const sheet=read(dir+'spritesheet.png')
    const {meta,frames}=JSON.parse(fs.readFileSync(dir+'spritesheet.json','utf8'))
    assert.deepEqual(meta.size,{w:sheet.width,h:sheet.height})
    const sequence=Object.values(frames)
    assert.equal(sequence.length,Number(r[12]))
    assert(sequence.length>0 && sequence.length<=60)
    for(const {frame:{x,y,w,h}} of sequence){
      assert(w===168 && h===118 && x>=0 && y>=0 && x+w<=sheet.width && y+h<=sheet.height)
    }
    for(let i=0;i<sheet.data.length;i+=4)assert(colors.has(sheet.data.readUInt32BE(i)),id)
  }
}
assert.equal(seen.size,24)
assert.equal(rows.length,24)
console.log('Validated 24 approved stations in 8 resident pools and '+sheets+' animation sheets.')
