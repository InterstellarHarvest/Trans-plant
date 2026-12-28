// Run with Node from the repository root. No DOM or network dependency.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const read = f => fs.readFileSync(f,'utf8');
const html = read('index.html');
const scene = read('engine/js/scene_art.js').replace('const SceneArt = {','const SceneArt = {applyBackdropSpec, stationHailSpec,');
const base = 'sprites/backgrounds/station/approach/';
const manifest = JSON.parse(read('resources/'+base+'manifest.json'));
assert.deepEqual(fs.readdirSync('resources/'+base).filter(name=>/^\d+$/.test(name)), []);
assert(!fs.existsSync('engine/js/station_portable.js') && !html.includes('station_portable'));
const eventPath = 'modules/events/events_station.json';
const station = residents => ({id:'stop1',node_type:'station',residents});
const settle = () => new Promise(r=>setImmediate(r));
function setup({portable=false,inventory=structuredClone(manifest),missing=()=>false,bad=false}={}) {
  const requests=[], timers=new Set(), elements={}, clock={now:1000};
  let frameId=0;
  for(const id of ['cruise-station','enc-approach-sprite','enc-backdrop','enc-backdrop-base','enc-backdrop-sprite']){
    elements[id]={dataset:{},isConnected:true,getClientRects:()=>[1],
      style:{setProperty(k,v){this[k]=v},removeProperty(k){delete this[k]}},
      classList:{add(){},remove(){},toggle(){}}};
  }
  const c=vm.createContext({STATE:{artSeed:17},PauseBus:{paused:false},location:{search:''},URLSearchParams,
    document:{getElementById:id=>elements[id]},probeImage:async url=>{requests.push(url);return null},
    performance:{now:()=>clock.now},
    // Stations step in one display-synchronised loop: `timers` holds its pending frame.
    requestAnimationFrame(fn){assert.equal(fn.name,'approachFrame');timers.add(fn);return ++frameId},
    setInterval(){assert.fail('station frames no longer run on an interval timer')},
    fetch:async url=>{assert(!portable);requests.push(url);assert.equal(url,base+'manifest.json');
      return {ok:true,text:async()=>inventory?JSON.stringify(inventory):'invalid'}},
    XMLHttpRequest:class{
      open(_,url){this.url=url}
      send(){requests.push(this.url);this.responseText=bad?'invalid':read('resources/'+this.url);this.onload()}
    },
    Image:class{
      set src(url){
        requests.push(url);
        if(missing(url))return this.onerror();
        const bytes=fs.readFileSync('resources/'+url);
        this.naturalWidth=bytes.readUInt32BE(16);this.naturalHeight=bytes.readUInt32BE(20);this.onload()
      }
    }});
  c.window=c;
  if(portable){
    // The one file:// bundle (tools/build_portable.js) carries the manifest,
    // the 24 sheet layouts and the current station events.
    vm.runInContext(read('engine/js/portable_data.js'),c);
    assert.deepEqual(JSON.parse(JSON.stringify(c.TP_PORTABLE.modules[base+'manifest.json'])),manifest);
    assert.deepEqual(JSON.parse(JSON.stringify(c.TP_PORTABLE.modules[eventPath])),JSON.parse(read(eventPath)));
    assert.deepEqual(Object.keys(c.TP_PORTABLE.sheets).sort(),
      Object.entries(manifest.pools).flatMap(([p,l])=>l.map(e=>base+p+'/'+e.id+'/spritesheet.json')).sort());
  }
  vm.runInContext(html.slice(html.indexOf('async function loadJSON('),html.indexOf('async function loadAllModules(')),c);
  vm.runInContext(scene,c);
  // One display refresh `ms` later.
  const fire=ms=>{clock.now+=ms;const due=[...timers];timers.clear();due.forEach(fn=>fn(clock.now))};
  return {c,api:c.SceneArt,requests,timers,elements,fire,resolve:c.SceneArt.stationApproachFor};
}
(async()=>{
  for(const portable of [false,true]){
    const {resolve,c,requests,api,timers,elements,fire}=setup({portable});
    const node=station('human');
    const [a,b]=await Promise.all([resolve(node),resolve(node)]);
    assert.equal(a,b);
    assert.equal(requests.length,portable?1:3);
    assert.equal((await resolve(node)),a);
    assert.equal(requests.length,portable?1:3);
    for(const [pool,entries] of Object.entries(manifest.pools)){
      const found=new Set();
      for(let seed=1;seed<=150;seed++){
        c.STATE.artSeed=seed;
        const n=station(pool), d=await resolve(n);
        assert.equal(d.folder,'station/approach/'+pool+'/'+n.approachId);
        assert.equal(d.kind,'animated');found.add(n.approachId);
      }
      assert.deepEqual(found,new Set(entries.map(e=>e.id)));
    }
    assert.equal(requests.filter(u=>u.endsWith('.png')).length,24);
    if(portable)assert(!requests.some(u=>u.endsWith('.json')));
    for(const r of [undefined,'invalid','__proto__'])assert.match((await resolve(station(r))).folder,/\/mixed\//);
    const cruise=elements['cruise-station'],hail=elements['enc-approach-sprite'];
    const paint=n=>api.paintStationView(cruise,n,{maxW:170,maxH:130});
    const spec=api.stationHailSpec({comm_mode:'screen'},node);
    paint(node);api.applyBackdropSpec(spec,'hail',node);await settle();
    assert.equal(cruise.dataset.station,a.folder);assert.equal(hail.dataset.station,a.folder);
    assert.equal(cruise.style['--approach-scale'],1);assert.equal(hail.style['--approach-scale'],3);
    assert.equal(timers.size,1); // one loop for both views
    // 12 frames a second by the clock: five refreshes of a 60 Hz display a frame.
    const hz=1000/60;
    fire(40);assert.equal(hail.dataset.frame,0);
    fire(44);assert.equal(hail.dataset.frame,1);
    const at=n=>n%a.frames.length; // the loop wraps
    for(let i=0;i<60;i++){fire(hz);assert.equal(hail.dataset.frame,at(1+Math.floor((i+1)/5)));assert.equal(timers.size,1)}
    assert.equal(cruise.dataset.frame,at(13));
    for(let i=0;i<144;i++)fire(1000/144);assert.equal(hail.dataset.frame,at(25)); // a 144 Hz display: still 12 a second
    for(let i=0;i<11;i++)fire(91);assert.equal(hail.dataset.frame,at(36)); // refreshes slower than a frame: one frame each, none skipped
    // Held while paused, then one full step before the next frame: no burst.
    c.PauseBus.paused=true;fire(5000);assert.equal(hail.dataset.frame,at(36));
    c.PauseBus.paused=false;fire(40);assert.equal(hail.dataset.frame,at(36));
    fire(44);assert.equal(hail.dataset.frame,at(37));
    paint(station('water'));paint(null);api.applyBackdropSpec(spec,'return',node);api.applyBackdropSpec({},'exit',node);
    await settle();fire(hz);assert.equal(timers.size,0);assert(!cruise.dataset.station&&!hail.dataset.station);
    paint(node);await settle();assert.equal(cruise.dataset.station,a.folder);assert.equal(timers.size,1);
    api.clearRunCaches();fire(hz);assert.equal(timers.size,0);
    // Exercise the actual snapshot writer and the map restoration section of loadRun.
    let data;
    Object.assign(c,{localStorage:{setItem:(_,v)=>data=v,getItem:()=>data},syncItemValues(){},syncItemPickups(){},
      teardownLiveUI(){},SHIP_DEFAULT:'test',rollArtSeed:()=>123});
    Object.assign(c.STATE,{nodes:[node],currentId:node.id,visited:[],flags:[],seenEventIds:[]});
    const section=(start,end)=>html.slice(html.indexOf(start),html.indexOf(end,html.indexOf(start)));
    vm.runInContext(section('const SAVED_FIELDS = [','];')+'];\n'+section('function writeSnapshot(','function clearSave(')+
      section('function validSave(','function hasSave(')+section('function loadRun(','// Transients —')+'}',c);
    assert(c.writeSnapshot('test'));c.STATE.nodes=[];c.loadRun('test');
    const restored=c.STATE.byId[node.id];assert.equal(restored.approachId,node.approachId);
    const reversed=structuredClone(manifest);reversed.pools.human.reverse();
    assert.equal((await setup({inventory:reversed}).resolve(restored)).folder,a.folder);
  }
  // A map's stations get their exterior when the map is made or restored,
  // once the manifest is in: the ID is on the node before anything saves.
  for(const portable of [false,true]){
    const {api,resolve}=setup({portable}), made=station('rock'), planet={id:'p1',node_type:'planet'};
    api.assignStationApproaches([made]);assert.equal(made.approachId,undefined);
    await api.loadStationManifest();api.assignStationApproaches([made,planet,null]);
    assert(manifest.pools.rock.some(e=>e.id===made.approachId));assert(!('approachId' in planet));
    const id=made.approachId;api.assignStationApproaches([made]);assert.equal(made.approachId,id);
    assert.equal((await resolve(made)).folder,'station/approach/rock/'+id);
    made.residents='water';api.assignStationApproaches([made]);assert(manifest.pools.water.some(e=>e.id===made.approachId));
  }
  const n=station('robot');n.approachId='STA-08';
  for(const options of [{bad:true},{missing:url=>url.endsWith('spritesheet.png')}]){
    const d=await setup(options).resolve(n);assert.equal(d.kind,'static');assert.equal(d.w,504);
  }
  const still=structuredClone(manifest);still.pools.robot[0].animated=false;
  const off=setup({inventory:still});assert.equal((await off.resolve(n)).kind,'static');assert.equal(off.requests.length,2);
  assert.equal((await setup({missing:u=>u.includes('STA-08')}).resolve(n)).folder,'station/approach/robot/STA-16');
  assert.equal(n.approachId,'STA-16');
  for(const options of [{inventory:null},{inventory:{version:1,pools:{}}},{missing:()=>true}]){
    const failed=setup(options);
    assert.equal(await failed.resolve(n),null);
    assert(!failed.requests.some(url=>url.startsWith(base) && /^\d+\//.test(url.slice(base.length))));
  }
  console.log('Station approaches passed for all 24 IDs, both data sources, transitions, saves and fallbacks.');
})().catch(e=>{console.error(e);process.exitCode=1});
