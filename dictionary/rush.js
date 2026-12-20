(() => {
  const root=document.getElementById('rushView');
  const key='celan.rush.v1';
  const mix=window.gameMix.create('rush');
  const levels=['Warm up','Picking up','Close calls','Quick draw','Expert'];
  const pick=a=>a[Math.floor(Math.random()*a.length)];
  const clean=s=>s.toLowerCase().replace(/[^a-z]+/g,' ').trim();
  // Topics provide a memory cue even when there is no recorded derivation.
  const topics=[
    ['Water and coastlines','0 3 4 11 13 14 15 16 27 28 29 30','Terrain','2 5 10 17 18 19 20 21 22 23 24 25 26','Growing things','6 7 12','Light and heat','1 8 9'],
    ['Changing seasons','0 1 2 3 14 15','Air and movement','4 18 28 30','Light and storms','5 6 10 13 17 22','Moisture','7 8 9 12 16 19 20 21 23','Changes in temperature','11 24 25 26 27 29'],
    ['Age and identity','0 1 2 3 6','Close connections','4 12 16 17 23 27 28 29','Generations','5 8 11 13 14 21','Family relationships','7 9 10 15 18 19 20 22 24','Community roles','25 26 30'],
    ['Baking and grains','0 7 8 10 11 12 25 28','Ingredients and flavor','2 3 5 9 13 14 15 16 27 29','Drinks','4 6 17 18 21 30','Meals and snacks','1 19 20 22 23 24 26'],
    ['Around the house','0 2 4 6 7 8 15 16','Tools and fasteners','1 3 23 24 27 28 29','Kitchen and storage','5 9 10 11 12 13 14 30','Things you wear','17 18 19 20 21 22 25 26'],
    ['Hands and objects','0 1 2 3 4 5 6 22','Movement and position','7 8 9 28 29','Effort and outcomes','10 11 12 14 30','Thought and memory','13 15 16 17','The senses','18 24 25','Preparing or eating food','19 20 21 23 26 27'],
    ['Positive feelings','0 3 4 7 8 9 11 18 19 21 22','Wanting and comparison','1 10 12 23 24','Distress or unease','2 5 6 13 16 17 20 25 26 27 29 30','Anger and conflict','14 15 28'],
    ['Counting','0 1 2 3 4 5 6 7 8 9 10','Amounts and limits','11 12 13 14 15 16 17 18 25 29 30','Physical measures','19 20 21 27 28','Passing time','22 23 24 26'],
    ['Movement and terrain','0 3 4 5 6 10 12 14 30','Hunting and feeding','1 7 8 9 11 13 15 17 26 27','Life near water','16 18 19 20 21','Animal life and habitats','2 22 23 24 25 28 29'],
    ['Time and reality','1 2 3 4 5 6','Mystical forces','0 7 8 9','Memory and tradition','11 13 17 19 21 23 29 30','Rituals of the natural world','10 12 14 15 16 18 20 22 24 25 26 27 28']
  ];
  const ambiguous=[['Water','River'],['Sun','Star'],['Handspan','Unit of length'],['Some','Few'],['Sibling','Sister'],['To mourn','To be sad'],['Ancestor','Elder ancestor'],['Pollinator','Pollinator bird'],['Fish','Schooling fish'],['Burrowing rodent','Burrowing creature'],['Scavenger','Swamp scavenger']];
  function compatible(a,b){
    if(a===b || ambiguous.some(pair=>pair.includes(a.hint)&&pair.includes(b.hint)))return false;
    const x=clean(a.hint), y=clean(b.hint);
    const has=(s,t)=>(' '+s+' ').includes(' '+t+' ');
    return !has(x,y)&&!has(y,x)&&!has(a.senses,y)&&!has(b.senses,x);
  }
  function prepare(deck,i,entries,families){
    const labels=[];
    for(let j=0;j<topics[i].length;j+=2){
      for(const index of topics[i][j+1].split(' '))labels[index]=topics[i][j];
    }
    return deck.words.map((w,j)=>{
      const id=w.word.toLowerCase(), entry=entries.get(id);
      if(!entry?.englishSenses.some(s=>s.senseId===w.id))return null;
      const parts=(families.get(id)?.components||[]).filter(p=>p.kind==='root' && p.meaning && p.form && p.source && p.meaning.length<36 && clean(p.form)!==clean(w.word));
      return {...w,topic:labels[j],parts,senses:clean(entry.englishSenses.map(s=>s.meaning).join(' / '))};
    }).filter(Boolean);
  }
  // Context clues belong to the selected sense, independent of the proposed match.
  const contextClues = {
    "jekvarin-s1": "Picture a seafood dish with a coiled shell.",
    "mbetu-s1": "Think of a minimum that must be reached.",
    "senu-s1": "Think of a limit you cannot go above.",
    "dren-s1": "Think of what fills a well.",
    "krez-s1": "Think of what a camp needs on a cold night.",
    "morl-s1": "Picture a climb that takes you above the clouds.",
    "mahr-s1": "Imagine sailing for days without seeing land.",
    "velk-s1": "Think of what forms on a pond in winter.",
    "sadar-s2": "Picture tiny grains slipping through your fingers.",
    "nyel-s1": "Look up on a clear night, far beyond the clouds.",
    "terradren-s1": "Think of what helps a garden thrive.",
    "morldren-s1": "Imagine a roar at the edge of a cliff.",
    "verdor-s1": "Picture a walk beneath a canopy of leaves.",
    "lun-s1": "Imagine standing on the shore. You can see land on the other side.",
    "awek-s2": "Imagine fresh water bubbling up from underground.",
    "terlin-s1": "Picture land you can sail all the way around.",
    "dro-s3": "Think of a winding path from the mountains to the sea.",
    "shalithor-s1": "Imagine opening the curtains at noon.",
    "feneth-s1": "Think of how a cup feels just after you pour tea.",
    "veleth-s1": "Think of how your hands feel in winter.",
    "eshlor-s1": "Watch which way a flag points.",
    "esh-s1": "Think of where you would look for clouds.",
    "kadron-s1": "Picture a grown-up in the same age group as a father.",
    "azron-s1": "Picture a grown-up in the same age group as a mother.",
    "kadfel-s1": "Picture a young son at play.",
    "ser-s1": "Think of someone you enjoy spending time with.",
    "tavan-s1": "Think one generation above a child.",
    "felka-s1": "Think one generation below a parent.",
    "zhiren-s1": "Think of someone who shares a parent with you.",
    "velar-s1": "Go back two generations in a family tree.",
    "tavrel-s1": "Think of someone who grew up alongside your parent.",
    "kalvokesh-s1": "Think of the relatives you gain through marriage.",
    "ilan-s1": "Picture someone taking notes in a lesson.",
    "liorin-s1": "Picture someone guiding a class through a lesson.",
    "ohmbaen-s1": "Think of a deeply personal bond with someone you love.",
    "tlakorin-s1": "Who would you tell a secret to?",
    "khumlor-s1": "Think of a circle held together by choice.",
    "varadan-s1": "Picture someone trading goods at a market.",
    "emilolan-s1": "Think of what you might drizzle into a pan.",
    "phelkarin-s1": "Picture a warm bowl of soft grains.",
    "vethhar-s1": "Look for a seasoning among the ingredients.",
    "shem-s1": "Think of what you might use to eat soup.",
    "krezvek-s1": "Picture a deep vessel over a fire.",
    "krezpral-s1": "Picture a shallow surface for frying.",
    "emilpral-s1": "Think of what you serve a meal on.",
    "eshpral-s1": "Picture a row of books resting on it.",
    "xarvek-s1": "Think of where dishes go after washing.",
    "lorinorxar-s1": "Think of something worn above the eyes.",
    "dor-s2": "Imagine setting a book down on a table.",
    "vekaen-s1": "Imagine taking a parcel across the room.",
    "korinaen-s1": "Think of keeping something in your grasp.",
    "kaxaraen-s1": "Imagine letting someone in through a door.",
    "xaraen-s1": "Imagine shutting out a draft.",
    "jekaen-s1": "Imagine facing a different direction.",
    "sharaen-s1": "Picture walking behind a guide.",
    "dar-s2": "Imagine staying until a friend arrives.",
    "min-s1": "Imagine setting off on foot.",
    "siv-s2": "Think of an attempt before you know the outcome.",
    "sivathaen-s1": "Think of finally reaching your goal.",
    "sivrethaen-s1": "Imagine an attempt that falls short.",
    "tharsharaen-s1": "Picture two paths and a decision.",
    "drenvaraen-s1": "Imagine making something different.",
    "kes-s2": "Think of the moment a detail catches your eye.",
    "jelaen-s1": "Think of testing a soup for salt.",
    "kelvorthamaen-s1": "Think of what your teeth do before you swallow.",
    "drentalaen-s1": "Imagine tipping a jug over a glass.",
    "jekthamaen-s1": "Picture a spoon moving in circles.",
    "drenselaen-s1": "Think of getting mud off your hands.",
    "tovaen-s1": "Imagine feeling a texture with your fingertips.",
    "vial-s1": "Think of the feeling that brings a smile.",
    "thera-s1": "Think of missing someone far away.",
    "reth-s1": "Imagine having doubts about what comes next.",
    "kalor-s1": "Think of acting even when you are scared.",
    "vaar-s1": "Picture the calm after an argument ends.",
    "fah'thar-s1": "Think of the feeling that follows a deep loss.",
    "fahaen-s1": "Imagine hearing footsteps in a dark room.",
    "ohmaen-s1": "Think of cherishing someone deeply.",
    "seraen-s1": "Imagine relying on someone to keep a promise.",
    "theraen-s1": "Imagine wishing intensely for home.",
    "vialaen-s1": "Picture celebrating wonderful news.",
    "ravokhaen-s1": "Imagine wanting something intensely.",
    "nkathalaen-s1": "Think of feeling low after bad news.",
    "rathaen-s1": "Think of a very strong dislike.",
    "krezaen-s1": "Imagine losing your temper.",
    "rethaen-s1": "Think of lying awake imagining what might go wrong.",
    "thaalaen-s1": "Picture seeing a vast mountain range for the first time.",
    "vaaranoraen-s1": "Imagine being happy with what you have.",
    "vaar'kelaen-s1": "Imagine hearing that everyone is safe.",
    "zev-s1": "Think of wanting something someone else has.",
    "mira-s2": "Think of blushing after a public mistake.",
    "daku-s1": "Picture a long afternoon with nothing to do.",
    "fah'tharaen-s1": "Think of remembering someone after a loss.",
    "verin-s1": "Think of how many remain after the last one leaves.",
    "unar-s1": "Think of a single item.",
    "del-s1": "Think of a pair.",
    "tren-s1": "Count the sides of a triangle.",
    "quen-s1": "Count the corners of a square.",
    "peth-s1": "Count the fingers on one hand, including the thumb.",
    "senar-s1": "Count the faces of a cube.",
    "sethe-s1": "Count the days in a week.",
    "oven-s1": "Count the legs of a spider.",
    "nevar-s1": "Think of a grid with three rows of three.",
    "tenar-s1": "Count the fingers on both hands, including thumbs.",
    "ilinor-s1": "Imagine a group with nobody left out.",
    "som-s1": "Think of part of a group.",
    "melen-s1": "Picture a crowd.",
    "ekor-s1": "Imagine handing out gifts one person at a time.",
    "worlian-s1": "Think of having exactly what you need.",
    "korineth-s1": "Imagine measuring with your fingers spread wide.",
    "shar-s1": "Picture the distance covered in a step.",
    "kinn-s1": "Think of the time from one sunrise to the next.",
    "shen-s2": "Think of measuring how much there is.",
    "kor-s2": "Think of measuring how far something stretches.",
    "zun-s1": "Imagine a jar after the last drop is gone.",
    "harven-s1": "Picture supplies being carried on a long journey.",
    "zharrel-s1": "Picture a hunter stalking prey among trees.",
    "tharnspinners-s1": "Think of an animal with eight legs.",
    "veilgliders-s1": "Imagine catching insects while sailing through the air.",
    "tharokh-s1": "Think of a rider on a very long journey.",
    "velshen-s1": "Imagine an animal digging a tunnel.",
    "shavrek-s1": "Picture a search for food on steep ledges.",
    "mossquill-s1": "Think of a visitor moving between flowers.",
    "rynarth-s1": "Picture a hunter resembling a small wild canine.",
    "vroshan-s1": "Think of feeding on what other animals leave behind.",
    "brinnek-s1": "Imagine following fresh pastures with the seasons.",
    "thravic-s1": "Picture waiting in hiding for prey.",
    "fennlur-s1": "Think of moving quickly as a group.",
    "vexflit-s1": "Picture a winged visitor carrying pollen between blooms.",
    "grivol-s1": "Imagine gnawing teeth and underground tunnels.",
    "rethal-s1": "Picture hunting in flowing water.",
    "lumora-s1": "Picture a group swimming in perfect unison.",
    "thryssal-s1": "Think of finding leftovers in wetlands.",
    "braskal-s1": "Picture feeding on plants along the shore.",
    "selkari-s1": "Think of a protector in deep waters.",
    "nesh-s1": "Picture fins moving beneath the surface.",
    "zor-s1": "Think of the broad group that includes both birds and mammals.",
    "nali-s2": "Think of how biologists group related organisms.",
    "terra-s2": "Think of the force at the center of Ohnosha’s mysteries.",
    "norvaar-s1": "Imagine crossing a threshold into a different era.",
    "norzhir-s1": "Picture events arranged in the order they happen.",
    "felnor-s1": "Imagine finding a gap between two moments.",
    "vethvelrathor-s1": "Think of a trace left by another reality.",
    "lianreth-s1": "Imagine a place where the normal rules no longer hold.",
    "aru-s2": "Think of a force that a spell draws upon.",
    "arural-s1": "Think of the person who casts a spell.",
    "shal'taleth-s1": "Think of a ceremony involving a glow.",
    "bel'rathorimeth-s1": "Picture the past as threads brought together.",
    "aen'moreth-s1": "Imagine exhaling over a piece of rock.",
    "lorin'ohmeth-s1": "Think of a ceremony held when someone needs direction."
};
  function clueFor(word){
    if(contextClues[word.id])return contextClues[word.id];
    const part=word.parts.find(p=>!clean(p.meaning).includes(clean(word.hint))&&!clean(word.hint).includes(clean(p.meaning)));
    if(!part)return 'Think about '+word.topic.toLowerCase()+'.';
    return 'Look for '+part.form+' — '+part.meaning.replace(/^\(|\)$/g,'')+'. What does the whole word add?';
  }
  function pair(pool,word,level,last){
    const valid=pool.filter(other=>compatible(word,other));
    const fresh=valid.filter(other=>other.id!==last);
    const options=fresh.length?fresh:valid;
    const related=options.filter(x=>x.topic===word.topic);
    const roots=options.filter(x=>x.parts.some(p=>word.parts.some(q=>q.id && q.id===p.id)));
    const distant=options.filter(x=>x.topic!==word.topic);
    const other=(level>=3 && pick(roots)) || (level>=2 && pick(related)) || (level===0 && pick(distant)) || pick(options);
    const yes=Math.random()<.5;
    const clue=clueFor(word);
    return {word,shown:yes?word:other,yes,clue};
  }
  let decks=[],active=false,g,frame,wait,drag,temporary=false;
  const voice=window.createGameVoice();
  let stats={high:0,streak:0,plays:0,practice:{}};
  try{stats=JSON.parse(localStorage.getItem(key))||stats;}catch{temporary=true;}
  function persist(){
    try{localStorage.setItem(key,JSON.stringify(stats));}catch{temporary=true;}
  }
  const mastered=()=>Object.values(stats.practice).filter(x=>x.match && x.no.length>=2).length;
  const find=s=>root.querySelector('.cr-'+s);
  const btn=(a,label)=>`<button type="button" data-rush="${a}">${label}</button>`;
  // Keep feedback tones separate from vocabulary recordings.
  let sound;
  function enableSound(){
    if(stats.muted || !window.AudioContext)return;
    try{
      sound??=new window.AudioContext();
      if(sound.state==='suspended')sound.resume().catch(()=>{});
    }catch{ /* Visual feedback remains available. */ }
  }
  function cue(notes){
    if(!sound || stats.muted || sound.state!=='running')return;
    notes.forEach((frequency,index)=>{
      const at=sound.currentTime+.105*index;
      const tone=sound.createOscillator(), volume=sound.createGain();
      tone.frequency.value=frequency;
      volume.gain.setValueAtTime(0,at);
      volume.gain.linearRampToValueAtTime(.045,at+.012);
      volume.gain.exponentialRampToValueAtTime(.0001,at+.28);
      tone.connect(volume).connect(sound.destination);
      tone.start(at);
      tone.stop(at+.3);
    });
  }
  const effectsLabel=()=>stats.muted?'Chimes off':'Chimes on';
  function stop(){
    cancelAnimationFrame(frame);
    clearTimeout(wait);
    voice.stop();
    g=drag=null;
    document.body.classList.remove('cr-open');
  }
  let preview;
  function home(){
    stop();
    const selected=Number.isInteger(stats.last)&&decks[stats.last]?stats.last:0;
    const [sample]=mix.begin('preview'+selected,window.gameMix.shuffle(decks[selected]));
    preview=sample;
    root.innerHTML=`<div class="cr-launch">
      <div class="cr-scene">
        <svg class="cr-valley" aria-hidden="true" viewBox="0 0 800 300" preserveAspectRatio="none">
          <path fill="#a6d5e8" d="M0 98L98 32 217 149 270 112 405 200 553 93 593 119 715 18 800 95V300H0Z"/>
          <path fill="#fff" opacity=".85" d="M50 65L98 32 154 87 104 63 94 78 83 57ZM650 72L715 18 776 73 720 47 704 62 692 49Z"/>
          <path fill="#70b2cd" d="M0 57Q100 193 204 168T420 217Q490 170 567 159T800 82V300H0Z"/>
          <path fill="#a4d8ec" d="M0 200H800V300H0Z"/>
          <path fill="#47839b" d="M0 89Q149 200 331 199L225 216 0 224ZM800 98Q660 188 516 191L471 200 800 218Z"/>
          <path fill="#2a5c71" d="M0 137L54 166 46 166 68 108 85 161 78 161 94 190 116 199 136 150 150 201Q225 235 327 232L105 254Q56 266 0 300ZM800 129L762 149 741 91 720 159 727 159 711 186 686 199 672 154 655 210Q590 232 526 237Q690 239 800 300Z"/>
          <path fill="none" stroke="#fff" stroke-width="4" opacity=".65" stroke-linecap="round" d="M332 217h47m63 0h32m-158 37h110m37 0h14m-132 25h30m27 0h56"/>
        </svg>
        <h3>Celan <em>Rush</em></h3>
        <div class="cr-fan" aria-label="Example match">
          <div class="cr-example"><strong>${sample.word}</strong><i>${sample.hint}</i><b aria-hidden="true">✓</b></div>
        </div>
      </div>
      <div class="cr-start">
        <div class="cr-directions"><span>← Mismatch</span><span>Match →</span></div>
        ${btn(selected,'<span aria-hidden="true">▶</span> Play '+window.wordPopDecks[selected].name)}
        <div class="cr-records"><span><b>${stats.high}</b>Best score</span><span><b>${stats.streak}</b>Best streak</span><span><b>${mastered()}</b>Mastered</span></div>
      </div>
      <div class="cr-milestones"><span><b>10 in a row</b>Golden Rush</span><span><b>15 in a row</b>Triple Rush</span><span><b>30 in a row</b>Sudden death</span></div>
      <div>${btn('narrator',narrationLabel())} Hear Celan first, then the English option.</div>
      <details class="cr-picker"><summary>Choose category <small>${decks.length} / 10 unlocked</small></summary>
        <div class="cr-decks">${window.wordPopDecks.map((d,i)=>i<decks.length?btn(i,d.name):`<button disabled>${d.name} · Locked</button>`).join('')}</div>
        <p>Complete a category in Word Pop to open the next one here.</p>
      </details>
      <details><summary>How to play</summary>
        <p>Swipe right if the English meaning matches the Celan word. Swipe left if it doesn’t. You can also tap the buttons or use the arrow keys.</p>
        <p>You have three lives. A mistake or timeout costs one life. The clock waits for the first reading. Replays use time. Use one of three hints to pause the clock and play for half points.</p>
        <p>Every 10 correct answers without hints earns a hint and 15 seconds of double points. A mistake ends the bonus.</p>
        <p>On your last heart, get three right in a row without hints to recover a heart once per run. A hint resets the rescue count.</p>
        <p>At a 15 streak, try five cards for triple points. At 30, risk sudden death for quadruple points. You can skip either. Both pause Golden Rush and lock hints for five cards.</p>
        <p>To master a word, recognize a match and reject two different mismatches without hints.</p>
      </details>
      ${temporary?'Progress lasts for this visit only.':''}</div>`;
  }
  function speak(w){voice.pronounce(w);}
  const narrationLabel=()=>stats.quiet?'Nicola off':'Nicola on';
  function start(i){
    stop();
    enableSound();
    stats.last=i;
    persist();
    g={pool:decks[i],i,luckyAt:3+Math.floor(Math.random()*6),lives:3,hints:3,used:0,points:0,combo:0,best:0,rush:0,correct:0,total:0,missed:new Map(),bag:[],remaining:[],reviews:[],savedHeart:false,rescue:0,newMasters:0,offered:new Set(),wins:[],trial:null};
    document.body.classList.add('cr-open');
    root.innerHTML=`<div class="cr-screen"><div class="cr-phone">
      <div class="cr-row">${btn('exit','‹ Exit')}${btn('effects',effectsLabel())}${btn('pause','Pause')}</div>
      <div class="cr-row cr-info"></div><div class="cr-meter"><div></div></div>
      <div><div class="cr-row cr-clock"></div><div class="cr-track"></div></div>
      <div class="cr-stack"><div class="cr-card" aria-live="polite"></div></div>
      <div class="cr-message" role="status"></div>
      <div class="cr-row cr-tools">${btn('audio','▶ Listen')}${btn('hint','Hint')}</div>
      <div class="cr-row cr-answers">${btn('no','← Mismatch')}${btn('yes','Match →')}</div>
      <div class="cr-cover" hidden>${btn('pause','Resume')}</div>
    </div></div>`;
    const card=find('card');
    card.onpointerdown=e=>{
      if(g.busy||g.paused||!e.isPrimary||e.button!==0)return;
      drag=e.clientX;
      card.setPointerCapture(e.pointerId);
    };
    card.onpointermove=e=>{
      if(drag===null||!e.isPrimary)return;
      const dx=e.clientX-drag;
      find('answers').classList.toggle('left',dx<-28);
      find('answers').classList.toggle('right',dx>28);
      card.style.transform='translateX('+dx+'px) rotate('+dx/15+'deg)';
    };
    card.onpointercancel=resetDrag;
    card.onpointerup=e=>{
      if(drag===null||!e.isPrimary)return;
      const dx=e.clientX-drag;
      resetDrag();
      if(Math.abs(dx)>Math.max(54,card.clientWidth*.24))answer(dx>0);
    };
    next();
  }
  function resetDrag(){
    drag=null;
    find('answers').classList.remove('left','right');
    find('card').style.transform='';
  }

  const trials={
    triple:{name:'Triple Rush',rate:3,rule:'A miss costs one heart and ends the challenge.'},
    sudden:{name:'Sudden death',rate:4,rule:'One miss or timeout ends your run, even with hearts left.'}
  };
  function offer(kind){
    const challenge=trials[kind];
    g.offered.add(kind);
    g.offer=kind;
    voice.stop();
    find('phone').classList.remove('gold');
    find('phone').classList.add('choosing');
    find('card').className='cr-card cr-offer';
    find('card').innerHTML=`<small>${g.combo} in a row</small><strong>${challenge.name}</strong><span>5 cards · ${challenge.rate}× points · No hints</span>`;
    find('clock').textContent='Take a breath · Clock paused';
    find('message').className='cr-message';
    find('message').textContent=challenge.rule+(g.rush?' Golden Rush waits for you.':'');
    find('answers').innerHTML=btn('skip','Keep playing')+btn('accept','I’m in →');
    root.querySelector('[data-rush="skip"]').focus();
    cue([392,523,659]);
  }
  function choose(accept){
    if(accept)g.trial={...trials[g.offer],left:5};
    g.offer=null;
    find('phone').classList.remove('choosing');
    next();
    root.querySelector('[data-rush="pause"]').focus();
  }
  function next(){
    if(!g.lives)return finish();
    if(g.combo===15&&!g.offered.has('triple'))return offer('triple');
    if(g.combo===30&&!g.offered.has('sudden'))return offer('sudden');
    g.busy=g.hinted=false;
    find('answers').innerHTML=btn('no','← Mismatch')+btn('yes','Match →');
    find('message').className='cr-message';
    g.level=Math.min(4,Math.floor(g.total/10));
    g.recovering=g.lives===1&&!g.savedHeart&&!g.trial;
    g.lucky=g.total===g.luckyAt&&!g.recovering;
    // Revisit a miss after three intervening cards, with a fresh pairing.
    let word;
    if(g.reviews[0]?.due<=g.total){
      word=g.reviews.shift().word;
    }else{
      if(!g.bag.length){
        // Deal in waves without repeating a target until the category cycles.
        if(!g.remaining.length)g.remaining=g.pool.filter(w=>!g.reviews.some(r=>r.word===w));
        const priority=w=>{
          const seen=stats.practice[w.id];
          return seen?.match&&seen.no.length>=2?0:1;
        };
        const count=g.remaining.length<=11?g.remaining.length:10;
        g.bag=mix.mix(g.remaining,count,priority);
        if(!g.total){
          const candidates=g.bag.filter(w=>w!==preview);
          const [first]=mix.begin(g.i,candidates);
          g.bag=[first,...g.bag.filter(w=>w!==first)];
        }else if(g.bag[0]===g.word&&g.bag.length>1)g.bag.push(g.bag.shift());
        g.remaining=g.remaining.filter(w=>!g.bag.includes(w));
      }
      word=g.bag.shift();
    }
    Object.assign(g,pair(g.pool,word,g.level,stats.lastPair?.[word.id]));
    if(!stats.quiet)voice.pair(word,g.shown);
    else voice.stop();
    // Only the automatic pair earns listening time. Bound the wait on stalled media.
    g.readingBudget=stats.quiet?0:5500;
    g.left=g.duration=([10,8,6,4,3][g.level]+Math.max(0,Math.ceil((word.word.length-8)/4))+Math.max(0,Math.ceil((g.shown.hint.length-15)/8)))*1000;
    if(g.recovering)g.left=g.duration=Math.max(g.duration,8000);
    find('card').className='cr-card';
    find('card').innerHTML=`<small>${window.wordPopDecks[g.i].name}</small><strong>${word.word}</strong><span>${g.shown.hint}</span>`;
    find('message').textContent=g.trial?g.trial.name+' · '+g.trial.left+' left · '+g.trial.rate+'× points':
      g.recovering?'Get '+(3-g.rescue)+' more right without hints to win back a heart.':
      g.lucky?'✦ Lucky card · +100 without a hint':g.rush?'Golden Rush · Double points':g.total===0?'Swipe left for a mismatch or right for a match.':
      g.combo%10>=7?(10-g.combo%10)+' more to Golden Rush!':'Does the meaning match?';
    update();
    g.last=performance.now();
    tick();
  }
  function update(){
    find('info').innerHTML=`<span>${'♥'.repeat(g.lives)}</span><span>${g.combo} streak</span><b>${g.points} pts</b>`;
    const hint=root.querySelector('[data-rush="hint"]');
    hint.textContent=g.trial?'Hints locked':'Hint · '+g.hints;
    hint.disabled=!!(g.trial||g.hinted||!g.hints||g.busy);
    const phone=find('phone');
    phone.classList.toggle('gold',g.rush>0&&!g.trial);
    phone.classList.toggle('trial',!!g.trial);
    phone.classList.toggle('danger',g.lives===1||g.trial?.rate===4);
    const rescue=g.lives===1&&!g.savedHeart&&!g.trial;
    const size=g.trial?5:rescue?3:10;
    const filled=g.trial?5-g.trial.left:rescue?g.rescue:g.combo%10||(g.combo?10:0);
    const goal=g.trial?g.trial.name:rescue?'Heart rescue':'Golden Rush';
    find('track').innerHTML=`<span>${goal}</span><div aria-label="${filled} of ${size}">${Array.from({length:size},(_,i)=>'<i class="'+(i<filled?'lit':'')+'"></i>').join('')}</div>`;
  }
  function tick(){
    if(!g||g.busy||g.paused||g.hinted)return;
    const now=performance.now();
    let elapsed=now-g.last;
    if(voice.reading && g.readingBudget>0){
      const listening=Math.min(elapsed,g.readingBudget);
      g.readingBudget-=listening;
      elapsed-=listening;
    }else g.readingBudget=0;
    g.last=now;
    g.left=Math.max(0,g.left-elapsed);
    const wasGold=g.rush>0;
    if(!g.trial)g.rush=Math.max(0,g.rush-elapsed);
    if(wasGold&&!g.rush){
      find('message').textContent='Golden Rush complete · Regular points';
      cue([659,523]);
    }
    find('phone').classList.toggle('gold',g.rush>0&&!g.trial);
    find('meter').firstElementChild.style.width=(100*g.left/g.duration)+'%';
    find('clock').innerHTML=`<span>${g.trial?g.trial.name+' · '+g.trial.rate+'×':g.recovering?'Last heart · '+g.rescue+'/3':g.rush?'Golden Rush · 2× · '+Math.ceil(g.rush/1000)+'s':levels[g.level]}</span><span>${g.readingBudget>0?'Listening…':Math.ceil(g.left/1000)+'s'}</span>`;
    if(!g.left)return answer(null);
    frame=requestAnimationFrame(tick);
  }
  function answer(choice){
    if(!g||g.busy||g.paused)return;
    cancelAnimationFrame(frame);
    resetDrag();
    g.busy=true;
    g.total++;
    const ok=choice===g.yes;
    mix.record(g.word,ok&&!g.hinted);
    stats.lastPair??={};
    stats.lastPair[g.word.id]=g.shown.id;
    const wasGold=g.rush>0;
    const trial=g.trial;
    let message,bonus=false,master=false,rescued=false,won=false;
    if(ok){
      g.correct++;
      if(!g.hinted){
        g.combo++;
        g.best=Math.max(g.best,g.combo);
        const seen=stats.practice[g.word.id]??={match:false,no:[]};
        const known=seen.match&&seen.no.length>=2;
        if(g.yes)seen.match=true;
        else if(!seen.no.includes(g.shown.id)&&seen.no.length<2)seen.no.push(g.shown.id);
        master=!known&&seen.match&&seen.no.length>=2;
        if(master)g.newMasters++;
        if(g.recovering&&++g.rescue===3){
          g.savedHeart=rescued=true;
          g.lives++;
        }
      }
      const lucky=g.lucky&&!g.hinted;
      const points=(lucky?100:0)+(g.hinted?50:100)*(1+Math.min(2,Math.floor(g.combo/5)))*(trial?trial.rate:g.rush?2:1);
      if(trial&&--trial.left===0){
        won=true;
        g.wins.push(trial.name);
        g.trial=null;
      }
      g.points+=points;
      message=(lucky?'✦ Lucky card':g.yes?'Match':'Good catch')+' · +'+points;
      if(!g.hinted&&g.combo%10===0){
        g.hints=Math.min(5,g.hints+1);
        g.rush=15000;
        bonus=true;
      }
    }else{
      g.lives=trial?.rate===4?0:g.lives-1;
      g.trial=null;
      g.rescue=0;
      g.combo=g.rush=0;
      g.missed.set(g.word.id,g.word);
      g.reviews.push({word:g.word,due:g.total+3});
      message=choice===null?'Time’s up':g.yes?'That was a match':'That was a mismatch';
    }
    stats.high=Math.max(stats.high,g.points);
    stats.streak=Math.max(stats.streak,g.best);
    persist();
    update();
    find('clue')?.remove();
    find('card').classList.add(ok?'right':'wrong');
    find('card').querySelector('span').textContent=g.word.hint;
    const changed=!g.yes;
    find('card').querySelector('small').textContent=changed?'Correct meaning':'Word & meaning';
    find('clock').textContent=message+(master?' · Mastered!':'');
    find('meter').firstElementChild.style.width='100%';
    const status=find('message');
    if(rescued){
      status.classList.add('cr-rescued');
      status.innerHTML='<strong>♥ Heart restored!</strong><span>Three clean answers in a row</span>';
      cue([392,494,587,784]);
    }else if(bonus){
      status.classList.add('cr-bonus');
      status.innerHTML='<strong>✦ Golden Rush!</strong><span>Double points for 15 seconds</span>';
      if(won)status.innerHTML='<strong>✦ Golden Rush!</strong><span>'+trial.name+' cleared · 2× for 15 seconds</span>';
      cue([523,659,784,1047]);
    }else if(won||(!ok&&trial)){
      status.textContent=trial.name+(won?' cleared!':trial.rate===4?' · Run over':' ended · One heart lost');
      cue(won?[659,784,1047]:[440,330,247]);
    }else if(!ok&&g.lives===1&&!g.savedHeart){
      status.textContent='Last heart! Three clean answers earn one back.';
      cue([330,247]);
    }else if(master){
      status.textContent='Mastered · '+g.word.word+' — '+g.word.hint;
      cue([523,784,988]);
    }else if(ok&&trial){
      status.textContent=trial.name+' · '+trial.left+' left · '+trial.rate+'× points';
      cue([659,988]);
    }else if(ok&&g.recovering&&!g.hinted){
      status.textContent='Heart rescue · '+g.rescue+' of 3';
      cue([523,659+g.rescue*65]);
    }else{
      const explanation=g.word.parts.slice(0,2).map(p=>p.form+' '+p.meaning).join(' + ');
      status.textContent=wasGold&&!ok?'Golden Rush ended':(changed||!ok)&&explanation?explanation:
        g.rush?'Golden Rush · 2× · '+Math.ceil(g.rush/1000)+'s':ok?'✓ '+g.word.word+' — '+g.word.hint:'Listen and try this word again.';
      const pitch=[392,440,494,523,587,659,784,880,988,1047][Math.max(0,(g.combo-1)%10)];
      cue(ok?[pitch,pitch*1.25]:[392,330]);
    }
    find('answers').innerHTML=btn('hold','Hold')+btn('next',g.lives?'Next →':'Results →');
    speak(g.word);
    const delay=bonus||rescued?4100:!ok||changed||won||master?3500:Math.max(1200,1800-g.level*150);
    wait=setTimeout(()=>{if(g.paused)g.pending=true;else next();},delay);
  }
  function holdMeaning(){
    clearTimeout(wait);
    const hold=root.querySelector('[data-rush="hold"]');
    hold.textContent='Held';
    hold.disabled=true;
  }
  function pause(){
    resetDrag();
    g.paused=!g.paused;
    find('cover').hidden=!g.paused;
    if(g.paused){
      voice.stop();
      g.readingBudget=0;
      cancelAnimationFrame(frame);
      find('cover').firstElementChild.focus();
    }else if(g.pending){
      g.pending=false;
      next();
    }else{
      g.last=performance.now();
      tick();
    }
  }
  function finish(){
    const {i,points,total,correct,best,used,missed,newMasters,wins,savedHeart}=g;
    stats.plays++;
    persist();
    stop();
    root.innerHTML=`<div class="cr-home"><h3>${points} points</h3>
      <p>Personal best · ${stats.high} points</p>
      <p>${correct} / ${total} correct · ${Math.round(correct/total*100)}% accuracy · Best streak ${best} · ${used} hints used</p>
      <p>${[newMasters?newMasters+' newly mastered':'',savedHeart?'♥ Heart restored':'',...wins.map(name=>name+' cleared')].filter(Boolean).join(' · ')}</p>
      ${btn(i,'Play again')} ${btn('exit','Home')}
      <h4>Listen again</h4>${[...missed.values()].map(w=>btn('hear:'+w.id,'▶ '+w.word+' · '+w.hint)).join('')}</div>`;
    root.scrollIntoView({block:'start'});
  }
  root.addEventListener('click',e=>{
    const a=e.target.closest('[data-rush]')?.dataset.rush;
    if(!a)return;
    if(a==='exit')return home();
    if(!g){
      if(a==='narrator'){
        stats.quiet=!stats.quiet;
        persist();
        e.target.closest('[data-rush]').textContent=narrationLabel();
        return;
      }
      if(a.startsWith('hear:'))return speak(decks.flat().find(w=>w.id===a.slice(5)));
      if(decks[a])start(+a);
      return;
    }
    if(a==='pause')return pause();
    if(g.paused)return;
    if(g.offer&&a!=='effects'){
      if(a==='accept'||a==='skip')choose(a==='accept');
      return;
    }
    if(a==='effects'){
      stats.muted=!stats.muted;
      persist();
      enableSound();
      cue([659]);
      root.querySelector('[data-rush="effects"]').textContent=effectsLabel();
    }
    if(a==='audio'){
      g.readingBudget=0;
      if(g.busy)holdMeaning();
      if(stats.quiet)speak(g.word);
      else voice.pair(g.word,g.busy?g.word:g.shown);
    }
    if(a==='hold'&&g.busy)holdMeaning();
    if(a==='next'&&g.busy){clearTimeout(wait);next();return;}
    if(a==='yes'||a==='no')answer(a==='yes');
    if(a==='hint'&&!g.trial&&!g.hinted&&g.hints&&!g.busy){
      g.hints--;
      g.used++;
      if(g.recovering)g.rescue=0;
      g.hinted=true;
      cancelAnimationFrame(frame);
      const hint=document.createElement('div');
      hint.className='cr-clue';
      hint.textContent=g.clue;
      find('card').append(hint);
      find('message').textContent='Does the meaning match?';
      find('clock').textContent='Time paused · Half points';
      update();
    }
  });
  window.addEventListener('keydown',e=>{
    if(!g||e.repeat||e.altKey||e.metaKey||e.ctrlKey)return;
    if(e.key==='Escape')return pause();
    if(g.offer)return;
    if(g.busy&&!g.paused&&e.key==='ArrowRight'){
      e.preventDefault();
      clearTimeout(wait);
      next();
      return;
    }
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault();
      answer(e.key==='ArrowRight');
    }
  });
  window.addEventListener('visibilitychange',()=>{if(document.hidden&&g&&!g.paused)pause();});
  window.CelanRush={activate(on,entries,families){
    if(!on){if(active)stop();active=false;return;}
    if(active||!entries.size||!families)return;
    active=true;
    decks=window.wordPopDecks.slice(0,window.WordPop.unlocked()).map((d,i)=>prepare(d,i,entries,families));
    home();
  }};
})();
