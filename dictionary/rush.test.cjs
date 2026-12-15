const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=name=>fs.readFileSync(__dirname+'/'+name,'utf8');
const nodes={};
function node(id){
  return nodes[id]??={style:{},classList:{toggle(){},add(){},remove(){}},firstElementChild:{style:{},focus(){}},
    remove(){},append(child){this.child=child},scrollIntoView(){},querySelector:node,addEventListener(k,fn){this[k]=fn},clientWidth:300,setPointerCapture(){}};
}
let player;
let now=0,frame,next,saved,delay;
const ctx=vm.createContext({
  window:{addEventListener(){},WordPop:{unlocked:()=>10}},
  document:{createElement:()=>({}),getElementById:node,body:node('body')},performance:{now:()=>now},
  Audio:class{constructor(){player=this}play(){return Promise.resolve()}pause(){}},
  requestAnimationFrame(fn){frame=fn},cancelAnimationFrame(){},clearTimeout(){next=null},setTimeout(fn,ms){next=fn;delay=ms},
  localStorage:{getItem(){return saved},setItem(k,v){saved=v}}
});
for(const f of ['word-pop-data.js','game-voice.js','app_data/audio_catalog.js'])vm.runInContext(read(f),ctx);
const parse=vm.runInContext(read('script.js').split('function rowsToObjects')[0]+';parseCsv',ctx);
const entries=new Map();
for(const [id,,visible,,meaning,,,,senseId] of parse(read('app_data/dictionary_senses.csv'))){
  if(visible!=='Yes')continue;
  if(!entries.has(id))entries.set(id,{englishSenses:[]});
  entries.get(id).englishSenses.push({senseId,meaning});
}
vm.runInContext(read('rush.js').replace('window.CelanRush=', 'globalThis.test={get decks(){return decks},get game(){return g},compatible,pair,clueFor};window.CelanRush='),ctx);
ctx.window.CelanRush.activate(true,entries,new Map(Object.entries(JSON.parse(read('app_data/dictionary_families.json')))));
const api=ctx.test;
for(const pool of api.decks){
  assert.equal(pool.length,31);
  for(const w of pool){
    assert.ok(w.topic,w.word);
    assert.ok(!api.clueFor(w).startsWith('Think about '),w.hint);
    assert.ok(pool.filter(b=>api.compatible(w,b)).length>=2,w.word);
    for(let level=0;level<5;level++){
      const {shown,yes,clue}=api.pair(pool,w,level);
      assert.equal(yes,shown.id===w.id);
      assert.ok(clue&&!clue.includes('undefined'));
    }
  }
}
const nature=api.decks[0];
const lake=nature.find(w=>w.word==='Lun');
const sun=nature.find(w=>w.hint==='Sun');
assert.ok(api.compatible(lake,sun));
assert.match(api.pair([lake,sun],lake,0).clue,/shore/);
assert.equal(api.compatible(nature[16],nature[0]),false);
assert.equal(api.compatible(nature[8],nature[9]),false);
const click=a=>node('rushView').click({target:{closest:()=>({dataset:{rush:a}})}});
click('0');
const card=node('.cr-card');
function hearPair(){
  const game=api.game;
  assert.ok(player.src.endsWith(ctx.window.CELAN_AUDIO_CATALOG.headwords[game.word.word.toLowerCase()].path));
  player.onended();
  assert.equal(player.src,'../audio/games/english/'+encodeURIComponent(game.shown.id)+'.mp3');
  player.onended();
}
hearPair();
card.onpointerdown({isPrimary:true,button:0,clientX:100});
card.onpointerup({isPrimary:true,clientX:135});
assert.equal(api.game.total,0);
click('hint');click('hint');
assert.equal(api.game.hints,2);
assert.equal(card.child.textContent,api.game.clue);
const correct=()=>click(api.game.yes?'yes':'no');
correct();
assert.equal(api.game.points,50);
assert.equal(api.game.combo,0);
next();
for(let i=0;i<10;i++){correct();if(i<9)next()}
assert.equal(api.game.rush,15000);
assert.equal(api.game.hints,3);
assert.match(node('.cr-message').innerHTML,/Golden Rush!.*Double points/);
assert.ok(delay>=3500);
click('hold');
assert.equal(next,null);
click('next');
assert.equal(api.game.rush,15000);
now+=1200;frame();
assert.equal(api.game.rush,15000);
assert.equal(api.game.left,api.game.duration);
hearPair();
now+=500;frame();
assert.equal(api.game.rush,14500);
const missed=api.game.word;
click(api.game.yes?'no':'yes');
assert.equal(api.game.rush,0);
assert.equal(api.game.lives,2);
assert.ok(delay>=3500);
next();
for(let i=0;i<3;i++){
  assert.notEqual(api.game.word,missed);
  hearPair();
  correct();
  if(!api.game.yes)assert.ok(delay>=3500);
  next();
}
assert.equal(api.game.word,missed);
for(let i=0;i<2;i++){now+=20000;frame();next()}
assert.equal(api.game,null);
assert.equal(JSON.parse(saved).streak,10);
console.log('PASS: 310 Rush cards, sense checks, hints, swipe threshold, streaks, timeouts and results');
