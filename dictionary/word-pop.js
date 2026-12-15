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
  function shuffle(items){
    const a = items.slice();
    for(let i=a.length-1;i>0;i--){
      const j = Math.floor(Math.random()*(i+1));
      [a[i],a[j]] = [a[j],a[i]];
    }
    return a;
  }
  const rating = n => n===10 ? 3 : n>=8 ? 2 : n>=6 ? 1 : 0;
  const stars = r => save.stars[r] || 0;
  const frontier = () => Array.from({length:50},(_,i)=>i).find(i=>!stars(i)) ?? 50;
  function deal(r){
    const deck = decks[Math.floor(r/5)].words;
    const step = r%5;
    if(!step) return shuffle(deck.slice(0,10));
    const start = 3+7*step;
    const old = shuffle(deck.slice(0,start)).sort((a,b)=>(save.misses[b.id]||0)-(save.misses[a.id]||0));
    return shuffle(step===4 ? old.slice(0,10) : deck.slice(start,start+7).concat(old.slice(0,3)));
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
  let game, timer, active=false;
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
    <div class="wp-bar">${button(narratorLabel(),'narrator')}<span>Hear the English prompt automatically</span></div>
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
        return button(`<span>${j===4?'Review':'Round '+(j+1)}</span><span>${r>f?'Locked':stars(r)?'★'.repeat(stars(r))+'☆'.repeat(3-stars(r)):j?'7 new · 3 returning':'10 new words'}</span>`,'play:'+r,'wp-row',r>f);
      }).join('')}</div>`);
  }
  function speak(item){voice.pronounce(item);}
  function narratorLabel(){return 'Nicola '+(save.quiet?'off':'on');}
  function start(r){
    stop();
    const arcade=r==='arcade';
    const pool=arcade||r==='mixed'?shuffle(decks.slice(0,Math.min(10,1+Math.floor(frontier()/5))).flatMap(d=>d.words)).slice(0,10):deal(r);
    game={r,arcade,pool,queue:pool.slice(),missed:new Set(),score:0,combo:0,lives:3,count:0};
    document.body.classList.add('wp-playing');
    root.innerHTML=`<div class="wp-screen"><div class="wp-phone"><div class="wp-bar">${button('‹ Exit','exit')}<strong>${arcade?'Arcade':r==='mixed'?'Mixed Pop':decks[Math.floor(r/5)].name+' · '+(r%5+1)}</strong>${button('Pause','pause')}</div>
      <div class="wp-bar wp-score"></div><div class="wp-board"><div class="wp-prompt" aria-live="polite"></div><div class="wp-field"></div></div>
      <div class="wp-note" role="status"></div></div></div>`;
    question();
  }
  const get = cls=>root.querySelector('.wp-'+cls);
  function score(){
    const g=game;
    get('score').innerHTML=`<span>${g.arcade?'♥'.repeat(g.lives):g.count+' / 10'}</span><span>${g.combo} streak</span><b>${g.score} pts</b>`;
  }
  const limit = 12000;
  function tick(){
    const g=game;
    if(!g || g.paused || g.busy || g.arcade)return;
    const left=g.deadline-performance.now();
    if(left<=0){
      answer(null,null);
      return;
    }
    const clock=get('clock');
    clock.textContent=Math.ceil(left/1000)+'s';
    clock.classList.toggle('urgent',left<=3000);
    timer=setTimeout(tick,Math.min(left,100));
  }
  function question(){
    const g=game;
    if(!g.queue.length){
      if(!g.arcade)return finish();
      g.queue=shuffle(g.pool);
    }
    g.busy=false;
    g.target=g.queue.shift();
    score();
    if(!save.quiet)voice.prompt(g.target);
    else voice.stop();
    get('prompt').innerHTML='Pop the word for<strong>'+g.target.hint+'</strong>'+button('▶ English','replay','wp-replay');
    get('note').textContent=g.arcade?'Three lives · Pop before it escapes':'Missed words return';
    const options=shuffle([g.target,...shuffle(g.pool.filter(x=>x!==g.target)).slice(0,2)]);
    const field=get('field');
    field.replaceChildren();
    field.classList.remove('hold');
    field.style.setProperty('--speed',(g.arcade?Math.max(6,18-g.count*.5):12)+'s');
    options.forEach((item,i)=>{
      const b=document.createElement('button');
      b.className='wp-bubble';
      b.textContent=item.word;
      b.style.setProperty('--lane',i);
      b.onclick=()=>answer(item,b);
      if(g.arcade && item===g.target){
        b.style.animationIterationCount='1';
        b.style.animationFillMode='forwards';
        b.onanimationend=e=>{if(e.target===b && game===g)answer(null,b);};
        if(matchMedia('(prefers-reduced-motion: reduce)').matches){
          b.style.animationName='wp-clock';
          b.style.animationDuration='var(--speed)';
          b.style.animationDelay='0s';
        }
      }
      field.append(b);
    });
    if(!g.arcade){
      get('score').innerHTML+='<span class="wp-clock" role="timer" aria-label="Time remaining"></span>';
      g.deadline=performance.now()+limit;
      tick();
    }
    root.querySelector('[data-do=pause]').focus({preventScroll:true});
  }

  function answer(item,b){
    const g=game;
    if(!g||g.busy||g.paused)return;
    clearTimeout(timer);
    if(!g.arcade && performance.now()>=g.deadline)item=null;
    g.idle=item?0:(g.idle||0)+1;
    g.busy=true;
    const field=get('field');
    field.classList.add('hold');
    const right=[...field.children].find(el=>el.textContent===g.target.word);
    right.classList.add('correct');
    const ok=item===g.target;
    if(ok){
      g.combo++;
      g.count++;
      const points=100*(g.combo>=20?5:g.combo>=10?3:g.combo>=5?2:1);
      g.score+=points;
      right.classList.add('burst');
      get('note').textContent=g.target.word+' · '+g.target.hint+'   +'+points;
    }else{
      if(item)b.classList.add('wrong');
      g.combo=0;
      g.missed.add(g.target);
      if(g.arcade)g.lives--;
      else g.queue.push(g.target);
      get('note').textContent=(item?'':'Time’s up · ')+g.target.hint+'  →  '+g.target.word;
    }
    score();
    speak(g.target);
    timer=setTimeout(()=>{
      if(!g.arcade && g.idle>=2 && !g.paused)pause();
      if(g.paused){g.pending=true;return;}
      if(!g.lives)finish();else question();
    },ok?1100:2200);
  }
  function pause(){
    if(!game)return;
    game.paused=!game.paused;
    get('board').classList.toggle('paused',game.paused);
    root.querySelector('[data-do=pause]').textContent=game.paused?'Resume':'Pause';
    if(!game.arcade && !game.busy){
      if(game.paused){
        clearTimeout(timer);
        game.remaining=game.deadline-performance.now();
      }else{
        game.deadline=performance.now()+game.remaining;
        tick();
      }
    }
    if(game.paused)voice.stop();
    else if(!game.busy&&!save.quiet)voice.prompt(game.target);
    else if(game.pending){
      game.pending=false;
      game.idle=0;
      if(!game.lives)finish();else question();
    }
  }
  function finish(){
    const {r,arcade,score:points,missed,pool,count}=game;
    const first=10-missed.size;
    const n=rating(first);
    const normal=typeof r==='number';
    const earned=normal && n && r%5===4 && frontier()===r;
    if(arcade)save.high=Math.max(points,save.high||0);
    if(normal){
      save.stars[r]=Math.max(n,stars(r));
      for(const item of pool){
        const old=save.misses[item.id]||0;
        save.misses[item.id]=missed.has(item)?old+1:Math.max(0,old-1);
      }
    }
    persist();
    page(`<div class="wp-panel">
      ${earned?art(Math.floor(r/5))+'<p>'+decks[Math.floor(r/5)].name+' card earned</p>':''}
      <h3>${arcade?'Arcade':n?'Round complete':'Keep practicing'}</h3>
      ${arcade?'':`<div class="wp-stars">${'★'.repeat(n)+'☆'.repeat(3-n)}</div>`}
      <p>${points} points · ${arcade?count+' pops · Best '+save.high:first+'/10 on the first try'}</p>
      ${normal&&!n?'<p>Get 6 on the first try to earn a star.</p>':''}
      ${normal&&n?button(r===49?'Play Mixed Pop':r%5===4?'Play '+decks[(r+1)/5].name:'Next round',r===49?'mixed':'play:'+(r+1),'wp-primary'):''}
      ${button('Play again',normal?'play:'+r:r)} ${button('All categories','home')}
      ${missed.size?'<h4>Listen again</h4>'+[...missed].map(x=>button('▶ '+x.word+' · '+x.hint,'listen:'+x.id,'wp-row')).join(''):''}</div>`);
  }
  root.addEventListener('click',event=>{
    const el=event.target.closest('[data-do]');
    if(!el)return;
    const [action,arg]=el.dataset.do.split(':');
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
    if(action==='replay'&&game&&!game.paused&&!game.busy)voice.prompt(game.target);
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
