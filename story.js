// The same rules drive the buttons, local checkpoints and the route tests.
const MountHua = (() => {
  const chapters = [
    {
      place: 'Training post', action: 'Inspect the rope', x: .30,
      title: 'The wind is wrong',
      lines: () => 'Two years sweeping these stairs, and I’ve never seen petals roll uphill. A sword wave is coming. Two juniors are still out there. If I anchor this rope, I could pull them both to cover.',
      choices: ['Tie the rope to the post', 'Leave the rope and warn the judges'],
      result: ['The knot holds. The other end reaches the juniors.', 'The judges scatter. The rope stays loose.']
    },
    {
      place: 'Duel platform', action: 'Approach the duel', x: .59,
      title: 'Three paces in a heartbeat',
      lines: path => (path==='A'?'The rope is ready. ':'The judges are clear. ') +
        'My senior hasn’t seen the juniors. I could reach him with Petal Step, but I only have one burst. I’ll need that speed to pull two people before the wave hits.',
      choices: ['Use Petal Step to warn him', 'Stay back and save Petal Step'],
      result: ['“Get low!” he shouts. He never lowers his blade.', 'You keep your breath steady. One burst left.']
    },
    {
      place: 'Courtyard stairs', action: 'Reach the juniors', x: .81,
      title: 'One breath left',
      lines: path => (path[0]==='A'?'The rope is anchored. ':'The rope is loose. ') +
        (path[1]==='B'?'I still have Petal Step. ':'I’ve spent my only step. ') +
        'The stone wall is close enough for me. To pull both juniors clear, I need the rope and one burst of speed.',
      choices: ['Duck behind the wall alone', 'Try to pull both juniors to safety']
    }
  ];
  const endings = [
    {name:'Still third class', label:'Survived', description:'The wave cuts a groove across the wall, inches above your head. At roll call they still call you Number 47.'},
    {name:'Dawn practice', label:'Survived · Mentor found', description:'You plant a heel and pull. Three bodies hit the stones behind the wall. Your senior finally asks your name. “Nari? Bring your sword at dawn.”'},
    {name:'One pace short', label:'Fallen', description:'The wave reaches the stairs before you clear the wall. Tomorrow someone else will sweep the courtyard.'}
  ];
  function ending(path) {
    if (!/^[AB]{3}$/.test(path)) return null;
    if(path[2]==='A') return 0;
    return path==='ABB' ? 1 : 2;
  }
  function recap(path) {
    if(ending(path)===0) return (path[0]==='B'?'The judges remember your warning.':'A loop of rope still hangs from the post.')+
      (path[1]==='A'?' Your senior’s warning saved you.':' You never used your step.');
    if(ending(path)===1) return 'A tight knot gave you leverage. Saving Petal Step gave you time.';
    if(path==='BAB') return 'The rope slipped free and you had already spent Petal Step.';
    return path[0]==='B'?'You had the speed, but the rope slipped free.':'The knot held. You had already spent Petal Step.';
  }
  const clue='Someone cut the bell rope before the duel. Inside the bell lies a single plum petal.';
  function restore(data) {
    if(!data || data.version!==1) return {version:1, path:null, found:[], sound:true, motion:true};
    const path=typeof data.path==='string' && /^[AB]{0,3}$/.test(data.path)?data.path:null;
    const found=Array.isArray(data.found)?data.found.filter(i=>Number.isInteger(i)&&i>=0&&i<3):[];
    if(ending(path)!==null) found.push(ending(path));
    return {version:1,path,found:[...new Set(found)],sound:data.sound!==false,motion:data.motion!==false};
  }
  return {chapters,endings,ending,recap,clue,restore};
})();
if(typeof module!=='undefined') module.exports=MountHua;
