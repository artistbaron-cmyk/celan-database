(() => {
  // Each letter names the role of one tile in the recorded example.
  const roles = {
    v:'the action or state', s:'who or what the sentence is about', o:'what the action affects',
    p:'the linking word', l:'the place', q:'the question marker', c:'the command marker',
    n:'the negative marker', t:'the question ending', d:'the direction', m:'the word ending in -ian that means “my” plus the noun',
    a:'the word for “already”', u:'the number', r:'the person after the linking word',
    b:'the word for “together”', j:'the word for “or”', f:'the word meaning “over there”',
    h:'the event that tells you when', x:'the second action', w:'the word for “again”'
  };
  const labels = {
    v:'Action or state', s:'Who or what', o:'Object', p:'Link', l:'Place', q:'ra', c:'va',
    n:'ver', t:'Question ending', d:'Direction', m:'Noun with -ian', a:'Already', u:'Number',
    r:'Person', b:'Together', j:'Or', f:'Over there', h:'Event', x:'Second action', w:'Again'
  };
  const lessons = [
    ['Action first','RG-VSO','Start with the action. Add who does it and what they act on. Finish with a detail such as where or to whom.',
      'Action → who → what → extra detail','FAP1-0058:vsopr FAP1-0053:vsopl S3-0005:vsopl V4-0067:vsopl V4-0053:vsopl'],
    ['Who does it?','GR-V1-0006','Look just after the action for the person. I (pronounced “ee”) means “I”, Ya means “you” and Ilin means “we”. Look for Ya even when the English instruction leaves out “you”.',
      'Action or state → person → details','CNE1-0047:vsob CWM1-0008:vsopl SRD1-0015:vsopl NE1-0046:vspl HTS1-0070:vsopl'],
    ['Going places','RG-PREPOSITIONS','Use an to connect an action or state to a place. It can mean “to”, “at” or “in” depending on the sentence.',
      'Action or state → who or what → an → place','V1-0001:vspl BSPI1-0053:vspl TVO1-0018:vspl NE1-0079:vspl DSL1-0040:vspl'],
    ['Ask a question','RG-QUESTIONS-COMMANDS','Open with ra to ask a question. Next comes the action or state, then who or what the question is about. In a choice, reth means “or”.',
      'ra → action or state → who or what → details','SP2-0005:qvspl UHEI1-0013:qvso V4-0013:qvspr V3-0062:qvspo V4-0083:qvsojo'],
    ['Give directions','RG-QUESTIONS-COMMANDS','Start a direct command with va. The action comes next. Ya names the listener. In the final instruction, say where to wait before saying when.',
      'va → action → Ya → details','SRD1-0001:cvsd SRD1-0003:cvsd SRD1-0008:cvspl SRD1-0012:cvsof SRD1-0013:cvsplph'],
    ['Say it in the negative','GR-V1-0015','Put ver directly before the action or state you want to negate. For a negative command start with va ver. For a negative question start with ra ver.',
      'Optional va or ra → ver → action → who or what','V4-0045:nvspo V4-0077:nvsuo ER2-0014:nvspl HLPS1-0022:cnvso V1-0026:qnvs'],
    ['Past and future','GR-V1-0014','Look at the start of the verb. tha- points back to the past and nor- looks ahead. Each prefix travels with its verb.',
      'Time + action in one tile → who → details','V1-0041:vspl SP2-0002:vspl CNE1-0037:vsoa V4-0062:vspl V3-0118:vspr'],
    ['What belongs to me','GR-DR1-0001','Look for -ian at the end of a noun. It means “my” in these sentences. Keep it attached whether you are talking about your heart or your shoe.',
      'Action or state → details → an → noun with -ian','ER2-0066:vsopm BIAOBF1-0010:vsopm DSL1-0081:vspm CWM2-0007:vspm SP2C-0011:vspm'],
    ['Question endings','GR-SIP1-0001','Start with ra. These questions use an optional last word to specify what (mu), when (nu), why (zhe), how (sha) or where (lo).',
      'ra → action → subject and details → question ending','SIP1-0001:qvst SIP1-0010:qvst SIP1-0003:qvst SIP1-0007:qvsot SIP1-0006:qvsot'],
    ['Mix it up','RG-VSO','Read the meaning first. In the first sentence, “fail” and “open” are separate actions. Place the person between them. Watch for va when someone gives an instruction.',
      'Opening marker if needed → action → remaining details','CNE1-0023:vsxo UHEI1-0014:cvso UHEI1-0009:cvsow SRD1-0017:cvsl PSAC1-0002:vsopl']
  ];
  // Each line groups the recorded words into meaning units. Match the full
  // wording so an edited example cannot inherit a stale explanation.
  const readings = new Map([
    ['tal|ser|fennildren|an I','gives|the friend|tea|to me','Tal comes first. Ser tells you who gives the tea, and an I tells you who receives it.'],
    ['dor|I|zornelar|an fennildren','put|I|honey|in the tea','The honey comes right after I. An introduces where the honey goes.'],
    ['talaen|I|drenvor|thal pralor','take|I|the bowl|from the table','Thal points back to the place the bowl came from.'],
    ['aenaen|I|eshlin|an velmarin','hear|I|a bird|in the ancient tree','Eshlin names what I hear. An velmarin tells you where the bird is.'],
    ['shalaen|I|vethral|an verdor','see|I|the pack hunter|in the forest','After shalaen, I names the viewer and vethral names what they see.'],

    ['pralaen|Ilin|krezor|servok','make|we|the hearth|together','Ilin tells you who makes the hearth. Servok adds that they do it together.'],
    ['dor|I|eshtrakor|an vorkor','put|I|the sandals|by the door','I comes just after dor. Say it like “ee”.'],
    ['dor|Ya|karvek|kaan vorkor','put|you|the toolkit|outside the door','English leaves “you” understood. Celan names the listener with Ya after dor.'],
    ['rinaen|Ilin|ser welkrez','are|we|together by the communal fire','Ilin means “we”. Here ser connects the group to the communal fire.'],
    ['vaarshanaen|Ilin|felka|thal krezor','rescue|we|the child|from the fire','Ilin names the rescuers. Felka names the person they rescue.'],

    ['var|I|an dren','go|I|to the water','With var, an introduces the destination.'],
    ['dar|I|an varbelor','wait|I|at the station','With dar, an tells you where the waiting happens.'],
    ['var|belzhirvek|an zhirshara','travels|the train|on the railway','The train follows var because it does the travelling. An introduces the route.'],
    ['var|sharavok|an vethdren','goes|the caravan|to the hidden water source','Sharavok names the group on the move. An vethdren tells you where it is headed.'],
    ['rivaen|ser|an xarphelor','shivers|the friend|in the shelter','Here ser is the friend who shivers. An places the friend inside the shelter.'],

    ['ra|rinaen|emil|an tera','question|is|the meal|at home','Ra turns the statement into a question. Rinaen still comes before emil.'],
    ['ra|mbaen|I|Ya','question|help|I|you','Ra makes this an offer. I is the person offering help, and Ya is the person receiving it.'],
    ['ra|aen|Yako|an I','question|speak|you two|to me','Yako addresses two people. An I tells you who they are speaking to.'],
    ['ra|rethaen|Ya|nor Varash','question|worry|you|about the future','Ra opens the question. Nor Varash names what the listener is worried about.'],
    ['ra|drenaen|Ya|dren|reth|phelvin','question|drink|you|water|or|the comfort-drink','Reth sits between the two choices. Drenaen is the action and dren is the water.'],

    ['va|jekaen|Ya|naku','command|turn|you|left','Va introduces the instruction. Naku means left from the listener’s point of view.'],
    ['va|jekaen|Ya|sora','command|turn|you|right','The direction comes last. Swap sora for naku to say “turn left”.'],
    ['va|var|Ya|an deni','command|come|you|here','An deni points to the speaker’s location. That is why var reads as “come” here.'],
    ['va|sharaen|Ya|sharavok|denla','command|follow|you|the caravan|over there','Denla comes after sharavok to point out which caravan to follow.'],
    ['va|dar|Ya|an anor|nor eshjor','command|wait|you|inside|during the gale','Give the place first with an anor. Then give the time with nor eshjor.'],

    ['ver|var|I|ka trakor','do not|go|I|without shoes','Ver negates the action. Ka means “without” and applies to the shoes.'],
    ['ver|aen|I|unar|kelka','do not|speak|I|one|word','Ver goes before aen. Unar goes before the thing being counted.'],
    ['ver|var|I|an dren','do not|go|I|to the water','Place ver directly before var to change “go” to “do not go”.'],
    ['va|ver|havrathaen|Ya|ser','command|do not|mock|you|the friend','Va gives the instruction. Ver comes next to tell the listener what to avoid.'],
    ['ra|ver|var|ser','question|does not|go|the friend','Ra opens the question. Ver stays next to the action it negates.'],

    ['tha-var|La|thal Shalor','went|they|from the sanctuary of light','Tha- puts var in the past. The separate word thal tells you where they left from.'],
    ['nor-var|I|an Eshvan','will go|I|to the shop','Nor- attaches to var to move the trip into the future.'],
    ['tha-velaen|I|morlak|athnor','ate|I|the bread|already','Tha- marks the past. Athnor adds that the eating had already happened.'],
    ['nor-vethoraen|Ilin|an nethlor','will sleep|we|on the beds','Nor- puts the sleeping in the future. Ilin tells you who will sleep.'],
    ['nor-vaneshaen|Varadan|ser Ya','will trade|the merchant|with you','Nor- marks future trade. Here ser means “with” and introduces the trading partner.'],

    ['kes|I|rav|an thar-ian','feel|I|the pull|in my heart','Thar means “heart”. Adding -ian makes it “my heart”.'],
    ['vekaen|I|kavvek|an korkalvar-ian','carry|I|the jar|on my shoulder','The ending -ian belongs to korkalvar. It tells you whose shoulder carries the jar.'],
    ['rinaen|riv|an korin-ian','there is|a tremor|in my hand','Riv names the tremor. The ending -ian on korin tells you whose hand is shaking.'],
    ['rinaen|sadar|an trakor-ian','there is|sand|in my shoe','Trakor means “shoe”. The ending -ian makes it “my shoe”.'],
    ['rinaen|vial|an thar-ian','there is|joy|in my heart','Rinaen introduces the feeling. An locates it in the heart, and -ian means “my”.'],

    ['ra|kes|Ya|mu','question|notice|you|what','Ra opens the question. Mu at the end asks what you notice.'],
    ['ra|rinaen|karvek|lo','question|is|the toolkit|where','Lo asks for the missing place. English puts “where” first and Celan puts lo last here.'],
    ['ra|var|Ya|nu','question|go|you|when','Nu at the end asks for the time of the trip.'],
    ['ra|pralaen|Ya|belkor|sha','question|make|you|the tunic|how','Sha follows belkor to ask how the tunic is made.'],
    ['ra|mbaen|Ya|ser|zhe','question|help|you|the friend|why','Zhe comes after the friend and asks for the reason you help.'],

    ['sivrethaen|I|kaxaraen|vorkor','fail|I|to open|the door','I sits between the two actions. Kaxaraen tells you what I tried to do.'],
    ['va|mbaen|Ya|I','command|help|you|me','Ya names the helper. I comes after Ya and means “me” here.'],
    ['va|kelnemaen|Ya|La|wek','command|explain|you|it|again','La stands for the thing being explained. Wek asks the listener to repeat the explanation.'],
    ['va|anshanaen|Ya|xaror','command|come inside|you|the room','Anshanaen already carries the idea of entering. Xaror names the room.'],
    ['aenaen|I|aennor|vethvar teremil','hear|I|music|behind the house','Aennor names what I hear. Vethvar places the music behind the house.']
  ].map(([line, meanings, note]) => {
    const parts = line.split('|');
    const glosses = meanings.split('|');
    return [parts.join(' '), {parts, glosses, note}];
  }));

  function review(card, level) {
    const reading = readings.get(card.words.join(' '));
    const pairs = reading ? reading.parts.map((part,i)=>
      `<div><dt>${esc(part)}</dt><dd>${esc(reading.glosses[i])}</dd></div>`).join('') : '';
    return `<section class="fl-review" tabindex="-1" aria-label="Correct. Grammar Guide">
      <h3><span aria-hidden="true">✓</span> Grammar Guide</h3>
      ${pairs ? `<dl>${pairs}</dl>` : ''}
      ${coach(esc(reading?.note || level.tip),'pleased')}
    </section>`;
  }
  const root = document.getElementById('flowView');
  const key = 'celan-flow-v1';
  const narrationKey = key+'-english';
  let autoEnglish = true;
  try { autoEnglish = localStorage.getItem(narrationKey)!=='off'; } catch {}
  let scores = {}, mode = 'Build', levels, game, audio, active;
  try { scores = JSON.parse(localStorage.getItem(key)) || {}; } catch {}
  const esc = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
  const btn = (action,label,attrs='') => `<button type="button" data-flow="${action}" ${attrs}>${label}</button>`;
  const primary = 'class="fl-primary"';
  const stars = n => '★'.repeat(n)+'☆'.repeat(3-n);
  const coach = (message, mood='welcome') => `
    <div class="fl-coach fl-${mood}">
      <img src="./flow-nicola.svg?v=2#${mood}" width="64" height="80" alt="Nicola">
      <div>${message}</div>
    </div>`;
  function init(rows,rules,body,catalog,base) {
    const flowTakes = new Set(['PE-FAP1-0058','PE-PSAC1-0002']);
    const examples = new Map(rows.map(row=>[row.entry_id,row]));
    levels = lessons.map(([title,id,tip,pattern,list])=>{
      const rule = rules.find(r=>r.id===id);
      const cards = list.split(' ').map(spec=>{
        const [code,order] = spec.split(':');
        const entry = 'PE-'+code;
        const row = examples.get(entry);
        const path = flowTakes.has(entry) ? 'flow/celan/'+entry+'.mp3'
          : catalog.phrases?.[catalog.exampleAliases?.[entry] || entry]?.path;
        if (!row || !path) return null;
        const narration = base+'/flow/english/instructional/'+entry+'.mp3';
        return {order,narration,pattern:[...order].map(role=>labels[role]).join(' → '),src:base+'/'+path,text:row.celan_text,english:row.translation.replace(/^[“"]|[”"]$/g,''),
          words:row.celan_text.replace(/[.!?]$/,'').split(/\s+/)};
      });
      return {title,tip,pattern,cards,guide:rule && body(rule)};
    });
  }
  function stop() { audio?.pause(); audio = null; }
  function play(rate=1,src=game.card.src) {
    stop();
    const player = audio = new Audio(src);
    player.playbackRate = rate;
    player.play().catch(()=>{
      if (audio===player) root.querySelector('.fl-status').textContent = 'Audio unavailable. You can still use the written clues.';
    });
  }
  function home() {
    return `<div class="fl-banner"><small>CELAN FLOW</small><h2>One sentence at a time</h2>
      ${coach('Five sentences per round. Take your time. Finish in either mode to unlock the next lesson.')}</div>
      <div class="fl-modes">${['Build','Echo'].map(m=>btn(m,`<strong>${m}</strong>${m==='Build'?'Start with English':'Listen and rebuild'}`,`aria-pressed="${mode===m}"`)).join('')}</div>
      <details><summary>How to earn stars</summary>Finish for one star. Get three sentences right on the first try without hints for two stars, or all five for three. Listening again is always free.</details>
      <div class="fl-levels">${levels.map(({title,cards},i)=>{
        const unlocked = !i || scores['Build'+(i-1)] || scores['Echo'+(i-1)];
        const ready = cards.every(Boolean);
        return btn('level'+i,`<b>${i+1}</b> ${title}<span>${!ready?'Unavailable':unlocked?stars(scores[mode+i]||0):'Locked'}</span>`,ready&&unlocked?'':'disabled');
      }).join('')}</div>`;
  }
  function startCard() {
    const card = game.level.cards[game.index];
    const pool = card.words.map((_,i)=>i);
    for(let i=pool.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));
      [pool[i],pool[j]]=[pool[j],pool[i]];
    }
    if(pool.every((n,i)=>n===i)) pool.push(pool.shift());
    Object.assign(game,{card,pool,answer:[],hint:0,tries:0,done:false,message:''});
    if(mode==='Echo') play();
    else if(autoEnglish && card.narration) play(1,card.narration);
  }
  function mismatch() {
    const {answer,card}=game;
    const i=answer.findIndex((n,i)=>card.words[n]!==card.words[i]);
    return i<0?answer.length:i;
  }
  function clue(place) {
    const i=mismatch();
    if(i===game.card.words.length) return 'All the tiles are ready. Check your sentence.';
    const role=roles[game.card.order[i]];
    if(place) {
      const answer=game.answer;
      const from=answer.indexOf(i);
      if(from>=0) answer.splice(from,1);
      answer.splice(i,0,i);
      return `I placed “${game.card.words[i]}” in spot ${i+1}. It gives you ${role}.`;
    }
    return `For spot ${i+1}, look for ${role}.`;
  }
  function screen(react) {
    if(!game) return home();
    const {level,index,card,answer,pool,done,hint,message}=game;
    const top=`<div class="fl-top">${btn('home','‹ Lessons')} <strong>${mode} · ${level.title}</strong></div>`;
    if(game.result) return top+`<div class="fl-banner"><h2>${stars(game.result)} Round complete</h2>
      ${coach(game.clean===5 ? 'Five sentences. And you didn’t ask me for a thing.' :
        `${game.clean} of 5 on the first try without hints.`, game.clean===5?'proud':'pleased')}
      ${game.id+1<levels.length?btn('level'+(game.id+1),'Next lesson →',primary):'You finished the course!'}
      ${btn('level'+game.id,'Replay')}</div>`;
    if(!card) return top+`<div class="fl-banner"><h2>${level.title}</h2>${coach(level.tip)}
      <p><strong>${level.pattern}</strong></p>
      <p>${mode==='Echo'?'Listen and tap the words in the order you hear them. Replay as often as you like.':'Read the English and tap the words in Celan order.'} Tap a placed word to take it back.</p>
      ${mode==='Build' && level.cards.every(c=>c.narration) ? `<p>${btn('autoEnglish','Nicola · English autoplay '+(autoEnglish?'on':'off'),`aria-pressed="${autoEnglish}"`)}</p>` : ''}
      ${btn('start','Start round →',primary)}</div>`;
    const tile=n=>btn('tile'+n,esc(card.words[n]),done?'disabled':'');
    return top+`<div class="fl-banner"><small>SENTENCE ${index+1} OF 5</small>
      <h2>${esc(card.english)}</h2>
      <div class="fl-listen">
        ${card.narration?btn('english','▶ English','aria-label="Hear Nicola read the English sentence"'):''}
        ${mode==='Echo'||done?btn('play','▶ Celan')+btn('slow','▶ Slow','aria-label="Hear Celan slowly"'):''}
      </div>
      <div class="fl-tiles fl-answer${!done && !answer.length ? ' fl-empty' : ''}">${done?esc(card.text):answer.map(tile).join('')||'Tap a word to begin'}</div></div>
      ${done ? review(card,level) : `<div class="fl-tiles">${pool.filter(n=>!answer.includes(n)).map(tile).join('')}</div>`}
      <div role="status">${done ? '' : message ? coach(esc(message),react?'thinking':'thinking-still') : ''}</div>
      <div class="fl-actions">${done?btn('next',index===4?'See results →':'Next sentence →',primary):
        btn('hint',['Hint','Next clue','Place a word','Hints used'][hint],hint===3?'disabled':'')+
        btn('check','Check',answer.length===pool.length?primary:'disabled')}</div>
      ${done ? '' : `<p class="fl-tip">${esc(level.tip)}</p>`}`;
  }
  function render(action='') {
    // Rebuilding the tile bank must not restart a reaction on each tap.
    const react = action==='hint' || action==='check';
    root.innerHTML=screen(react)+'<div class="fl-status" role="status"></div>';
  }
  function act(action) {
    if(action==='english' && game?.card?.narration) return play(1,game.card.narration);
    if(action==='autoEnglish') {
      autoEnglish=!autoEnglish;
      try {localStorage.setItem(narrationKey,autoEnglish?'on':'off');} catch {}
    }
    if(action==='play'||action==='slow') return play(action==='slow' ? 0.75 : 1);
    if(action==='home') { stop(); game=null; }
    else if(['Build','Echo'].includes(action)) mode=action;
    else if(action.startsWith('level')) {
      const id=Number(action.slice(5));
      game={id,level:levels[id],index:0,clean:0};
    } else if(action==='start') startCard();
    else if(action.startsWith('tile')) {
      const n=Number(action.slice(4)), pos=game.answer.indexOf(n);
      if(pos<0) game.answer.push(n);
      else game.answer.splice(pos,1);
      game.message=game.hint===2 ? clue(false) : game.hint ? game.card.pattern : '';
    } else if(action==='hint') {
      game.hint++;
      game.message=game.hint===1?game.card.pattern:clue(game.hint===3);
      if(game.hint===1 && game.card.text.startsWith('ver ')) play(1,'./flow-nicola.mp3');
    } else if(action==='check') {
      if(mismatch()===game.card.words.length) {
        game.done=true;
        if(!game.hint&&!game.tries) game.clean++;
        play();
      } else {
        game.tries++;
        game.message='Try the recorded order. '+clue(false);
      }
    } else if(action==='next') {
      stop();
      if(++game.index<5) startCard();
      else {
        game.result=game.clean===5?3:game.clean>=3?2:1;
        const k=mode+game.id;
        scores[k]=Math.max(scores[k]||0,game.result);
        try {localStorage.setItem(key,JSON.stringify(scores));} catch {}
      }
    }
    render(action);
    const focus = action==='check' && game.done ? '.fl-review' : '[data-flow="'+action+'"]:enabled';
    root.querySelector?.(focus)?.focus({preventScroll:true});
    if(!action.startsWith('tile') && action!=='hint') root.scrollIntoView?.({block:'nearest'});
  }
  root.addEventListener('click',e=>{
    const button=e.target.closest('[data-flow]');
    if(button&&!button.disabled) act(button.dataset.flow);
  });
  window.CelanFlow={init,activate(on){
    if(!on) stop();
    if(on&&levels&&(!active||!root.innerHTML)) render();
    active=on;
  }};
})();
