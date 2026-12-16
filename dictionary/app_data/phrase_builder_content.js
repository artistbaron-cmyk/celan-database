// Pure local English → Celan planner. No DOM, network, or audio side effects.
// Keep original spans for names. Normalization is for lookup only.
function phraseKey(text) {
  return text.trim().replace(/^[“"]|[”"]$/g,'').toLowerCase().replace(/’/g,"'")
    .replace(/\s+/g,' ').replace(/[.?!]+$/,'').trim()
    .replace(/\bwon't\b/g,'will not').replace(/\bcan't\b|\bcannot\b/g,'can not')
    .replace(/\b(do|does|did|is|are|was|were|could|would|should|must)n't\b/g,'$1 not')
    .replace(/\b(i|you|we|they|he|she)'ll\b/g,'$1 will')
    .replace(/\bi'm\b/g,'i am').replace(/\b(you|we|they)'re\b/g,'$1 are')
    .replace(/\b(he|she|it)'s\b/g,'$1 is');
}

function createCelanEngine({entries,examples,grammar,expressions,scenes}) {
  const evidence = new Map(), senses = new Map(), glossary = new Map();
  const rules = new Map(grammar.map(r=>[r.id,r]));
  const unique = items => [...new Set(items.filter(Boolean))];
  function record(text,english,id,label,extra={}) {
    if (!text || !english) return;
    const key=phraseKey(english);
    if (!key) return;
    if (!evidence.has(key)) evidence.set(key,new Map());
    const forms=evidence.get(key);
    if(!forms.has(text)) forms.set(text,{celan_text:text,translation:english,entry_id:id,label,...extra});
  }
  for(const entry of entries) for(const sense of entry.englishSenses){
    senses.set(sense.senseId,{...sense,entry});
    if(/^[-]|[-]$/.test(entry.id))continue;
    // Only the gloss before explanatory prose can supply English aliases.
    for(const part of sense.meaning.split(/[;(]/)[0].split('/')){
      const key=phraseKey(part.split(',')[0]).replace(/^to /,'');
      if(!key || key.length>50 || key==='to') continue;
      if(!glossary.has(key)) glossary.set(key,[]);
      glossary.get(key).push(sense.senseId);
    }
  }
  // Only split reviewed equivalent glosses. Keep the full source translation.
  const equivalentGlosses=new Set(['PE-UHEI1-0015']);
  // Related placements need individual review. An ID alone is not a translation.
  for(const row of examples){
    if(['sentence','phrase','idiom'].includes(row.display_kind) ||
      (row.display_kind==='related' && row.entry_id==='PE-109B1-0033')){
      record(row.celan_text,row.translation,row.entry_id,'Dictionary example',{clipId:row.entry_id});
      if(equivalentGlosses.has(row.entry_id))for(const gloss of row.translation.split(';'))
        record(row.celan_text,gloss.trim(),row.entry_id,'Dictionary example',{clipId:row.entry_id,translation:row.translation});
    }
  }
  // Only admit complete bilingual examples in the reviewed guide sections.
  for(const id of ['RG-VSO','RG-QUESTIONS-COMMANDS','GR-V1-0014','GR-DR1-0001','GR-DR1-0002',
    'GR-DR1-0003','GR-V3-0004','GR-V4-0004','GR-DQL1-0001','GR-DQL1-0002','GR-DQL1-0003']){
    for(const line of (rules.get(id)?.examples||'').split('\n')){
      const pair=/^(?:Active: |Passive: |Present: |Future: |Past: |Continuous: |Habitual: |Perfective: )?([^:]+?[.!?])\s+(?:—|\/)\s+["“]?([^"”]+?[.!?])["”]?(?: \(.*\))?$/.exec(line);
      if(pair) record(pair[1],pair[2],id,'Grammar Guide');
    }
  }
  for(const item of expressions) if(item.canon_status==='Canon'){
    record(item.celan_expression,item.natural_meaning,item.expression_id,'Expression',
      {clipId:item.expression_id,nation:item.origin_nation,note:item.social_context});
  }
  for(const scene of scenes) for(const [i,turn] of scene.turns.entries()){
    // No slicing context-dependent fragments or audio from a longer exchange.
    const references=turn.english.replace(/\bthis (morning|afternoon|evening)\b/gi,'');
    if(!/\b(it|this|that|there|them)\b/i.test(references)&&!/[.!?]\s+\S/.test(turn.english) && !/[.!?]\s+\S/.test(turn.celan))
      record(turn.celan,turn.english,scene.id+' · '+(i+1),'Conversation',{note:scene.title});
  }

  // Review §14 confirms these standalone readings in their original contexts.
  for(const example of [
    {sceneId:'volume-01-scene-28',turnNumber:3,opening:'Rakel. ',englishOpening:'Pardon. ',
      text:'Nemaen I.',gloss:'I understand.'},
    {sceneId:'volume-01-scene-09',turnNumber:4,opening:'Lia. ',englishOpening:'Yes. ',
      text:'Shalaen I.',gloss:'I see it.'}
  ]){
    const scene=scenes.find(s=>s.id===example.sceneId);
    const turn=scene?.turns[example.turnNumber-1];
    if(turn?.celan!==example.opening+example.text||turn.english!==example.englishOpening+example.gloss)continue;
    const id=scene.id+' · '+example.turnNumber;
    record(turn.celan,turn.english,id,'Conversation',{note:scene.title});
    record(example.text,example.gloss,id,'Reviewed excerpt',{translation:turn.celan+' — '+turn.english});
  }
  const acknowledgment=evidence.get('understood')?.get("Lia'ser.");
  if(acknowledgment?.entry_id==='PE-SP2C-0033'){
    for(const gloss of ['I see.','Okay.','Got it.'])
      record(acknowledgment.celan_text,gloss,acknowledgment.entry_id,acknowledgment.label,acknowledgment);
  }

  // Creator review §12 licenses these clauses independently. Check the
  // original wording and never transfer parent audio to a shorter request.
  const repeatTurn=scenes.find(s=>s.id==='volume-02-scene-28')?.turns[3];
  const repeatExample=examples.find(r=>r.entry_id==='PE-CNE1-0064'&&r.display_kind==='sentence');
  const repetition=[
    {intent:'Warm and informal',verb:'kel',id:'volume-02-scene-28 · 4',
      parent:repeatTurn?.celan,english:repeatTurn?.english,
      original:"Lia'ser. Va kel Ya wek'aen.",gloss:'I see. Say it again.',
      note:'Toren asks Nara as a friend. Kel draws attention to the words themselves. He wants to hear the wording clearly.'},
    {intent:'Measured and formal',verb:'aen',id:'PE-CNE1-0064',
      parent:repeatExample?.celan_text,english:repeatExample?.translation,
      original:"rakel. va aen Ya wek'aen.",gloss:'Pardon? Say it again.',
      note:'Aen evokes breath and voice. Asking someone to give the thought breath again lends it weight. Addressing a superior also calls for respect marking such as Li- or -en.'}
  ].filter(r=>r.parent===r.original&&r.english===r.gloss);
  for(const r of repetition){
    if(r.verb==='kel')record(r.parent,r.english,r.id,'Conversation',{note:r.note});
  }

  // Review §13. Request force, lexical register and address are separate.
  // Only use a title supplied by the learner, with its reviewed spelling.
  const repeatTitles={
    'honored teacher':{text:'Liorinen',person:'Ya',sense:'liorin-s1'},
    'honored elder':{text:'Liorinen',person:'Ya',sense:'liorin-s1'},
    'honored guardian':{text:'Li-Seren-en',person:'Li-Ya',sense:'seren-s1'}
  };
  function repeatRequest(key,asked){
    const m=/^(?:(can you|will you|are you able to|please) )?(?:say (?:it|that) again|repeat (?:it|that))(?:, (honored teacher|honored elder|honored guardian))?$/.exec(key);
    if(!m||(!m[1]&&asked))return null;
    const title=repeatTitles[m[2]];
    const ability=m[1]==='are you able to';
    const opener=!m[1]?'Va':m[1]==='please'?'Vael':'Ra';
    const explanation=ability?'Lianeth checks whether the listener can repeat the words.':
      opener==='Ra'?'Ra asks an open question. The listener has room to respond.':
      opener==='Vael'?'Vael makes this a gentle, slightly elevated request.':
      'Va gives a direct instruction. Between equals it can sound straightforward and friendly.';
    const lines=[];
    for(const person of title?[title.person]:['Ya','Li-Ya']){
      for(const r of repetition){
        if(title&&r.verb!=='aen')continue;
        const respectful=person==='Li-Ya';
        const text=join(opener,r.verb,person,"wek'aen",ability&&'lianeth')+
          (title?', '+title.text:'')+(opener==='Ra'?'?':'.');
        const note=join(r.verb==='kel'?'Kel focuses on hearing the wording clearly.':'Aen gives the words breath and weight again.',
          respectful&&'Li-Ya marks respect. Aen is usual in formal address.',
          title&&title.text+' honors the person addressed.');
        const excerpt=opener==='Va'&&!respectful&&!title;
        const source=excerpt?{entry_id:r.id,label:'Reviewed excerpt',celan_text:text,translation:r.parent+' — '+r.english}:undefined;
        lines.push({text,source,note:excerpt?r.note:note,intent:r.intent,address:person,
          basis:'Creator review · Repetition and address · '+r.id,
          rules:excerpt?[]:unique([opener==='Vael'?'GR-V4-0003':'RG-QUESTIONS-COMMANDS',
            ability&&'GR-V4-0002',(respectful||title)&&'GR-V3-0001',title&&'GR-V2-0002']),
          senseIds:unique([sid(opener.toLowerCase()),sid(r.verb),'ya-s1',"wek'aen-s1",
            respectful&&'li--s1',title?.sense,title&&'-en-s1',ability&&'lianeth-s1'])});
      }
    }
    return {lines,explanation};
  }

  // Each predicate licenses its own arguments. Forms cover base, third person,
  // past, and ongoing action. Updating vocabulary does not require a new parser.
  const verbs=new Map();
  function verb(id,forms,frame){
    forms.split(' ').forEach((word,i)=>{
      if(word==='-')return;
      verbs.set(word,{sense:id.includes('-s')?id:id+'-s1',frame,form:i});
    });
  }
  verb('var','go goes went going','motion');
  verb('min','walk walks walked walking','motion');
  verb('varan','stay stays stayed staying','place');
  verb('varan','reside resides resided residing','place');
  verb('nethaen','rest rests rested resting','place');
  verb('vethoraen','sleep sleeps slept sleeping','place');
  verb('aenthaelaen','sing sings sang singing','place');
  verb('aen','speak speaks spoke speaking','optional');
  verb('daraen','wait waits waited waiting','place');
  verb('pralaen','make makes made making','object');
  verb('drenaen','drink drinks drank drinking','optional');
  verb('velaen','eat eats ate eating','optional');
  verb('shalaen-s2','see sees saw seeing','object');
  verb('ohmaen','love loves loved loving','object');
  verb('seraen','trust trusts trusted trusting','object');
  verb('mbaen','help helps helped helping','object');
  verb('tal','give gives gave giving','object');
  verb('korinaen','hold holds held holding','object');
  verb('vekaen','carry carries carried carrying','object');
  verb('keldoraen-s2','write writes wrote writing','object');
  verb('gavaen','hunt hunts hunted hunting','object');
  verb('emilpralaen','cook cooks cooked cooking','optional');
  verb('drenselaen','wash washes washed washing','object');
  verb('nemaen','understand understands understood understanding','optional');
  verb('havrathaen','mock mocks mocked mocking','object');
  verb('lorin-s3','guide guides guided guiding','object');
  verb('vanesh-s2','trade trades traded trading','object');
  verb('kaxaraen','open opens opened opening','object');
  verb('xaraen','close closes closed closing','object');
  verb('anvanesh','buy buys bought buying','object');
  verb('kes-s2','notice notices noticed noticing','object');
  verb('velzhiraen','remember remembers remembered remembering','object');
  verb('havaen','laugh laughs laughed laughing','place');
  verb('dovaen','play plays played playing','place');
  verb('lianaen','pray prays prayed praying','place');
  verb('siv-s2','try tries tried trying','complement');
  const nounMap={
    friend:'ser',friends:'serin',child:'felka',teacher:'liorin',man:'kadron',woman:'azron',
    sister:'serilin',name:'kelrin',water:'dren',light:'shal',balance:'thal',
    home:'teremil',market:'evan',city:'varthas',village:'theren',shop:'eshvan',
    mountain:'morl',beach:'terlin',hearth:'krezor-s3',animal:'zor',food:'emil',meal:'emil',
    'listening circle':'khum','comforting drink':'phelvin',bread:'morlak',
    hand:'korin',heart:'thar',thought:'lianor',path:'shara',eye:'lorinshal',mouth:'kelvor',
    torso:'doran-s2',tunic:'belkor',shoes:'trakor',coat:'velbelxar',book:'lianbelrin',
    lamp:'shalkor',stall:'eshvan',bowl:'drenvor',cup:'drenvor',rope:'zhirin',toolkit:'karvek',coin:'shena',coins:'shena',door:'vorkor',peace:'vaar',day:'kinn',
    'truth tea':'lianfel','warm desert tea':'phelmorin',truth:'lian',wound:'aivkor'
  };
  const personal=new Set('kelrin ser serin shara thar korin lianor lorinshal kelvor doran belkor trakor serilin'.split(' '));
  const places=new Set('teremil evan varthas theren eshvan morl terlin khum dren'.split(' '));
  const pronouns={i:['I'],we:['Ilin','Inko','Imen'],'we two':['Inko'],'the two of us':['Inko'],
    you:['Ya','Yako','Yalin'],'you two':['Yako'],'you all':['Yalin'],he:['La'],she:['La'],
    they:['Lalin','Lako'],'they two':['Lako'],'the two of them':['Lako']};
  const meanings={Ilin:'A group including the listener',Inko:'Just the two of us',Imen:'A group excluding the listener',
    Ya:'One listener',Yako:'Two listeners',Yalin:'A group of listeners',La:'One person',Lalin:'A group of people',Lako:'Two people'};
  const days={yesterday:'vethkinn',today:'thalkinn',tomorrow:'shalkinn'};
  const timeWords={...days,'in the morning':'kinnmor','at noon':'kinnlin','at night':'noral',soon:'aenor'};
  const tails={where:'lo',when:'nu',why:'zhe',how:'sha',what:'mu',who:'ri'};
  const modes={can:'lianeth',must:'belshara',may:'rethlian','want to':'thar-ka'};
  const numbers='zero one two three four five six seven eight nine ten'.split(' ');
  const numerals='verin unar del tren quen peth senar sethe oven nevar tenar'.split(' ');
  const has=(obj,k)=>Object.prototype.hasOwnProperty.call(obj,k);
  const sid=id=>/-s\d+$/.test(id)?id:id+'-s1';
  const node=(text,ids=[],laws=[],note='')=>({text,ids,laws,note});
  const join=(...parts)=>parts.filter(Boolean).join(' ');
  function noun(input){
    const m=/^(?:(the|a|an|my|your|his|her|their|our|this) )?(?:(at least |at most )?(zero|one|two|three|four|five|six|seven|eight|nine|ten|10|[0-9]) )?(.+)$/.exec(input);
    if(!m)return null;
    const [,det,bound,number,name]=m;
    let id=has(nounMap,name)?sid(nounMap[name]):null;
    if(!id){
      const matches=unique((glossary.get(name)||[]).filter(k=>senses.get(k).type==='Noun'));
      if(matches.length!==1 || !/^[a-z]+$/.test(name))return null;
      id=matches[0];
    }
    const sense=senses.get(id);
    if(!sense)return null;
    const stem=sense.entry.id;
    let text=stem;
    const ids=[id], laws=[];
    if(stem==='serin')laws.push('GR-V2-0001');
    if(det==='this'){text+=' deni';ids.push('deni-s1');}
    else if(['the','a','an'].includes(det))laws.push('GR-V2-0004');
    else if(det){
      const owner={my:'I',your:'Ya',his:'La',her:'La',their:'La',our:'Ilin'}[det];
      const suffix={my:'ian',your:'ya',his:'oshen',her:'oshen',their:'oshen'}[det];
      if(suffix&&personal.has(stem)){
        text=stem+'-'+suffix;
        ids.push({ian:'ian-s1',ya:'ya-s2',oshen:'eshen-s1'}[suffix]);
      }else{
        text=owner+'-ka '+stem;
        ids.push(sid(owner.toLowerCase()),'-ka-s1');
      }
      laws.push('GR-DR1-0001');
    }
    if(number){
      if(det || !['shena','ser','serin'].includes(stem))return null;
      const n=/^\d/.test(number)?Number(number):numbers.indexOf(number);
      if(stem==='ser'&&n!==1)return null;
      const limit=bound==='at least '?'mbetu':bound?'senu':'';
      text=join(limit,numerals[n],text);
      ids.push(sid(numerals[n]));
      if(limit)ids.push(sid(limit));
      laws.push('GR-V2-0005','RG-NUMBERS-MATH');
      if(limit)laws.push('GR-DQL1-0003');
    }
    return {...node(text,ids,laws,det==='our'?'Our includes the listener here.':''),stem};
  }
  function object(input){
    const pro={me:'I',you:'Ya',him:'La',her:'La',us:'Ilin',them:'Lalin'};
    return has(pro,input)?node(pro[input],[sid(pro[input].toLowerCase())],['GR-V1-0006'],
      input==='you'?'Addressing one person.':input==='us'?'Us includes the listener.':''):noun(input);
  }
  function pronoun(p){
    return node(p,[sid(p.toLowerCase())],['GR-V1-0006','GR-V4-0005'],meanings[p]||'');
  }
  function subject(input){
    if(has(pronouns,input))return pronouns[input].map(pronoun);
    const n=noun(input);
    return n?[n]:[];
  }

  // Resolve the purpose after parsing the actor and action. Source lookup
  // always uses the original gloss. See creator review §§9–11.
  const portable=new Set(['drenvor','lianbelrin','zhirin','karvek','kareth','shalkor','morlak','xarvek']);
  function exchangeFor(c){
    if(!c?.inverted||c.wh||c.negative||c.still||c.state||c.verb.form!==0||c.time)return null;
    const {inverted:cue,who:actor,rest:recipient}=c;
    if(c.verb.sense==='vekaen-s1'&&actor==='i'&&['can','may','shall'].includes(cue)){
      const thing=noun(c.rest);
      if(!thing||!portable.has(thing.stem))return null;
      return {
        title:'Offering to carry something or asking permission',
        basis:'Creator review · Carrying an object · Keep a quarter, turn 1',
        explanation:'Plain Ra works for both volunteering and asking permission. The situation tells the listener which you mean.',
        contrast:cue==='can'?'Check ability':''
      };
    }
    if(c.verb.sense==='aen-s1'&&actor==='i'&&cue==='may'&&/^with (him|her|you)$/.test(c.rest))
      return {title:'Asking permission to speak',basis:'My sister · volume-01-scene-02 · 3',
        explanation:'Ra asks whether you may speak with someone. Rethlian would express possibility.'};
    if(c.verb.sense!=='mbaen-s1')return null;
    if(actor==='i'&&((recipient==='you'&&['can','may','shall'].includes(cue))||
        (!recipient&&cue==='can')))return {
      impliedRecipient:!recipient,title:'Offering help',
      basis:'Offer of help · PE-UHEI1-0013 and Two jobs in the kitchen, turn 2',
      explanation:'Literally, “Do I help you?” I is the helper and Ya is the person receiving help. English can leave “you” implied.'
    };
    if(['you','you two','you all'].includes(actor)&&recipient==='me'&&['can','will','would'].includes(cue))return {
      title:'Asking for help',basis:'Creator review · Everyday requests for help',
      explanation:'The listener helps the speaker. In an everyday request, “can,” “will” and “would” all use the same Ra question. Context conveys the tone.'
    };
    return null;
  }

  function parseClause(key,questionMark){
    let rest=key;
    const take=re=>{
      const m=re.exec(rest);
      if(m)rest=rest.slice(m[0].length).trim();
      return m?.[1]||'';
    };
    const focus=take(/^(how far|what time|why|where|when|how|what|who)\s+/);
    const wh=focus==='what time'?'when':focus;
    const polite=take(/^(please)\b,?\s+/);
    const suggestion=!!take(/^(let's|let us)\s+/);
    if(suggestion&&(wh||questionMark||polite))return null;
    const auxPattern=/^(am|are|is|was|were|will|can|must|may|do|does|did|have|has)\s+/;
    const negativeCommand=/^do not \S+/.test(rest)&&verbs.get(rest.split(' ')[2])?.form===0;
    const inverted=!negativeCommand&&(take(auxPattern)||take(/^(shall|would)\s+/));
    const command=negativeCommand||(!suggestion&&!inverted&&!wh&&verbs.get(rest.split(' ')[0])?.form===0);
    if(command&&(wh||questionMark)||polite&&!command)return null;
    let aux=inverted||'', negative=!!take(/^(not)\s+/);
    if(negativeCommand){take(/^(do not)\s+/);negative=true;}
    let time='',timeWord='';
    for(const [word,value] of Object.entries(timeWords)){
      if(rest.endsWith(' '+word)){
        time=word; timeWord=value; rest=rest.slice(0,-word.length).trim();break;
      }
    }
    if(wh==='when'&&time)return null;
    let who='',subjects=[];
    const missingSubject=wh==='who'&&(!inverted||['is','was','will'].includes(inverted))&&verbs.has(rest.split(' ')[0]);
    if(suggestion){
      if(inverted||command||time==='yesterday'||verbs.get(rest.split(' ')[0])?.form!==0)return null;
      subjects=['Inko','Ilin'].map(pronoun);
    }else if(missingSubject)subjects=[node('')];
    else if(!command){
      const tokens=rest.split(' ');
      for(let n=Math.min(5,tokens.length-(inverted?0:1));n>0;n--){
        const prefix=tokens.slice(0,n).join(' ');
        const people=subject(prefix);
        if(people.length){
          who=prefix;subjects=people;rest=tokens.slice(n).join(' ');break;
        }
      }
      if(!who)return null;
      if(!inverted)aux=take(auxPattern);
      if(!negative)negative=!!take(/^(not)\s+/);
    }else subjects=[node('')];
    const question=!!(inverted||wh||questionMark);
    // An explicit capability question already resolves the conversational choice.
    const abilityQuestion=(inverted==='am'&&who==='i'||inverted==='are'&&['you','you two','you all'].includes(who))&&
      !wh&&!negative&&!!take(/^(able to)\s+/);
    if(abilityQuestion)aux='can';
    const finiteBe=['is','am','are','was','were'].includes(aux);
    const habitual=!!take(/^(usually|habitually)\s+/);
    const perfect=aux==='has'||aux==='have';
    const still=!!take(/^(still)\s+/);
    if(negative&&rest.startsWith('not '))return null;
    const be=finiteBe||(aux==='will'&&!!take(/^(be)(?:\s+|$)/));
    const openQuestion=be&&!rest&&['where','who','what'].includes(wh);
    if(wh==='where'&&rest==='headed'&&be)rest='going';
    if((!rest&&!openQuestion)||(negative&&!aux&&!negativeCommand&&!suggestion))return null;
    let tense=aux==='will'?'future':['did','was','were'].includes(aux)?'past':'present';
    let modal=has(modes,aux)?aux:'';
    if(!modal&&!be&&!command&&!suggestion&&take(/^(wants? to)\s+/))modal='want to';
    let token=rest.split(' ')[0], verb=verbs.get(token);
    if(perfect){
      const participles={gone:'go',seen:'see',made:'make',drunk:'drink',eaten:'eat',slept:'sleep',held:'hold',written:'write',bought:'buy',given:'give'};
      if(!has(participles,token))return null;
      verb=verbs.get(participles[token]);
    }
    const passive=be&&['made','drunk','helped','carried','washed'].includes(token);
    const abilityPassive=modal==='must'&&rest==='be helped';
    let state='',complement=null;
    if(passive||abilityPassive){
      verb=verbs.get(({made:'make',drunk:'drink',helped:'help',carried:'carry',washed:'wash'})[abilityPassive?'helped':token]);
      rest=abilityPassive?'':rest.slice(token.length).trim();
      state='passive';
    }else if(be&&verb?.form!==3){
      state='state';
      verb={sense:'rinaen-s1',frame:'state'};
    }else{
      if(!verb||be!==(verb.form===3)||((aux&&!be||command||modal)&&verb.form!==0))return null;
      if(verb.form===2)tense='past';
      rest=rest.slice(token.length).trim();
      if(verb.frame==='complement'){
        if(!take(/^(to)\s+/))return null;
        const next=rest.split(' ')[0];
        complement=verbs.get(next);
        if(complement?.form!==0||complement.frame==='complement')return null;
        rest=rest.slice(next.length).trim();
      }
    }
    if(time==='tomorrow'&&tense==='past'||time==='yesterday'&&tense==='future')return null;
    if(time==='yesterday'&&(command||verb.form===3&&tense==='present'))
      return {unresolved:command?'A command asks for action now or later. Did you mean to describe what happened yesterday?':
        'Yesterday places this action in the past. Can you describe what happened in the past tense?'};
    let ongoing=verb.form===3;
    const planned=time==='tomorrow'&&ongoing&&tense==='present'&&verb.frame==='motion';
    if(planned){tense='future';ongoing=false;}
    if((habitual||perfect)&&(ongoing||tense!=='present'||modal||state||still||habitual&&perfect))return null;
    if(negative&&modal)return {unresolved:'Does the negative apply to the action or to the desire, ability or obligation? I can’t reliably express that distinction yet.'};
    if(ongoing&&tense!=='present')return null;
    return {inverted,abilityQuestion,subjects,suggestion,openQuestion,who,missingSubject,verb,complement,question,command,polite,wh,tense,negative,still,
      ongoing,planned,modal,state,time,timeWord,rest,habitual,perfect};
  }

  // Parse complements completely. No unknown trailing words may disappear.
  function predicateParts(c){
    let rest=c.rest;
    const parts=[], outer=[], laws=[];
    const frame=(c.complement||c.verb).frame;
    const stateWords={sick:'maveth',ill:'maveth',hungry:'emilrav',thirsty:'drorav',tired:'felkal',good:'vaareth',cold:'veleth',bright:'shaleth'};
    if(c.state==='state'){
      if(c.openQuestion)return {parts,outer,laws};
      if(['who','what'].includes(c.wh))return null;
      if(has(stateWords,rest)){
        const id=stateWords[rest];
        return {parts:[node(id,[sid(id)])],outer,laws};
      }
      if(/^(a|an|the|my|your|our|his|her|their) /.test(rest)){
        const role=noun(rest);
        if(role&&['ser','serin','liorin','felka','kadron','azron','serilin'].includes(role.stem)){
          // A singular role resolves English “you” to one listener.
          if(c.who==='you')c.subjects=role.stem==='serin'?['Yako','Yalin'].map(pronoun):[pronoun('Ya')];
          return {parts:[role],outer,laws};
        }
      }
      const feelings={embarrassed:'miraen',happy:'vialaen',joyful:'vialaen',lonely:'ravohmaen',anxious:'fahrethaen'};
      if(has(feelings,rest)){
        c.verb={sense:sid(feelings[rest]),frame:'state'};
        return {parts,outer,laws};
      }
      const distance=/^(near|far from|nearer than|farther than|brighter than|the brightest|the farthest)(?: (.+))?$/.exec(rest);
      if(distance||c.wh==='how far'){
        const label=distance?.[1]||'far from';
        const reference=distance?distance[2]:rest.replace(/^from /,'');
        const quality=label.includes('bright')?'shaleth':label.includes('near')?'nevu':'arin';
        const superlative=label.startsWith('the ');
        const comparison=label.endsWith('than');
        const target=reference==='here'?node('deni',['deni-s1']):noun(reference||'');
        if(superlative?!!reference:!target)return null;
        parts.push(node(join(quality,superlative?'thaal':comparison?'ther':'thal',target?.text),
          [sid(quality),...(target?.ids||[])],target?.laws));
        laws.push(comparison||superlative?'GR-V3-0004':c.wh==='how far'?'GR-DQL1-0002':'GR-DQL1-0001');
        return {parts,outer,laws};
      }
      if(!/^(at|in|with|without|from) /.test(rest))return null;
    }
    if(c.verb.sense==='tal-s1'){
      const give=/^(me|him|her|us|them|you) (.+)$/.exec(rest);
      const to=/^(.+) to (me|him|her|us|them|you)$/.exec(rest);
      if(give||to){
        const recipient=object(give?give[1]:to[2]),thing=noun(give?give[2]:to[1]);
        if(!recipient||!thing||c.wh==='who'||c.wh==='what')return null;
        parts.push(thing,node('var '+recipient.text,['var-s2',...recipient.ids],recipient.laws,recipient.note));
        laws.push('RG-PREPOSITIONS');
        return {parts,outer,laws};
      }
    }
    if(rest==='away'&&frame==='motion'){
      parts.push(node('thal I',['thal-s2','i-s1'],['RG-PREPOSITIONS'],'Here, “away” means away from me.'));
      rest='';
    }
    if(/^home(?: |$)/.test(rest)&&frame==='motion')rest='to '+rest;
    const segments=rest.split(/(?:^| )(?=(?:at(?! least | most )|in|to|from|with|without|by) )/);
    let head=segments.shift()||'';
    if(/^(at(?! least | most )|in|to|from|with|without|by) /.test(head)){segments.unshift(head);head='';}
    if(head){
      if(!['optional','object'].includes(frame)||c.state==='passive')return null;
      const obj=object(head);
      if(!obj||c.wh==='what'||(c.wh==='who'&&!c.missingSubject))return null;
      // Explicit addressee before a pronoun object, as in PE-UHEI1-0014.
      if(c.command&&!obj.stem)c.subjects=[pronoun('Ya')];
      parts.push(obj);
    }else if(frame==='object'&&c.state!=='passive'&&(c.missingSubject||!['what','who'].includes(c.wh)))return null;
    if(!c.missingSubject&&['what','who'].includes(c.wh)&&!['object','optional'].includes(frame))return null;
    for(const segment of segments){
      const m=/^(at(?! least | most )|in|to|from|with|without|by) (.+)$/.exec(segment);
      if(!m)return null;
      const [,prep,value]=m;
      if(prep==='to'&&frame!=='motion'||prep==='by'&&c.state!=='passive')return null;
      const target=object(value);
      if(!target)return null;
      const relation={to:'an',in:'an',at:'an',with:'ser',without:'ka',from:'thal',by:'an'}[prep];
      if(['in','at','to'].includes(prep)&&!places.has(target.stem))return null;
      if(prep==='by'&&parts.length)return null;
      const group=c.state==='passive'&&prep!=='by'?outer:parts;
      group.push(node(relation+' '+target.text,[relation==='ser'?'ser-s2':relation==='thal'?'thal-s2':relation==='an'?'an-s2':sid(relation),...target.ids],
        ['RG-PREPOSITIONS',...target.laws],target.note));
    }
    return {parts,outer,laws};
  }

  // Reviewed in docs/celan_engine/review.md §8. The addressee acts.
  // A clue in English selects possible purposes, never a source recording.
  const request={
    turn:'volume-02-scene-25 · 1', speaker:'Toren', listener:'Nara',
    ordinary:'Ask for help', explicit:'Check ability',
    ordinaryNote:'Ra leaves room to say no or explain. This is an everyday request between equals.',
    explicitNote:'Lianeth asks whether the listener can manage it. It can sound pointed if nothing seems difficult.'
  };
  const invitation={
    turn:'volume-01-scene-12 · 1', speaker:'Toren', listener:'Nara',
    ordinary:'Invite someone', explicit:'Check plans',
    ordinaryNote:'The unmarked verb makes this an open invitation. Ser I means “with me.”',
    explicitNote:'Nor- puts the action in the future. This sounds more like checking a commitment.'
  };
  function conversationalReading(c,{parts}){
    if(c.wh||c.negative||c.still||c.state||c.verb.form!==0||parts.length!==1||
       !['you','you two','you all'].includes(c.who))return null;
    if(c.inverted==='can'&&!c.time&&['kaxaraen-s1','xaraen-s1'].includes(c.verb.sense)&&
       ['vorkor','shalshan'].includes(parts[0].stem))return request;
    if(c.inverted==='will'&&['','tomorrow','at noon'].includes(c.time)&&parts[0].text==='ser I'){
      if(c.verb.sense==='aenthaelaen-s1')return invitation;
      if(c.verb.sense==='dovaen-s1')return {...invitation,turn:'volume-01-scene-13 · 3',speaker:'Nara',listener:'Toren'};
    }
    return null;
  }
  function compose(c){
    const layout=predicateParts(c);
    if(!layout)return [];
    const reading=conversationalReading(c,layout);
    if(!reading)return realize(c,layout);
    function forms(clause,intent,note){
      return realize(clause,layout).map(form=>({...form,intent,
        note:join(note,c.time==='tomorrow'&&'Nor shalkinn keeps tomorrow explicit.',form.note),
        basis:'Pattern from '+reading.turn+' ('+reading.speaker+' to '+reading.listener+')'}));
    }
    return [...forms({...c,modal:'',tense:'present'},reading.ordinary,reading.ordinaryNote),
      ...forms(c,reading.explicit,reading.explicitNote)];
  }
  function realize(c,layout){
    const {parts,outer,laws}=layout;
    const predicate=senses.get(c.verb.sense)?.entry.id;
    if(!predicate)return [];
    const secondary=c.complement&&senses.get(c.complement.sense)?.entry.id;
    if(c.complement&&!secondary)return [];
    const prefix={future:'nor-',past:'tha-',present:''}[c.tense];
    const action=prefix+predicate+(c.ongoing?'al':c.perfect?'ath':c.habitual?'as':'');
    const passive=c.state==='passive';
    const front=join(c.suggestion?'Vael':c.command?'va':c.question?'ra':'',c.negative?'ver':'');
    const time=c.timeWord?'nor '+c.timeWord:'';
    const tail=c.wh==='how far'?'sha':tails[c.wh];
    const all=[...parts,...outer];
    const tags=unique(['RG-VSO',...laws,...all.flatMap(n=>n.laws),
      c.suggestion&&'GR-V4-0003',(c.command||c.question)&&'RG-QUESTIONS-COMMANDS',c.negative&&'GR-V1-0015',
      c.wh&&'GR-SIP1-0001',(prefix||c.perfect||c.habitual)&&'GR-V1-0014',c.ongoing&&'GR-DR1-0003',
      passive&&'GR-V4-0004',c.modal&&'GR-V4-0002',time&&'RG-PREPOSITIONS',secondary&&'GR-DR1-0002']);
    const ids=unique([c.verb.sense,c.ongoing&&'-al-s1',c.habitual&&'-as-s1',c.perfect&&'-ath-s1',
      prefix==='tha-'&&'tha--s1',prefix==='nor-'&&'nor--s2',c.complement?.sense,...all.flatMap(n=>n.ids),
      c.timeWord&&(c.timeWord==='aenor'?'aenor-s2':sid(c.timeWord)),time&&'nor-s2',c.negative&&'ver-s1',c.still&&'nethnor-s1',
      c.suggestion&&'vael-s1',c.question&&'ra-s1',c.command&&'va-s1',passive&&'nor-ka-s1',tail&&(c.wh==='how far'?'sha-s2':sid(tail)),
      c.modal&&({must:'belshara-s3',can:'lianeth-s1',may:'rethlian-s1','want to':'thar-ka-s1'})[c.modal]]);
    const end=c.question?'?':c.command?'!':'.';
    const forms=[];
    for(const person of c.subjects){
      const actor=passive&&!parts.length?'an '+person.text:person.text;
      const middle=parts.map(x=>x.text).join(' ');
      const finish=join(passive&&'nor-ka',c.modal&&modes[c.modal],outer.map(x=>x.text).join(' '),
        c.still&&'nethnor',time);
      function emit(early,implicit){
        const text=join(front,action,early&&secondary,actor,!early&&secondary,middle,finish,!implicit&&tail)+end;
        const note=join(!c.command&&person.note,...all.map(n=>n.note),secondary&&(early?
          'The two actions come together before the subject.':'The subject follows the first action.'),
          c.command&&person.text==='Ya'&&'Ya names the person you’re speaking to.',
          c.suggestion&&'Vael invites the listener to join in.',
          c.wh&&(implicit?'Use only when context makes “'+c.wh+'” clear.':'The ending '+tail+' asks “'+c.wh+'”.'),
          c.planned&&'This reads as a plan for tomorrow.');
        forms.push({text,note,person:c.subjects.length>1?person.text:'',rules:unique([...tags,...person.laws]),senseIds:unique([...ids,...person.ids])});
      }
      emit(false,false);
      if(secondary)emit(true,false);
      if(tail&&!(c.openQuestion&&c.wh!=='where')&&!c.missingSubject&&c.wh!=='how far'&&!secondary&&c.subjects.length===1)emit(false,true);
    }
    return forms;
  }

  function proof(text,source,note){
    return {text,source,note:note||wordingNotes.get(text)||source.note||'',rules:[],senseIds:[]};
  }
  function variations(key){
    if(/^(where|when|why|how) (do |does |are |is |am |did |will )/.test(key)&&/\b(go|going|went)$/.test(key)){
      return ['Where','When','Why','How'].map(label=>({label,query:key.replace(/^\w+/,label).replace(/\bi\b/g,'I')+'?'}));
    }
    if(['i go to the water','i do not go to the water','i will go to the water','i went to the water'].includes(key))
      return [['Present','I go to the water.'],['Past','I went to the water.'],['Future','I will go to the water.'],['Negative','I do not go to the water.']].map(([label,query])=>({label,query}));
    return [];
  }
  function combine(key){
    const condition=/^if (.+?), (.+)$/.exec(key);
    const conjunction=/^(.+) (and|or) (.+)$/.exec(key);
    if(!condition&&!conjunction)return [];
    const clauses=[condition?.[1]||conjunction[1],condition?.[2]||conjunction[3]].map(s=>parseClause(s,false));
    if(clauses.some(c=>!c||c.unresolved||c.question||c.command||c.suggestion))return [];
    const [a,b]=clauses.map(compose);
    if(!a.length||!b.length||a.length>3||b.length>3)return [];
    const pairs=a.flatMap((first,i)=>b.filter((second,j)=>clauses[0].who!==clauses[1].who||i===j).map(second=>[first,second]));
    if(pairs.length>3)return [];
    return pairs.map(([left,right])=>{
      const first=left.text.slice(0,-1),second=right.text;
      const text=condition?'rath '+first+', '+second:join(first,conjunction[2]==='and'?'ser':'reth',second);
      const note=join(condition?'Rath introduces the condition.':'Each action keeps its own subject.',...unique([left.note,right.note]));
      return {text,note,
        rules:unique([...left.rules,...right.rules,condition?'GR-V3-0005':'GR-V4-0006']),
        senseIds:unique([...left.senseIds,...right.senseIds,condition?'rath-s2':conjunction[2]==='and'?'ser-s3':'reth-s2'])};
    });
  }

  function analyze(raw){
    const key=phraseKey(raw);
    if(raw.length>400)return {mode:'unsupported',message:'Try a shorter sentence.',choices:[]};
    const asked=/[?][.!?]*["”]?$/.test(raw.trim());
    const found=[...(evidence.get(key)?.values()||[])].filter(r=>!asked||/\?["”]?$/.test(r.translation.trim()));
    const choices=[];
    const seen=new Set();
    function add(item){
      if(item.rules.some(id=>!rules.has(id))||item.senseIds.some(id=>!senses.has(id)))return;
      const fingerprint=item.text.replace(/^[A-Z](?=[a-z])/,s=>s.toLowerCase());
      if(seen.has(fingerprint))return;
      seen.add(fingerprint);
      choices.push(item);
    }
    const result=(title='',explanation='')=>({mode:'comparison',choices,title,explanation,variations:variations(key)});
    const decline=(message,alternatives=[])=>({mode:'unsupported',message,choices:[],alternatives});
    if(!key)return decline('Try a single sentence of up to 400 characters.');
    const repeat=repeatRequest(key,asked);
    if(repeat){
      for(const line of repeat.lines)add(line);
      if(choices.length)return {...result('Asking someone to repeat their words',
        repeat.explanation+' Wek’aen means “again.”'),choiceLabel:'Choose the tone'};
    }
    if(!found.length&&repetition.length&&/^(?:could you|would you) (?:say (?:it|that) again|repeat (?:it|that))$/.test(key))
      return decline('Would you like an open question or a gentle request?',['Can you say it again?','Please say it again.']);
    // A bare verb followed by the addressee can be a fragment of a social
    // exchange. Never turn it into a command directed back at that person.
    if(!found.length&&/^see you(?: |$)/.test(key)){
      const qualified=key!=='see you';
      return decline(qualified?'Is this a farewell? These related farewells change or omit your extra detail.':
        'Are you saying goodbye? Choose a documented farewell. If you mean seeing someone, include the subject.',
        ['Farewell!','See you soon!']);
    }
    if(!found.length&&key==='love you')return decline('Do you mean “I love you”?',['I love you.']);
    const intro=/^(my name is|i am|i['’]m)\s+([\p{L}\p{M}]+(?:[ ’'\-][\p{L}\p{M}]+){0,4})[.!]?$/iu.exec(raw.trim());
    const name=intro?.[2];
    const explicit=intro?.[1].toLowerCase()==='my name is';
    // Unknown English states and locations can look like capitalized names.
    const possibleState=/^(?:here|there|home|away|ready|fine|okay|ok|well|scared|afraid|sorry|safe|busy|lost|late|early|alone|awake|asleep|hurt|angry|sad|upset|worried|excited|confused|sick|free|back|done|sure|right|wrong|new|exhausted|nervous|available|frightened|terrified|bored|warm|hot|unwell|at|in|on|very|so|too|still|really|quite)\b/i;
    const nameLike=name&&name.split(' ').every(part=>/^\p{Lu}/u.test(part)&&
      !verbs.has(part.toLowerCase())&&!glossary.has(part.toLowerCase()));
    const clause=parseClause(key,asked);
    const exchange=exchangeFor(clause);
    let built=[];
    if(exchange){
      const neutral={...clause,rest:exchange.impliedRecipient?'you':clause.rest,modal:'',tense:'present'};
      built=compose(neutral);
      if(exchange.contrast){
        for(const line of built)line.intent='Offer or ask permission';
        for(const line of compose(clause))built.push({...line,intent:exchange.contrast,
          note:join('Lianeth asks whether I can manage the task.',line.note)});
      }
      for(const item of built){
        item.text=item.text.replace(/^ra /,'Ra ');
        item.basis=exchange.basis;
      }
    }else if(clause&&!clause.unresolved&&!['shall','would'].includes(clause.inverted)){
      if(!found.length&&clause.verb.sense==='vekaen-s1'&&clause.who==='i'&&
         ['can','may'].includes(clause.inverted)&&!clause.wh)
        return decline('I can’t verify the offer or permission reading with these details. Try a single item to carry.');
      if(clause.inverted==='may'&&clause.who==='i'&&!clause.wh&&!found.length)
        return decline('Are you asking permission? I can’t verify this request yet. Rethlian would express possibility.');
      built=compose(clause);
    }
    if(!explicit&&!asked&&name&&!built.length&&!found.length&&possibleState.test(name))
      return decline('This may describe how you feel or where you are. I can’t verify that wording yet.'+
        (nameLike?' If this is your name, confirm it below.':''),nameLike?['My name is '+name]:[]);
    if(intro&&!asked&&(explicit||nameLike&&!built.length&&!found.length)&&
      !/\b(not|and|or|from|in|with|today|yesterday|tomorrow)\b/i.test(name)){
      const text='Aen I kelrin-ian: '+name+'.';
      const cited=found.find(r=>r.celan_text===text);
      const note='I’m '+name+'. The ending -ian makes kelrin “my name”.';
      add(cited?proof(text,cited,note):{text,note,rules:['GR-DR1-0001','RG-CAPS'],senseIds:['aen-s1','i-s1','kelrin-s1'],
        basis:'Introductions in Conversations · Your name (Nara and Toren)'});
      return result('Introducing yourself');
    }
    if(!asked&&key.startsWith('my name is '))return decline('Enter just your name after “My name is”.');
    if(['what is your name',"what's your name",'will you tell me your name'].includes(key)){
      const cited=evidence.get('do you speak your name')?.get('ra aen Ya kelrin-ya?');
      if(cited){
        add(proof(cited.celan_text,cited,'Literally, “Do you speak your name?” In conversation this asks someone to share their name.'));
        return result('Asking someone’s name');
      }
    }
    // Documented readings take priority. Add further constructions only when
    // licensed (e.g. governing verbs or an explicit question ending).
    if(clause?.wh)found.sort((a,b)=>b.celan_text.length-a.celan_text.length);
    for(const r of found){
      const match=built.find(x=>x.text===r.celan_text||x.intent&&x.text.replace(/^Ra /,'ra ')===r.celan_text.replace(/^Ra /,'ra '));
      const item=proof(r.celan_text,r,wordingNotes.get(r.celan_text)||match?.note);
      if(match?.person)item.person=match.person;
      if(match?.intent){
        item.intent=match.intent;
        item.note=join(r.note,match.note);
      }
      add(item);
    }
    if(!found.length||built[0]?.intent||clause?.complement||clause?.wh||clause?.subjects?.length>1){
      for(const candidate of built)add(candidate);
    }
    if(exchange&&choices.length)return result(exchange.title,exchange.explanation);
    if(clause?.abilityQuestion&&choices.length)return result('Checking ability','Lianeth makes the question about ability explicit.');
    if(!choices.length&&!asked&&!clause?.unresolved){
      for(const item of combine(key))add(item);
      const fraction=/^(10|[0-9])\s*\/\s*(10|[1-9])$/.exec(key);
      if(!choices.length&&fraction){
        const [,a,b]=fraction;
        add({text:numerals[a]+' thal '+numerals[b],rules:['GR-FRAC-0001'],senseIds:[sid(numerals[a]),'thal-s3',sid(numerals[b])],
          note:a+' out of '+b+' equal parts of the whole.'});
      }
      if(!choices.length&&/^(my|your|our|his|her|their|this|at least|at most|zero|one|two|three|four|five|six|seven|eight|nine|ten|10|[0-9]) /.test(key)){
        const n=noun(key);
        if(n)add({text:n.text,note:n.note,rules:n.laws,senseIds:n.ids});
      }
    }
    if(choices.length){
      const response=!asked&&responseReadings.get(key);
      if(response&&choices.some(c=>phraseKey(c.text)===response.form)){
        const variations=responseChoices.filter(option=>phraseKey(option.query)!==key);
        return {...result(response.label,response.explanation),variations};
      }
      if(choices.every(x=>x.intent))return result('What do you mean?');
      const different=clause?.subjects?.length>1 && choices.every(x=>x.person);
      const title=clause?.suggestion&&different?'Who are you inviting?':different?(clause.verb.sense==='var-s1'?'Who’s going?':'Who do you mean?'):
        choices.length>1?'Compare the wording':choices[0].source?choices[0].source.label:'In Celan';
      const guidance=clause?.polite?'This wording is a direct command. It does not include the courtesy of “please”.':
        different?'Choose the reading that fits the people involved.':
        clause?.complement?'Both orders keep the same person and action.':
        clause?.negative&&built.length?'Ver goes before the action being denied.':'';
      return result(title,guidance);
    }
    if(clause?.unresolved)return decline(clause.unresolved);
    if(/^(his|her|their|your) name is /.test(key))return decline('The introduction I can verify is for giving your own name. Try “My name is …” if you are introducing yourself.');
    if(key==='what time is it')return decline('I don’t have a verified question for the current time. You can ask when an action happens.', ['When do we go home?']);
    if(/^(i am|i’m) /.test(key)&&!asked&&!clause?.unresolved&&intro&&!/^(not|a|an|the) /i.test(name))
      return decline('If you’re introducing yourself, use “My name is …” to keep the name exactly as written.');
    for(const modifier of ['tomorrow morning','yesterday morning','tomorrow evening','next week','last week','this afternoon','right now']){
      if(key.endsWith(' '+modifier)){
        const shorter=key.slice(0,-modifier.length).trim()+(asked?'?':'.');
        return decline('I can’t place “'+modifier+'” reliably. Try a different sentence without that detail?', [shorter]);
      }
    }
    if(!asked){
      const hits=has(nounMap,key)?[sid(nounMap[key])]:unique(glossary.get(key)||[]);
      for(const id of hits){
        const sense=senses.get(id);
        if(!sense)continue;
        add(proof(sense.entry.term,{label:'Dictionary',entry_id:id,headword:sense.entry.id},sense.meaning));
      }
      if(choices.length)return result('Word meanings');
    }
    return decline('I can’t translate the whole sentence yet. Try one action at a time, or choose an example above.');
  }
  return {analyze,senses};
}

const responseChoices=[
  {label:'Acknowledge',query:'I see.'},
  {label:'Confirm understanding',query:'I understand.'},
  {label:'Say yes',query:'Yes.'},
  {label:'Report seeing something',query:'I see it.'}
];
const responseReadings=new Map([
  ...['i see','okay','got it','understood'].map(gloss=>[gloss,{
    label:'Acknowledgment',form:"lia'ser",
    explanation:'The speaker registers the point. On its own, Lia’ser suggests they caught the gist. They can still disagree or ask for another pass.'
  }]),
  ['i understand',{label:'Comprehension',form:'nemaen i',
    explanation:'Nemaen I explicitly says the speaker has grasped the meaning or reasoning.'}],
  ['yes',{label:'Affirmation',form:'lia',
    explanation:'Lia affirms what was said or accepts a proposal. After an explanation, it can signal agreement with the conclusion.'}],
  ['i see it',{label:'Visual perception',form:'shalaen i',
    explanation:'Shalaen means seeing with the eyes here. The scene supplies what the speaker sees.'}]
]);

// Notes describe the specific examples, not a general substitution rule.
const wordingNotes = new Map([
  ['var I an dren.', 'An introduces the place. This example names the water as the destination.'],
  ['var I var dren.', 'The first var means “go”. The second means “towards” and draws attention to direction.'],
  ['ver var I an dren.', 'Ver comes before the action. An introduces the place.'],
  ['ver var I dren.', 'Here the destination follows I directly. This shorter wording is documented for this sentence.'],
  ['nor-var I an dren.', 'Nor- marks the future. An introduces the destination.'],
  ['nor-var I dren.', 'This example keeps the future prefix and leaves out an before dren.'],
  ['rinaen nkathal an thar-ian.', 'Nkathal can express grief, sadness or lasting emotional pain.'],
  ["rinaen fah'thar an thar-ian.", 'Fah’thar expresses grief through the image of heart-darkness.'],
  ['Lianfel kal dren.', 'Lianfel names truth tea.'],
  ['Phelmorin kal dren.', 'Phelmorin names warm desert tea.'],
  ['Phelkarin kal dren.', 'Phelkarin names comforting porridge.'],
  ['Morvenak kal dren.', 'Morvenak names hearty grain porridge.']
]);
