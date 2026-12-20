'use strict';
(() => {
  const {chapters, endings, ending, recap, restore, clue} = MountHua;
  const $ = id => document.getElementById(id);
  const slot = 'filler-arc.mount-hua.v1';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let save = restore(), mode = 'home', audio;
  let x = .15, y = .85, direction = 1, target = null, timer;
  let stride = 0, last = 0, action = null;
  const held = new Set();
  const bounds = (v, min, max) => Math.min(Math.max(min,v),max);
  function storageWarning(){
    $('warning').hidden=false;
    $('saveInfo').textContent='Local saving is unavailable in this browser.';
    $('homeBtn').textContent='Return to title';
  }
  try {
    const raw=localStorage.getItem(slot);
    if(raw) {
      try { save=restore(JSON.parse(raw)); } catch { save=restore(); }
    }
    else save.motion=!reduce.matches;
  } catch { storageWarning(); }
  function persist(){
    try { localStorage.setItem(slot,JSON.stringify(save)); }
    catch { storageWarning(); }
  }
  function applyPreferences(){
    $('sound').querySelector('use').setAttribute('href',save.sound?'#audio':'#silent');
    $('sound').title=save.sound?'Mute sound':'Enable sound';
    $('sound').ariaLabel=$('sound').title;
    $('reduce').checked=!save.motion;
    $('stage').classList.toggle('reduced',!save.motion);
  }
  // Synthesize the bell locally. Audio only starts following a user action.
  function chime(base){
    if(!save.sound || !window.AudioContext) return;
    try { audio ||= new AudioContext(); } catch { return; }
    if(audio.state==='suspended') audio.resume().catch(()=>{});
    const now=audio.currentTime;
    [1,2.01,2.99,4.16].forEach((ratio,i)=>{
      const osc=audio.createOscillator(), gain=audio.createGain();
      osc.frequency.value=base*ratio;
      gain.gain.setValueAtTime(.0001,now);
      gain.gain.exponentialRampToValueAtTime(.075/(i+1),now+.012);
      gain.gain.exponentialRampToValueAtTime(.0001,now+2.6-i*.35);
      osc.connect(gain).connect(audio.destination);
      osc.start(); osc.stop(now+2.7);
    });
  }
  for(let i=0;i<31;i++){
    const leaf=document.createElement('i');
    leaf.style.left=(Math.random()*133)+'%';
    leaf.style.animationDuration=(9+Math.random()*15)+'s';
    leaf.style.animationDelay=(-Math.random()*24)+'s';
    leaf.style.scale=(.45+Math.random()*.8);
    $('petals').append(leaf);
  }
  function settings(){
    if(mode==='animating' || $('panel').open) return;
    $('modalTitle').textContent=mode==='home'?'How to play':'Paused';
    $('options').hidden=false;
    $('collection').hidden=true;
    $('homeBtn').hidden=mode==='home';
    stop();
    if(mode==='explore') draw(0);
    $('panel').showModal();
  }
  function archive(){
    $('modalTitle').textContent='Endings · '+save.found.length+' / 3';
    $('options').hidden=true;
    const container=$('collection');
    container.hidden=false;
    container.replaceChildren();
    endings.forEach((item,i)=>{
      const row=document.createElement('div'), label=document.createElement('small');
      row.className='entry';
      const known=save.found.includes(i);
      row.textContent=known?item.name:'Undiscovered';
      label.textContent=known?item.label:'0'+(i+1);
      row.append(label);
      container.append(row);
    });
    const text=document.createElement('p');
    text.textContent=save.found.some(i=>i<2)?'Bell clue · '+clue:'Survive the duel to uncover the first bell clue.';
    container.append(text);
    $('panel').showModal();
  }
  function stop(){
    held.clear(); target=null;
  }
  function screen(next){
    mode=next;
    stop();
    $('home').hidden=next!=='home';
    $('play').hidden=next==='home';
    $('guide').hidden=next!=='explore';
    $('marker').hidden=next!=='explore';
    $('scene').hidden=next!=='talk';
    $('result').hidden=next!=='result';
    $('skip').hidden=next!=='animating';
    $('prefs').hidden=next==='animating';
    $('prefs').querySelector('use').setAttribute('href',next==='home'?'#settings':'#pause');
    $('prefs').ariaLabel=$('prefs').title=next==='home'?'Settings and controls':'Pause game';
  }
  function title(){
    screen('home');
    const path=save.path;
    $('begin').querySelector('span').textContent=path===null?'Begin story':path.length===3?'View ending':'Continue';
    $('count').textContent=save.found.length+' / 3';
  }
  function start(fresh){
    if(fresh || save.path===null){
      save.path='';
      persist();
    }
    chime(330);
    if(ending(save.path)!==null){ showEnding(); return; }
    x=[.15,.245,save.path[1]==='A'? .64 : .535][save.path.length];
    y=.85; direction=1;
    explore();
  }
  function updateHud(){
    const path=save.path;
    const number=Math.min(3,path.length+1);
    $('bells').textContent='Bell 0'+number+' / 03';
    $('inventory').textContent=(path[1]==='A'?'Petal Step spent':'Petal Step × 1')+
      (path.length?'  ·  Rope '+(path[0]==='A'?'tied':'loose'):'');
  }
  function explore(){
    screen('explore');
    const i=save.path.length, chapter=chapters[i];
    $('play').className='';
    updateHud();
    $('marker').style.left=chapter.x*100+'%';
    $('marker').dataset.step=i;
    $('marker').ariaLabel=chapter.place;
    $('go').querySelector('span').textContent=chapter.action;
    $('caption').textContent=i===0?'The tournament begins. Petals are rolling uphill.':
      chapters[i-1].result[save.path.at(-1)==='A'?0:1];
    draw(0);
    $('go').focus({preventScroll:true,focusVisible:false});
  }
  function interact(){
    if(mode!=='explore') return;
    const dest=chapters[save.path.length].x;
    target={x:dest+(x<=dest?-.055:.055),y:.855,interact:true};
  }
  function talk(){
    const i=save.path.length, chapter=chapters[i];
    screen('talk');
    draw(0);
    chime([247,220,196][i]);
    $('face').style.backgroundPosition=(i*50)+'% 0';
    $('lineTitle').textContent=chapter.title;
    $('lines').textContent=chapter.lines(save.path);
    $('a').textContent=chapter.choices[0];
    $('b').textContent=chapter.choices[1];
    $('scene').scrollTop=0;
    $('a').focus({preventScroll:true,focusVisible:false});
  }
  function choose(key){
    if(mode!=='talk') return;
    save=restore({...save,path:save.path+key});
    persist();
    screen('animating');
    const path=save.path, id=ending(path);
    const dash=path==='AA'||path==='BA'||id===1;
    const duration=id===null?(dash?560:360):1100;
    const dest=id!==null ? (id===2 ? .78 : .66) :
      dash ? .65 : path.length===1 && key==='B' ? .36 : x;
    action={start:performance.now(),duration,from:x,to:dest,dash};
    $('play').classList.toggle('dash',dash);
    $('play').classList.toggle('strike',id!==null);
    $('play').classList.toggle('rescue',id===1);
    if(dash || id!==null) chime(id===2?98:440);
    $('inventory').textContent=path.length===1? (path==='A'?'Rope tied':'Judges warned'):
      (path[1]==='A'||id===1?'Petal Step spent':'Petal Step × 1');
    if(!save.motion) finishAction();
    else timer=setTimeout(finishAction,duration);
  }
  function finishAction(){
    if(mode!=='animating') return;
    clearTimeout(timer);
    x=action.to;
    action=null;
    if(save.path.length===3) showEnding();
    else explore();
  }
  function showEnding(){
    screen('result');
    $('play').className='';
    const id=ending(save.path), item=endings[id];
    x=id===2 ? .78 : .66;
    draw(id===2?5:0);
    $('outcome').textContent=item.label;
    $('endingName').textContent=item.name;
    $('endingText').textContent=item.description;
    $('reason').textContent=recap(save.path);
    $('clue').hidden=id===2;
    $('clue').textContent='Bell clue · '+clue;
    $('result').scrollTop=0;
    $('again').focus({preventScroll:true,focusVisible:false});
  }
  // Coordinates use fractions of the courtyard, independent of screen size.
  let worldWidth, viewWidth, viewHeight, offset;
  function size(){
    worldWidth=$('world').offsetWidth;
    viewWidth=$('stage').clientWidth;
    viewHeight=$('stage').clientHeight;
  }
  function draw(frame){
    if(mode==='home') return;
    if(!worldWidth) size();
    offset=bounds(x*worldWidth-viewWidth*.42,0,worldWidth-viewWidth);
    $('world').style.transform='translateX('+ -offset+'px)';
    $('land').style.transform='translateX('+(-offset*.9-(worldWidth-viewWidth)*.05)+'px)';
    $('player').style.left=x*100+'%';
    $('player').style.bottom=(1-y)*100+'%';
    $('player').style.transform='translateX(-50%) scaleX('+direction+')';
    $('player').classList.toggle('idle',frame===0);
    $('body').style.backgroundPosition=(frame%3*50)+'% '+(frame>=3?100:0)+'%';
  }
  function tick(now){
    const dt=Math.min(.05,(now-last)/1000);
    last=now;
    requestAnimationFrame(tick);
    if(mode==='animating'){
      const t=bounds((now-action.start)/action.duration,0,1);
      direction=action.to===action.from?direction:Math.sign(action.to-action.from);
      x=action.from+(action.to-action.from)*(1-(1-t)**4);
      draw(action.dash?5:t<.45 && action.to!==action.from?4:0);
      return;
    }
    if(mode!=='explore'||$('panel').open) return;
    const down=(a,b)=>Number(held.has(a)||held.has(b));
    let dx=down('d','arrowright')-down('a','arrowleft');
    let dy=down('s','arrowdown')-down('w','arrowup');
    const fast=held.has('shift')||!!target;
    const distance=dt*viewHeight*(fast ? .7 : .36);
    if(target){
      dx=(target.x-x)*worldWidth; dy=(target.y-y)*viewHeight;
      if(Math.hypot(dx,dy)<=distance+1){
        const reached=target;
        x=target.x; y=target.y; target=null;
        if(reached.interact) talk();
        else draw(0);
        return;
      }
    }
    if(!dx&&!dy){if(stride){stride=0;draw(0);}return;}
    const amount=distance/Math.hypot(dx,dy);
    if(dx) direction=Math.sign(dx);
    x=bounds(x+dx*amount/worldWidth,.045,.955);
    y=bounds(y+dy*amount/viewHeight,.77,.91);
    stride+=dt*(fast?10:7);
    draw((fast?[4,2,3,2]:[1,2,3,2])[Math.floor(stride)%4]);
  }
  $('play').addEventListener('pointerdown',e=>{
    if(mode!=='explore'||e.target.closest('button')) return;
    target={x:bounds((e.clientX+offset)/worldWidth,.045,.955),y:bounds(e.clientY/viewHeight,.77,.91)};
  });
  document.addEventListener('keydown',e=>{
    if($('panel').open || e.ctrlKey || e.metaKey || e.altKey) return;
    const key=e.key.toLowerCase();
    if(key==='escape'){if(!e.repeat) settings();return;}
    if(mode!=='explore') return;
    if(key==='e'){if(!e.repeat) interact();return;}
    if(['arrowup','arrowdown','arrowleft','arrowright','w','a','s','d','shift'].includes(key)){
      e.preventDefault();target=null;held.add(key);
    }
  });
  window.addEventListener('keyup',e=>held.delete(e.key.toLowerCase()));
  window.addEventListener('blur',stop);
  window.addEventListener('resize',()=>{size();draw(0);});
  $('begin').onclick=()=>start(false);
  $('again').onclick=()=>start(true);
  $('return').onclick=()=>{save.path=null;persist();title();};
  $('archive').onclick=archive;
  $('a').onclick=()=>choose('A');
  $('b').onclick=()=>choose('B');
  $('skip').onclick=finishAction;
  $('go').onclick=$('marker').onclick=interact;
  $('prefs').onclick=settings;
  $('dismiss').onclick=()=>$('panel').close();
  $('homeBtn').onclick=()=>{
    if(mode==='result') save.path=null;
    persist(); $('panel').close(); title();
  };
  $('sound').onclick=()=>{save.sound=!save.sound; applyPreferences();persist();chime(392);};
  $('reduce').onchange=()=>{save.motion=!$('reduce').checked;applyPreferences();persist();};
  $('screen').hidden=!document.fullscreenEnabled;
  $('screen').onclick=async()=>{
    try {
      if(document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch { $('screen').hidden=true; }
  };
  applyPreferences(); title(); requestAnimationFrame(tick);
})();
