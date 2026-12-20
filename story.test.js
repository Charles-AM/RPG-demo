const test = require('node:test');
const assert = require('node:assert/strict');
const {restore, ending, recap} = require('./story.js');
for(const [path,id] of Object.entries({AAA:0,AAB:2,ABA:0,ABB:1,BAA:0,BAB:2,BBA:0,BBB:2})){
  test(path,()=>{
    let save=restore();
    for(let i=0;i<=3;i++){
      save=restore(JSON.parse(JSON.stringify({...save,path:path.slice(0,i)})));
      assert.equal(ending(save.path),i===3?id:null);
      assert.deepEqual(save.found,i===3?[id]:[]);
    }
    assert.ok(recap(path));
    assert.deepEqual(restore({...save,path:null}).found,[id]);
  });
}
test('rejects invalid progress and deduplicates replayed endings',()=>{
  assert.deepEqual(restore({version:1, path:'AAAB',found:[1,1,7,-1,'bad']}).found,[1]);
  assert.equal(restore({version:1,path:'ABA?'}).path,null);
  assert.deepEqual(restore({version:1,path:'ABB',found:[0,1]}).found,[0,1]);
  assert.deepEqual(restore({version:2,path:'ABB'}),restore());
});
