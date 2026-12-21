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
const progress=new Map();
function shared(){
  const api=load({getItem:k=>progress.get(k),setItem:(k,v)=>progress.set(k,v)});
  return ['pop','rush','flow'].map(n=>api.create(n));
}
const [pop,rush,flow]=shared();
const water={id:'dren-s1'};
assert.equal(flow.familiarity(water.id),'Unseen');
pop.record(water,true);
assert.equal(flow.familiarity(water.id),'Learning');
rush.record(water,true);
assert.equal(flow.familiarity(water.id),'Familiar');
flow.record({id:'sentence'},true,[water.id,water.id]);
assert.equal(flow.familiarity(water.id),'Familiar');
flow.record({id:'sentence2'},true,[water.id]);
assert.equal(shared()[2].familiarity(water.id),'Mastered');
assert.equal(flow.familiarity('dren-s2'),'Unseen');
progress.set('celan.rush.v1',JSON.stringify({practice:{'ser-s1':{match:true,no:['x','y']}}}));
assert.equal(flow.familiarity('ser-s1'),'Familiar');
console.log('PASS shared familiarity, prior Rush progress, distinct senses and reload');
