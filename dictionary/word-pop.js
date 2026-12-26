(() => {
  const decks = window.wordPopDecks;
  const root = document.getElementById('popView');
  const key = 'celan.wordPop.v1';
  const voice=window.createGameVoice();
  let save = {stars:{}, misses:{}, high:0}, volatile = false;
  try {
    const data = JSON.parse(localStorage.getItem(key));
    if (data?.stars && data.misses) save = data;
  } catch { volatile = true; }
  function persist(){
    try { localStorage.setItem(key,JSON.stringify(save)); }
    catch { volatile = true; }
  }
  const {shuffle}=window.gameMix;
  const mix=window.gameMix.create('pop');
  const priority=w=>Math.min(3,save.misses[w.id]||0);
  const rating = n => n===10 ? 3 : n>=8 ? 2 : n>=6 ? 1 : 0;
  const stars = r => save.stars[r] || 0;
  const frontier = () => Array.from({length:50},(_,i)=>i).find(i=>!stars(i)) ?? 50;
  function introduced(i){
    const deck=decks[i].words;
    const ids=save.introduced?.[i];
    if(ids)return deck.filter(w=>ids.includes(w.id));
    // Old saves introduced the first 10, then 7 words per passed round.
    const passed=Math.max(0,Math.min(4,frontier()-5*i));
    return deck.slice(0,passed?3+7*passed:0);
  }
  function deal(r){
    if(typeof r!=='number'){
      const available=decks.slice(0,1+Math.floor(frontier()/5)).flatMap(d=>d.words);
      return mix.mix(available,10,priority);
    }
    const i=Math.floor(r/5), deck=decks[i].words, old=introduced(i);
    if(stars(r)||r%5===4)return mix.mix(old,10,priority);
    const fresh=mix.draw(deck.filter(w=>!old.includes(w)),r%5?7:10);
    const returning=mix.draw(old,10-fresh.length,{review:2,wild:1,priority});
    return shuffle([...fresh,...returning]);
  }
  const motifs = [
    'M8 72L38 22L56 51L69 34L94 72Z M27 41L38 46L45 36',
    'M22 61C-1 56 10 30 28 35C39 4 78 19 74 40C100 40 96 64 77 64H22 M31 76l-4 8M51 76l-4 8M71 76l-4 8',
    'M42 33a12 12 0 1 1-24 0a12 12 0 1 1 24 0 M8 76Q30 25 52 76 M79 43a10 10 0 1 1-20 0a10 10 0 1 1 20 0 M52 76Q69 40 88 76',
    'M12 49H88Q50 111 12 49 M39 36Q26 26 39 15M58 36Q45 26 58 15',
    'M9 23Q30 15 50 30Q70 15 91 23V76Q70 68 50 83Q30 68 9 76Z M50 30V83',
    'M9 50H87L60 23M87 50L60 77M10 33H32M10 67H32',
    'M50 83C-35 21 38 4 50 37C62 4 135 21 50 83Z',
    'M38 17L25 84M74 17L61 84M14 38H88M10 63H84',
    'M13 18L39 34H61L87 18L81 61L50 84L19 61Z M29 49L38 55M71 49L62 55M45 66H55L50 71Z',
    'M50 7L62 38L93 50L62 62L50 93L38 62L7 50L38 38Z M50 35L61 50L50 65L39 50Z'
  ];
  const art = i => `<svg aria-hidden="true" viewBox="0 0 100 100"><circle cx="67" cy="31" r="25" fill="var(--sun)"/><path d="${motifs[i]}" fill="none" stroke="currentColor" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/></svg>`;
  const button = (label,action,cls='',locked=false)=>`<button type="button" class="${cls}" data-do="${action}" ${locked?'disabled':''}>${label}</button>`;
  let game, timer, active=false, audio;
  function enableEffects(){
    const AudioEngine=window.AudioContext||window.webkitAudioContext;
    if(save.silent||!AudioEngine)return;
    try{
      audio??=new AudioEngine();
      if(audio.state==='suspended')audio.resume().catch(()=>{});
    }catch{}
  }
  function chime(notes){
    if(save.silent||audio?.state!=='running')return;
    notes.forEach((hz,i)=>{
      const osc=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime+i*.085;
      osc.frequency.setValueAtTime(hz*.76,t);
      osc.frequency.exponentialRampToValueAtTime(hz,t+.035);
      gain.gain.setValueAtTime(.001,t);
      gain.gain.exponentialRampToValueAtTime(.055,t+.012);
      gain.gain.exponentialRampToValueAtTime(.001,t+.17);
      osc.connect(gain).connect(audio.destination);
      osc.start(t);
      osc.stop(t+.18);
    });
  }
  const effectLabel=()=>save.silent?'Effects off':'Effects on';
  const sunTime=2000, sunPoints=150;
  const events={reverse:'Reverse Pop',listen:'Listen Up',double:'Double Pop',wind:'Whirlwind'};
  function schedule(showdown){
    const modes=shuffle(['reverse','double','wind',...(save.quiet?[]:['listen'])]);
    const slots=showdown?[1,3,5,7,9]:[2,5+Math.floor(Math.random()*2),8+Math.floor(Math.random()*2)];
    // Leave room for the second word of a double.
    return Object.fromEntries(slots.map((slot,i)=>[slot,slot===9?'reverse':modes[i%modes.length]]));
  }
  function stop(){
    clearTimeout(timer);
    voice.stop();
    game=null;
    document.body.classList.remove('wp-playing');
  }
  function page(html){
    stop();
    root.innerHTML = (volatile?'<p>Progress is available for this visit only.</p>':'')+html;
    root.tabIndex=-1;
    root.focus({preventScroll:true});
    if(active && root.getBoundingClientRect().top<0) root.scrollIntoView();
  }
  function home(){
    const f=frontier();
    const total=Object.values(save.stars).reduce((a,b)=>a+b,0);
    page(`<div class="wp-bar"><div><h3>Your path</h3>${f} of 50 rounds · ★ ${total} / 150</div>
    ${button('Arcade · ♥♥♥','arcade')}${button(f===50?'Mixed Pop':f?'Continue':'Play Nature',f===50?'mixed':'play:'+f,'wp-primary')}</div>
    <div class="wp-bar wp-settings">${button(narratorLabel(),'narrator')}${button(effectLabel(),'effects')}
    <details><summary>Special pops</summary><p>Three in a row unlock Sunburst. Match the English clue to one of your last three words in ${sunTime/1000} seconds for ${sunPoints} bonus points. Your streak and lives are safe.</p>
    <p>Reverse Pop flips the languages. Double Pop asks for two words in order. Whirlwind adds a sideways swirl. Listen Up uses Nicola’s voice, with a free reveal.</p>
    <p>Freeze gives you four extra seconds once per round. Every fifth round is a Showdown.</p></details></div>
    <div class="wp-grid">${decks.map((d,i)=>{
      const done=f>=5*i+5,locked=f<5*i;
      return button(`${art(i)}<strong>${d.name}</strong><small>${locked?'Locked · Finish '+decks[i-1].name:done?'Card earned · View rounds':Math.max(0,f-5*i)+' of 5 rounds'}</small>`,'deck:'+i,'wp-card '+(done?'earned':''),locked);
    }).join('')}</div>`);
  }
  function deck(i){
    const f=frontier();
    page(`<div class="wp-panel">${button('← All categories','home')}${art(i)}
      <h3>${decks[i].name}</h3>
      <p>${f>=i*5+5?'Card earned! ':''}Get 6 of 10 right on your first try to earn a star and advance. Missed words come back.</p>
      ${Array.from({length:5},(_,j)=>{
        const r=i*5+j;
        return button(`<span>${j===4?'Showdown':'Round '+(j+1)}</span><span>${r>f?'Locked':stars(r)?'★'.repeat(stars(r))+'☆'.repeat(3-stars(r)):j===4?'10 returning':j?'7 new · 3 returning':'10 new words'}</span>`,'play:'+r,'wp-row',r>f);
      }).join('')}</div>`);
  }
  function speak(item){voice.pronounce(item);}
  function narratorLabel(){return 'Nicola '+(save.quiet?'off':'on');}
  function start(r){
    stop();
    enableEffects();
    const arcade=r==='arcade',showdown=typeof r==='number'&&r%5===4;
    const pool=mix.begin(r,deal(r));
    game={r,arcade,pool,queue:pool.slice(),missed:new Set(),score:0,combo:0,lives:3,count:0,showdown,events:schedule(showdown),turn:0,bonus:0,recent:[],freeze:true};
    document.body.classList.add('wp-playing');
    root.innerHTML=`<div class="wp-screen"><div class="wp-phone"><div class="wp-bar">${button('‹ Exit','exit')}<strong>${arcade?'Arcade':r==='mixed'?'Mixed Pop':showdown?'Showdown':decks[Math.floor(r/5)].name+' · '+(r%5+1)}</strong>${button('Pause','pause')}</div>
      <div class="wp-bar wp-score"></div><div class="wp-board${showdown?' showdown':''}"><div class="wp-prompt" aria-live="polite"></div><div class="wp-field"></div></div>
      <div class="wp-footer"><div class="wp-note" role="status"></div>${button('❄ Freeze','freeze','wp-freeze')}</div></div></div>`;
    get('freeze').textContent='❄ Freeze';
    get('freeze').disabled=false;
    question();
  }
  const get = cls=>root.querySelector('.wp-'+cls);
  function score(){
    const g=game;
    get('score').innerHTML=`<span>${g.arcade?'♥'.repeat(g.lives):g.count+' / 10'}</span><span>${g.combo} streak</span><b>${g.score} pts</b>`;
  }
  function tick(){
    const g=game;
    if(!g||g.paused||g.busy)return;
    const now=performance.now();
    if(g.frozen&&now>=g.thaw){
      g.frozen=false;
      get('field').classList.remove('frozen');
      get('freeze').textContent='Used';
    }
    if(g.frozen)get('freeze').textContent='❄ '+Math.ceil((g.thaw-now)/1000)+'s';
    const left=g.deadline-now;
    if(left<=0){
      if(g.sun)return settleSun(null);
      return answer(null);
    }
    const clock=get('clock');
    if(g.sun){
      clock.textContent=(Math.ceil(left/100)/10).toFixed(1)+'s';
      get('board').style.setProperty('--sun-left',left/sunTime);
    }else clock.textContent=Math.ceil((g.frozen?g.deadline-g.thaw:left)/1000)+'s';
    clock.classList.toggle('urgent',!g.sun&&!g.frozen&&left<=3000);
    timer=setTimeout(tick,Math.min(left,100));
  }
  function beginClock(ms){
    get('score').innerHTML+='<span class="wp-clock" role="timer" aria-label="Time remaining"></span>';
    game.deadline=performance.now()+ms;
    tick();
  }
  function freeze(){
    const g=game;
    if(!g||!g.freeze||g.sun||g.paused||g.busy||performance.now()>=g.deadline)return;
    g.freeze=false;
    g.frozen=true;
    g.thaw=performance.now()+4000;
    g.deadline+=4000;
    get('freeze').disabled=true;
    get('field').classList.add('frozen');
    chime([880,1175]);
    clearTimeout(timer);
    tick();
  }
  function readPrompt(manual=false){
    const g=game;
    if(g.mode==='reverse')speak(g.target);
    else if(manual||!save.quiet)voice.prompt(g.target);
    else voice.stop();
  }
  function prompt(){
    const {mode,target,revealed,second}=game;
    const reverse=mode==='reverse',hidden=mode==='listen'&&!revealed;
    const title=events[mode]||'Pop the word for';
    const label=hidden?'Which word did you hear?':reverse?target.word:target.hint;
    get('prompt').innerHTML='<span class="wp-title">'+title+'</span><strong>'+label+'</strong>'+
      button(reverse?'▶ Celan':'▶ English','replay','wp-replay')+
      (hidden?button('Show word','reveal','wp-replay'):'');
    get('note').textContent=mode==='double'?(second?'Now pop the second word':'Pop this one first, then '+game.queue[0].hint):
      reverse?'Pop the English meaning':hidden?'Replay or reveal for free':mode==='wind'?'Follow the moving bubbles':
      game.arcade?'Beat the clock · Three lives':'Missed words return';
  }
  function question(){
    const g=game;
    if(!g.queue.length){
      if(!g.arcade)return finish();
      g.pool=mix.begin(g.r,deal(g.r));
      g.queue=g.pool.slice();
      g.events=schedule(false);
      g.turn=0;
      g.freeze=true;
      get('freeze').textContent='❄ Freeze';
    }
    g.busy=g.revealed=g.second=false;
    g.mode=g.events[g.turn++]||'';
    g.target=g.queue.shift();
    get('freeze').disabled=!g.freeze;
    get('board').classList.toggle('special',!!g.mode);
    score();
    prompt();
    readPrompt();
    const options=[g.target];
    if(g.mode==='double')options.push(g.queue[0]);
    options.push(...shuffle(g.pool.filter(x=>!options.includes(x))).slice(0,3-options.length));
    const field=get('field');
    field.replaceChildren();
    field.classList.remove('hold','frozen','sunburst');
    get('board').classList.remove('solar');
    field.classList.toggle('wind',g.mode==='wind');
    const speed=g.arcade?Math.max(6,18-g.count*.5):12;
    field.style.setProperty('--speed',speed+'s');
    shuffle(options).forEach((item,i)=>{
      const b=document.createElement('button');
      b.className='wp-bubble';
      b.textContent=g.mode==='reverse'?item.hint:item.word;
      if(b.textContent.length>13)b.classList.add('long');
      b.style.setProperty('--lane',i);
      b.onclick=()=>{if(game===g&&!b.disabled&&field.children[i]===b)answer(item,b);};
      if(item===g.target)g.right=b;
      if(g.mode==='double'&&item===g.queue[0])g.nextBubble=b;
      field.append(b);
    });
    beginClock(speed*1000);
    root.querySelector('[data-do=pause]').focus({preventScroll:true});
  }
  function continuePlay(){
    if(!game.lives)return finish();
    // Finish both words before awarding a streak bonus.
    if(game.mode==='double'&&!game.second&&game.completed){
      const g=game;
      g.second=true;
      g.busy=false;
      g.target=g.queue.shift();
      g.turn++;
      g.right.disabled=true;
      g.right.classList.add('spent');
      g.right=g.nextBubble;
      root.querySelector('[data-do=pause]').focus({preventScroll:true});
      get('field').classList.remove('hold');
      get('freeze').disabled=!g.freeze;
      prompt();
      readPrompt();
      beginClock(g.arcade?8000:12000);
      return;
    }
    if(game.sunDue)return sunburst();
    question();
  }
  function answer(item,b){
    const g=game;
    if(!g||g.busy||g.paused||g.sun)return;
    clearTimeout(timer);
    if(performance.now()>=g.deadline)item=null;
    g.idle=item?0:(g.idle||0)+1;
    g.busy=true;
    if(g.frozen)get('freeze').textContent='Used';
    g.frozen=false;
    get('freeze').disabled=true;
    get('field').classList.add('hold');
    g.right.classList.add('correct');
    const ok=item===g.target;
    mix.record(g.target,ok);
    g.completed=ok;
    if(ok){
      g.combo++;
      g.count++;
      const points=100*(g.combo>=20?5:g.combo>=10?3:g.combo>=5?2:1);
      g.score+=points;
      g.right.classList.add('burst');
      const scale=[392,494,587,659,784,988];
      chime([scale[(g.combo-1)%scale.length]]);
      // Arcade can repeat a word across waves. Keep the choices distinct.
      g.recent=[g.target,...g.recent.filter(w=>w.id!==g.target.id)].slice(0,3);
      if(g.combo%3===0 && g.recent.length===3)g.sunDue=g.recent;
      get('note').textContent=g.target.word+' · '+g.target.hint+'   +'+points+(g.sunDue?'  ☀ Sunburst earned':'');
    }else{
      if(item)b.classList.add('wrong');
      g.combo=0;
      g.missed.add(g.target);
      if(g.arcade)g.lives--;
      else g.queue.push(g.target);
      chime([247,196]);
      get('note').textContent=(item?'':'Time’s up · ')+g.target.hint+'  →  '+g.target.word;
    }
    score();
    speak(g.target);
    timer=setTimeout(()=>{
      if(game!==g)return;
      if(!g.arcade&&g.idle>=2&&!g.paused)pause();
      if(g.paused){g.pending=true;return;}
      continuePlay();
    },ok?1300:2400);
  }
  function sunburst(){
    const g=game,field=get('field');
    const choices=g.sunDue;
    // Avoid asking for the word that was just spoken on the previous pop.
    const round={target:shuffle(choices.filter(w=>w!==g.target))[0]};
    g.sun=round;
    g.busy=false;
    g.sunDue=null;
    get('board').classList.remove('special');
    get('board').classList.add('solar');
    get('prompt').innerHTML='<span class="wp-title">☀ Sunburst · +'+sunPoints+'</span><strong>'+round.target.hint+'</strong>Tap the matching word';
    get('note').textContent='One tap · Your streak is safe';
    field.replaceChildren();
    field.classList.remove('hold','wind','frozen');
    field.classList.add('sunburst');
    shuffle(choices).forEach(item=>{
      const sun=document.createElement('button');
      sun.type='button';
      sun.className='wp-sun';
      sun.textContent=item.word;
      if(item===round.target)round.right=sun;
      sun.onclick=()=>{
        if(game!==g||g.sun!==round||g.paused)return;
        settleSun(performance.now()<g.deadline ? item : null);
      };
      field.append(sun);
    });
    chime([659,988]);
    if(!save.quiet)voice.prompt(round.target);
    field.children[0].focus({preventScroll:true});
    beginClock(sunTime);
  }
  function settleSun(item){
    clearTimeout(timer);
    const g=game,{target,right}=g.sun;
    const won=item===target;
    g.sun=null;
    g.busy=true;
    get('board').style.setProperty('--sun-left',0);
    for(const b of get('field').children)b.disabled=true;
    right.classList.add('match');
    if(won){
      g.score+=sunPoints;
      g.bonus+=sunPoints;
      chime([784,988,1319]);
    }
    get('note').textContent=(won?'+'+sunPoints:item?'No bonus':'Time’s up')+' · '+target.word+' = '+target.hint;
    score();
    timer=setTimeout(()=>{
      if(game!==g)return;
      if(g.paused){g.pending=true;return;}
      continuePlay();
    },won?450:850);
  }
  function pause(){
    if(!game)return;
    const g=game;
    g.paused=!g.paused;
    get('board').classList.toggle('paused',g.paused);
    get('board').inert=g.paused;
    root.querySelector('[data-do=pause]').textContent=g.paused?'Resume':'Pause';
    get('freeze').disabled=g.paused||!g.freeze||g.busy||g.sun;
    if(g.paused){
      voice.stop();
      g.pausedAt=performance.now();
      if(!g.busy)clearTimeout(timer);
    }else if(g.pending){
      g.pending=false;
      g.idle=0;
      continuePlay();
    }else if(!g.busy){
      const elapsed=performance.now()-g.pausedAt;
      g.deadline+=elapsed;
      if(g.frozen)g.thaw+=elapsed;
      if(!g.sun)readPrompt();
      tick();
    }
  }
  function finish(){
    const {r,arcade,score:points,missed,count,bonus,showdown,pool}=game;
    const first=10-missed.size;
    const n=rating(first);
    const normal=typeof r==='number';
    const earned=normal && n && r%5===4 && frontier()===r;
    if(arcade)save.high=Math.max(points,save.high||0);
    if(normal){
      if(n&&!stars(r)&&r%5!==4){
        const i=Math.floor(r/5);
        save.introduced??={};
        save.introduced[i]=[...new Set([...introduced(i),...pool].map(w=>w.id))];
      }
      save.stars[r]=Math.max(n,stars(r));
      for(const item of pool){
        const old=save.misses[item.id]||0;
        save.misses[item.id]=missed.has(item)?old+1:Math.max(0,old-1);
      }
    }
    persist();
    page(`<div class="wp-panel">
      ${earned?art(Math.floor(r/5))+'<p>'+decks[Math.floor(r/5)].name+' card earned</p>':''}
      <h3>${arcade?'Arcade':n?(showdown?'Showdown complete':'Round complete'):'Keep practicing'}</h3>
      ${arcade?'':`<div class="wp-stars">${'★'.repeat(n)+'☆'.repeat(3-n)}</div>`}
      <p>${points} points · ${arcade?count+' pops · Best '+save.high:first+'/10 on the first try'}</p>
      ${bonus?'<p>☀ '+bonus+' of your points came from Sunburst</p>':''}
      ${normal&&!n?'<p>Get 6 on the first try to earn a star.</p>':''}
      ${normal&&n?button(r===49?'Play Mixed Pop':r%5===4?'Play '+decks[(r+1)/5].name:'Next round',r===49?'mixed':'play:'+(r+1),'wp-primary'):''}
      ${button('Play again',normal?'play:'+r:r)} ${button('All categories','home')}
      ${missed.size?'<h4>Listen again</h4>'+[...missed].map(x=>button('▶ '+x.word+' · '+x.hint,'listen:'+x.id,'wp-row')).join(''):''}</div>`);
  }
  root.addEventListener('click',event=>{
    const el=event.target.closest('[data-do]');
    if(!el)return;
    const [action,arg]=el.dataset.do.split(':');
    if(action==='effects'){
      save.silent=!save.silent;
      persist();
      el.textContent=effectLabel();
      enableEffects();
      chime([523,784]);
    }
    if(action==='freeze')freeze();
    if(action==='reveal'&&game&&!game.busy&&!game.paused&&!game.sun){game.revealed=true;prompt();}
    if(action==='narrator'){
      save.quiet=!save.quiet;
      persist();
      el.textContent=narratorLabel();
    }
    if(action==='home')home();
    if(action==='deck')deck(+arg);
    if(action==='play' && +arg<=frontier())start(+arg);
    if(action==='arcade'||action==='mixed')start(action);
    if(action==='exit')typeof game.r==='number'?deck(Math.floor(game.r/5)):home();
    if(action==='replay'&&game&&!game.paused&&!game.busy&&!game.sun)readPrompt(true);
    if(action==='pause')pause();
    if(action==='listen')speak(decks.flatMap(d=>d.words).find(w=>w.id===arg));
  });
  window.addEventListener('visibilitychange',()=>{
    if(document.hidden && game && !game.paused)pause();
  });
  window.WordPop={unlocked:()=>Math.min(10,1+Math.floor(frontier()/5)),activate(on){
    if(on===active)return;
    active=on;
    if(on)home();else stop();
  }};
})();
