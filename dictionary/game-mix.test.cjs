const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync(__dirname+'/game-mix.js','utf8');
const saved=new Map();
function load(localStorage={getItem:k=>saved.get(k),setItem:(k,v)=>saved.set(k,v)}){
  const window={};
  vm.runInNewContext(source,{localStorage,window});
  return window.gameMix;
}
const pool=Array.from({length:31},(_,id)=>({id:'item'+id}));
for(const name of ['pop','rush','flow']){
  const starts=new Set();
  for(let i=0;i<5;i++){
    // Reload immediately, with no intervening answer.
    const {create,shuffle}=load();
    const [first]=create(name).begin(0,shuffle(pool.slice(0,5)));
    starts.add(first.id);
  }
  assert.equal(starts.size,5);
  const practice=load().create(name);
  pool.slice(0,10).forEach((item,i)=>practice.record(item,i!==0));
  const next=load().create(name).mix(pool,10);
  assert.equal(new Set(next).size,10);
  assert.ok(next.includes(pool[0]));
  assert.ok(next.filter(w=>!pool.slice(0,10).includes(w)).length>=6);
}
const offline=load({getItem(){throw Error()},setItem(){throw Error()}}).create('flow');
assert.notEqual(offline.begin(0,pool)[0],offline.begin(0,pool)[0]);
console.log('PASS: distinct openers across reloads, review priority, fresh draws and blocked storage');
