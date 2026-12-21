// Offline practice history. Call begin when the first prompt is actually dealt,
// so leaving before an answer still changes the next opener.
(() => {
  function shuffle(items) {
    const copy = items.slice();
    for (let i=copy.length-1;i>0;i--) {
      const j=Math.floor(Math.random()*(i+1));
      [copy[i],copy[j]]=[copy[j],copy[i]];
    }
    return copy;
  }

  const histories=new Map();
  function create(name) {
    const key='celan.mix.'+name+'.v1';
    let history={recent:[],starts:{},difficulty:{}};
    try {
      const saved=JSON.parse(localStorage.getItem(key));
      if(Array.isArray(saved?.recent) && saved.starts && saved.difficulty) history=saved;
    } catch {}
    histories.set(name,history);
    function save(){
      try { localStorage.setItem(key,JSON.stringify(history)); } catch {}
    }
    // Store evidence separately for recognition, comprehension and application.
    function practice(ids,clean){
      history.words??={};
      for(const id of new Set(ids)){
        const prior=history.words[id]||0;
        history.words[id]=clean?Math.min(5,prior+1):Math.max(0,prior-1);
      }
    }
    function record(item,clean,applied=[]){
      if(name==='pop'||name==='rush')practice([item.id],clean);
      if(name==='flow')practice(applied,clean);
      const d=history.difficulty;
      d[item.id]=Math.min(4,Math.max(0,(d[item.id]||0)+(clean?-1:2)));
      history.recent=[item.id,...history.recent.filter(id=>id!==item.id)].slice(0,10);
      save();
    }
    // Reserve review slots for misses. Draw the rest from less recent material.
    // With ten cards, randomly choose two or three reviews plus surprise picks.
    function draw(pool,count,{review=0,wild=0,priority=()=>0}={}){
      const recent=w=>Number(history.recent.includes(w.id));
      const need=w=>(history.difficulty[w.id]||0)+priority(w);
      const candidates=shuffle(pool);
      const selected=candidates.slice().sort((a,b)=>need(b)-need(a)||recent(a)-recent(b))
        .slice(0,Math.min(count,review));
      const remaining=candidates.filter(w=>!selected.includes(w));
      const fresh=remaining.slice().sort((a,b)=>recent(a)-recent(b))
        .slice(0,Math.max(0,count-selected.length-wild));
      selected.push(...fresh);
      return shuffle(selected.concat(remaining.filter(w=>!selected.includes(w)).slice(0,count-selected.length)));
    }
    function mix(pool,count,priority){
      const review=Math.random()<.5?2:3;
      return draw(pool,count,{review,wild:4-review,priority});
    }
    function begin(group,items){
      const starts=history.starts;
      const previous=starts[group]||[];
      // Prefer an unused opener, then the least recently used one.
      const rank=w=>{
        const i=previous.indexOf(w.id);
        return i<0?0:previous.length-i;
      };
      const choices=items.filter(w=>w.id!==starts.last && w.id!==previous[0]);
      const lastSeen=w=>Number(w.id===history.recent[0]);
      const first=(choices.length?choices:items).slice().sort((a,b)=>
        rank(a)-rank(b)||lastSeen(a)-lastSeen(b))[0];
      starts[group]=[first.id,...previous.filter(id=>id!==first.id)].slice(0,10);
      starts.last=first.id;
      save();
      return [first,...items.filter(w=>w!==first)];
    }
    function expose(ids){
      history.words??={};
      for(const id of ids)history.words[id]??=0;
      save();
    }
    function familiarity(id){
      const pop=histories.get('pop'),rush=histories.get('rush');
      const recognition=pop?.words?.[id]||0;
      const comprehension=rush?.words?.[id]||0;
      const application=history.words?.[id]||0;
      let prior;
      if(id.includes('-s'))try{prior=JSON.parse(localStorage.getItem('celan.rush.v1'))?.practice?.[id]}catch{}
      const seen=prior||[pop,rush,history].some(h=>Object.hasOwn(h?.words||{},id)||Object.hasOwn(h?.difficulty||{},id));
      const confirmed=prior?.match&&prior.no?.length>=2;
      const total=recognition+comprehension+application;
      if(application>=3||(application>=1&&(confirmed||total>=4)))return 'Mastered';
      if(confirmed||total>=2)return 'Familiar';
      return seen?'Learning':'Unseen';
    }
    return {draw,mix,begin,record,familiarity,expose};
  }
  window.gameMix={create,shuffle};
})();
