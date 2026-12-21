const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=name=>fs.readFileSync(path.join(__dirname,name),'utf8');
const root={addEventListener(){},getBoundingClientRect(){return {top:0}},querySelector(){return {focus(){}}}};
const saved=new Map();
let playing;
function tab(storage=saved){
const ctx=vm.createContext({
  window:{addEventListener(){}},document:{getElementById:()=>root},
  localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)},
  Audio:class {play(){playing=this;return Promise.resolve()}pause(){this.paused=true}},
  requestAnimationFrame:()=>1,cancelAnimationFrame(){}
});
for(const f of ['app_data/conversations.js','game-mix.js'])vm.runInContext(read(f),ctx);
vm.runInContext(read('your-turn.js').replace('window.YourTurn=', 'globalThis.test={get game(){return game},places,nodes,endings,line,start,act,score};window.YourTurn='),ctx);
return ctx;
}
const ctx=tab();
const {places,nodes,endings,line,start,act}=ctx.test;
const seen=new Set(),results=new Set(),clips=new Set();
let paths=0;
function check(ref,p,npc){
  const l=line(ref);
  assert.equal(l.speaker===p.person,npc,ref+' '+l.speaker+' / '+p.person);
  assert(l.english && l.celan && l.start>=0 && l.end>l.start,ref);
  assert(fs.statSync(path.join(__dirname,'../audio',l.path)).size>0);
  clips.add(ref);
}
function visit(p,opening,id,route){
  assert(route.length<10,'cycle at '+id);
  if(nodes[id]){
    seen.add(id);
    const [ref,context,hint,options]=nodes[id];
    check(ref,p,true);
    assert(context && hint && options.length===3);
    assert.equal(new Set(options.map(x=>x[0])).size,3);
    for(const option of options){
      check(option[0],p,false);
      visit(p,opening,option[1],[...route,option]);
    }
    return;
  }
  assert(endings[id],id);
  if(endings[id][2])check(endings[id][2],p,true);
  start(p,opening);
  for(const option of route){
    const g=ctx.test.game;
    const i=g.choices.indexOf(option);
    assert(i>=0);
    act('choose:'+i);
    assert(root.innerHTML.includes(option[3]));
    assert(playing.src.endsWith('#t='+line(option[0]).start+','+line(option[0]).end));
    if(!option[2])assert(!ctx.test.score().has('c')&&!ctx.test.score().has('a'));
    act('next');
  }
  assert.equal(ctx.test.game.end,id);
  assert.equal(ctx.test.game.fresh,!results.has(id));
  results.add(id);paths++;
}
ctx.window.YourTurn.activate(true);
for(const p of places){
  act('place:'+p.id);
  const prev=ctx.test.game.opening;
  act('hint');assert(ctx.test.game.hint);
  act('english');assert(ctx.test.game.english);
  act('home');assert(playing.paused);
  act('place:'+p.id);assert.notEqual(ctx.test.game.opening,prev);
  for(const id of p.starts)visit(p,id,id,[]);
}
assert.equal(seen.size,Object.keys(nodes).length);
assert.equal(results.size,Object.keys(endings).length);
for(const id of results)assert.equal(saved.get('celan.your-turn.v1.ending.'+id),'true');
act('random');const place=ctx.test.game.place;
act('random');assert.notEqual(ctx.test.game.place,place);
ctx.window.YourTurn.activate(false);assert(playing.paused);
console.log({paths,nodes:seen.size,endings:results.size,clips:clips.size});

function openTab(storage){
  const t=tab(storage);
  t.window.YourTurn.activate(true);
  return t.test;
}
function pick(t,id){
  const i=t.game.choices.findIndex(o=>o[0]===id);
  assert(i>=0,id);
  t.act('choose:'+i);
}
const key='celan.your-turn.v1';
const shared=new Map([[key,'["basket","basket","unknown"]']]);
const first=openTab(shared),second=openTab(shared);
first.start(first.places[1],'game');
first.act('english');
pick(first,'game2');first.act('next');
pick(first,'game4');first.act('next');
first.act('hint');
const order=first.game.choices.map(o=>o[0]).join();
first.act('home');
assert(root.innerHTML.includes('resume:game'));
const reloaded=openTab(shared);
reloaded.act('resume:game');
assert.equal(reloaded.game.step,3);
assert(reloaded.game.english&&reloaded.game.hint);
assert.equal(reloaded.game.choices.map(o=>o[0]).join(),order);
pick(reloaded,'night6');
assert.equal(shared.get(key+'.ending.quiet'),'true');
assert(root.innerHTML.includes('playing alone'));
second.start(second.places[2],'last');
pick(second,'thread6');
second.act('next');
assert.equal(shared.get(key+'.ending.split'),'true');
const third=openTab(shared);
assert(root.innerHTML.includes('3 of 15 endings'));
third.act('resume:game');
assert.equal(third.game.reply[0],'night6');
third.act('next');
assert.equal(third.game.end,'quiet');
assert.equal(third.score().size,1);
third.act('retry');
assert.equal(third.game.node,'play');
assert.equal(third.game.step,3);
assert.equal(third.game.choices.map(o=>o[0]).join(),order);
pick(third,'sorry5');
third.act('next');
assert.equal(third.game.end,'match');
assert.equal(third.score().size,3);
third.act('home');
assert(!root.innerHTML.includes('resume:game'));
assert(root.innerHTML.includes('4 of 15 endings'));
third.start(third.places[1],'game');
pick(third,'game4');third.act('next');
pick(third,'sorry3');
assert.equal(third.score().size,3);
third.act('retry');
assert.equal(third.score().size,0);
const blocked=openTab({get(){throw Error()},set(){throw Error()}});
blocked.start(blocked.places[2],'last');
pick(blocked,'last2');blocked.act('next');blocked.act('home');
blocked.act('resume:last');
assert.equal(blocked.game.node,'eaten');
const broken=openTab(new Map([[key+'.scene.game','{"route":[{}]}']]));
assert(!root.innerHTML.includes('resume:game'));
console.log('PASS Your Turn saves, reloads, simultaneous tabs, feedback, scoring, repair and retry');
reloaded.act('next');
reloaded.act('rewind:1');
assert.equal(reloaded.game.step,2);
assert.equal(reloaded.game.node,'rival');
assert.equal(reloaded.score().size,1);
assert(root.innerHTML.includes('Last choice'));
pick(reloaded,'sorry5');reloaded.act('next');
assert.equal(reloaded.game.end,'match');
assert.equal(reloaded.score().size,2);
console.log('PASS earlier turn replay and score recalculation');
const prompt=openTab(new Map());
prompt.start(prompt.places[0],'price');
const openingText=line(nodes.price[0]).english;
assert(root.innerHTML.includes(openingText));
const firstReply=line('price3').english;
assert(!root.innerHTML.includes(firstReply));
prompt.act('english');
assert(root.innerHTML.includes(firstReply));
prompt.act('english');
assert(root.innerHTML.includes(openingText));
assert(!root.innerHTML.includes(firstReply));
console.log('PASS English prompt is visible before choosing, reply meanings are optional');
