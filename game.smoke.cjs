const vm=require('node:vm'), fs=require('node:fs'), assert=require('node:assert/strict');
const offline=process.argv.includes('--offline');
const html=fs.readFileSync(offline?'dist/Filler-Arc-Survivor.html':'index.html','utf8');
const source=['story.js','game.js'].map(name=>fs.readFileSync(name,'utf8'));
const scripts=offline ? [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]) : source;
assert.deepEqual(scripts,source);
if(offline){
  const assets=fs.readdirSync('art').filter(f=>/\.(svg|webp)$/.test(f));
  for(const asset of assets) assert(html.includes(fs.readFileSync('art/'+asset).toString('base64')),asset);
  assert(html.indexOf('<script>')>html.indexOf('</dialog>'));
}
const listeners={}, ids=Array.from(html.matchAll(/ id="(.*?)"/g),m=>m[1]);
assert.equal(new Set(ids).size,ids.length);
for(const m of fs.readFileSync('style.css','utf8').matchAll(/url\((art\/.*?)\)/g)) assert(fs.existsSync(m[1]));
let raw,broken=false;
function boot(width,height,reduce=false){
  const node=()=>({dataset:{},style:{},classList:{toggle(){}},querySelector(){return this},setAttribute(){},addEventListener(k,f){listeners[k]=f},
    offsetWidth:Math.max(height*1.75,width*1.15),clientWidth:width,clientHeight:height,
    showModal(){this.open=true},close(){this.open=false},replaceChildren(){},append(){},focus(){}});
  let ui=Object.fromEntries(ids.map(id=>[id,node()]));
  let clock=0,frame, pending;
  let c={document:{...node(),getElementById(id){assert(ui[id],id);return ui[id]},createElement:node},
    window:node(),matchMedia:()=>({matches:reduce}),requestAnimationFrame:fn=>frame=fn,
    localStorage:{getItem(){if(broken) throw Error();return raw}, setItem(k,v){if(broken) throw Error();raw=v}},
    performance:{now:()=>clock},setTimeout(fn,delay){pending={fn,at:clock+delay}},clearTimeout(){pending=null}};
  vm.createContext(c);
  for(const script of scripts) vm.runInContext(script,c);
  ui.run=(n=120)=>{while(n--){clock+=20;frame(clock);if(pending && clock>=pending.at)pending.fn()}};
  ui.click=k=>{assert(!ui[k].hidden,k);ui[k].onclick()};
  return ui;
}
for(const [w,h] of [[390,844],[1440,900],[844,390]])for(const [seq,out] of Object.entries({AAA:0,AAB:2,ABA:0,ABB:1,BAA:0,BAB:2,BBA:0,BBB:2})){
  raw=null;
  let ui=boot(w,h,w===390);
  ui.click('begin');
  const start=ui.player.style.left;
  listeners.keydown({key:'d',preventDefault(){}});
  ui.run(5);listeners.keyup({key:'d'});ui.run(2);
  assert.notEqual(ui.player.style.left,start);
  listeners.pointerdown({target:{closest:()=>false},clientX:w*.55,clientY:h*.8});
  ui.run();assert(Number.isFinite(parseFloat(ui.player.style.left)));
  ui.click('prefs');ui.click('dismiss');
  for(const [i,key] of [...seq].entries()){
    ui.click(i===1?'marker':'go');ui.run(350);assert(!ui.scene.hidden);assert(ui.lines.textContent);
    ui.click(key.toLowerCase());
    if(i===1) { ui=boot(w,h); ui.click('begin'); }
    else if(!ui.skip.hidden && i===0) ui.click('skip');
    ui.run();assert.equal(JSON.parse(raw).path,seq.slice(0,i+1));
  }
  assert(!ui.result.hidden);
  assert.equal(ui.endingName.textContent,require(process.cwd()+'/story.js').endings[out].name);
  ui.click('return'); ui.click('archive'); ui.click('dismiss');ui.click('begin');assert.equal(JSON.parse(raw).path,'');
}
console.log('24 route simulations passed with movement, pause, skip, resume, replay and archive');
broken=true;
let ui=boot(390,844);ui.click('begin');assert(!ui.warning.hidden);ui.click('go');ui.run();assert(!ui.scene.hidden);
console.log('No-storage fallback passed');
