// Run from app_runtime.test.cjs with the same offline sources as the page.
const assert=require('node:assert/strict');
module.exports=function checkLanguageEngine(analyze,entries){
  // Source recall is a separate measure from construction on unfamiliar inputs.
  const sentences=new Map();
  for(const entry of entries)for(const row of Object.values(entry.canonicalExamples).flat()){
    if(row.display_kind==='sentence')sentences.set(row.entry_id,row);
  }
  for(const row of sentences.values()){
    assert.ok(analyze(row.translation).choices.some(c=>c.source&&c.text===row.celan_text),
      'Missing documented wording for '+row.entry_id);
  }
  console.log('Documented sentence IDs checked:',sentences.size);
  const baseline=require('../docs/celan_engine/baseline.json');
  const summary={documented:0,built:0,unsupported:0};
  const stopped=[];
  for(const row of baseline){
    const result=analyze(row.english);
    if(!result.choices.length){
      summary.unsupported++;
      stopped.push(row.english);
      assert.ok(result.message);
      continue;
    }
    summary[result.choices[0].source?'documented':'built']++;
    for(const c of result.choices){
      if(c.source)assert.ok(c.source.entry_id);
      else assert.ok(c.senseIds.length&&c.rules.length,row.english);
      assert.doesNotMatch(c.text,/undefined|null|I do not have/);
    }
  }
  assert.deepEqual(stopped,['Her name is Nova','I do not want to see you','What time is it?','I want you to go away tomorrow']);
  function check(english,expected){
    const forms=Array.from(analyze(english).choices,c=>c.text);
    assert.ok(forms.includes(expected),english+' → '+forms.join(' / ')+' (expected '+expected+')');
  }
  for(const [english,id] of [
    ['Can I help?','volume-01-scene-23 · 2'],['May I help you?','PE-UHEI1-0013'],
    ['Can I help you?',undefined],['Shall I help you?',undefined]
  ]){
    const offer=analyze(english);
    assert.equal(offer.title,'Offering help');
    assert.equal(offer.choices.length,1);
    const [line]=offer.choices;
    assert.match(line.text,/^[Rr]a mbaen I Ya\?$/);
    assert.equal(line.source?.entry_id,id);
    if(!id)assert.ok(!line.source&&line.senseIds.includes('mbaen-s1'));
  }
  for(const other of ['Can you help me?','Can I help her?','Can I help you tomorrow?','Can I not help you?']){
    assert.notEqual(analyze(other).title,'Offering help');
  }
  for(const cue of ['Can','Will','Would']){
    const request=analyze(cue+' you help me?');
    assert.equal(request.title,'Asking for help');
    assert.deepEqual(Array.from(request.choices,x=>x.text),['Ra mbaen Ya I?','Ra mbaen Yako I?','Ra mbaen Yalin I?']);
    for(const line of request.choices){
      assert.ok(!line.source&&line.senseIds.includes('mbaen-s1'));
      assert.ok(!line.senseIds.includes('lianeth-s1')&&!line.senseIds.includes('nor--s2'));
    }
  }
  for(const other of ['Can you help her?','Will you help me tomorrow?','Can you not help me?','Would you help yourself?']){
    assert.notEqual(analyze(other).title,'Asking for help');
  }
  for(const [object,wording] of [['the bowl','drenvor'],['this lamp','shalkor deni'],['my toolkit','I-ka karvek'],['your book','Ya-ka lianbelrin']]){
    for(const cue of ['Can','May','Shall']){
      const choices=analyze(cue+' I carry '+object+'?').choices;
      const expected=['Ra vekaen I '+wording+'?'];
      if(cue==='Can')expected.push('Ra vekaen I '+wording+' lianeth?');
      assert.deepEqual(Array.from(choices,c=>c.text),expected);
      for(const c of choices){
        assert.ok(!c.source&&c.basis);
        assert.equal(c.senseIds.includes('lianeth-s1'),c.intent==='Check ability');
      }
    }
  }
  for(const [q,line] of [['Am I able to carry the bowl?','ra vekaen I drenvor lianeth?'],
    ['Are you two able to open the window?','ra kaxaraen Yako shalshan lianeth?'],
    ['Am I able to help you?','ra mbaen I Ya lianeth?']]){
    assert.deepEqual(Array.from(analyze(q).choices,x=>x.text),[line]);
  }
  check('Would you two help me?','Ra mbaen Yako I?');
  check('May I speak with him?','Ra aen I ser La?');
  check('I may carry the bowl.','vekaen I drenvor rethlian.');
  check('I can carry the bowl.','vekaen I drenvor lianeth.');
  check('I’m May','Aen I kelrin-ian: May.');
  check('My name is Ready','Aen I kelrin-ian: Ready.');
  for(const input of ['Can I not carry this lamp?','Can I carry my book tomorrow?','Shall I carry hope?',
    'May I carry the bowl without you?','See you tonight','I’m Exhausted','I am Here','I am Ready','I’m Fine',
    'I’m Scared','Go home yesterday','Don’t go home yesterday','I am going home yesterday','Open the door yesterday',
    'Are you singing yesterday?','See you','See you tomorrow','Love you']){
    assert.equal(analyze(input).choices.length,0,input);
  }
  for(const input of ['See you tomorrow','Love you','I’m Fine']){
    const alternatives=analyze(input).alternatives;
    assert.ok(alternatives.length&&alternatives.every(q=>analyze(q).choices.length));
  }
  for(const [q,id] of [['I need help','PE-UHEI1-0015'],['I must be helped','PE-UHEI1-0015'],
    ['Shall I help you this evening?','volume-02-scene-03 · 4'],['Will you help me this afternoon?','volume-02-scene-03 · 1'],
    ['Shall I carry all the grain?','volume-03-scene-08 · 1']]){
    assert.equal(analyze(q).choices[0].source.entry_id,id,q);
  }
  for(const q of ['Say it again','Say that again!','Repeat it','Repeat that.']){
    const forms=analyze(q).choices.filter(c=>c.address==='Ya');
    assert.deepEqual(Array.from(forms,c=>c.text),["Va kel Ya wek'aen.","Va aen Ya wek'aen."]);
    assert.deepEqual(Array.from(forms,c=>c.source.entry_id),['volume-02-scene-28 · 4','PE-CNE1-0064']);
    assert.ok(forms.every(c=>c.source.label==='Reviewed excerpt'&&!c.source.clipId));
    assert.ok(forms[0].senseIds.includes('kel-s1')&&forms[1].senseIds.includes('aen-s1'));
  }
  assert.equal(analyze('Pardon? Say it again.').choices[0].source.clipId,'PE-CNE1-0064');
  check('I see. Say it again.',"Lia'ser. Va kel Ya wek'aen.");
  for(const [q,opener,ending] of [['Say it again','Va','.'],['Can you repeat that?','Ra','?'],
    ['Will you say it again?','Ra','?'],['Please repeat it','Vael','.'],['Are you able to repeat that?','Ra',' lianeth?']]){
    const forms=analyze(q).choices;
    assert.equal(forms.length,4);
    for(const address of ['Ya','Li-Ya'])for(const verb of ['kel','aen']){
      const line=forms.find(c=>c.text===opener+' '+verb+' '+address+" wek'aen"+ending);
      assert.ok(line,q);
      assert.equal(line.address,address);
      assert.equal(line.senseIds.includes('li--s1'),address==='Li-Ya');
      assert.equal(line.senseIds.includes('lianeth-s1'),ending.includes('lianeth'));
      assert.equal(!!line.source,opener==='Va'&&address==='Ya');
      assert.ok(!line.source?.clipId);
    }
  }
  check('Please say it again, honored teacher.',"Vael aen Ya wek'aen, Liorinen.");
  check('Can you repeat that, honored guardian?', "Ra aen Li-Ya wek'aen, Li-Seren-en?");
  for(const q of ['Say it again slowly','Do not say it again','Could you repeat that?','Please repeat it tomorrow','Say it again, Commander']){
    assert.equal(analyze(q).choices.length,0,q);
  }
  for(const [input,label,form] of [
    ['I see.','Acknowledgment',"Lia'ser."],
    ['Okay.','Acknowledgment',"Lia'ser."],
    ['Got it.','Acknowledgment',"Lia'ser."],
    ['Understood.','Acknowledgment',"Lia'ser."],
    ['I understand.','Comprehension','Nemaen I.'],
    ['Yes.','Affirmation','Lia.'],
    ['I see it.','Visual perception','Shalaen I.']
  ]){
    const response=analyze(input);
    assert.equal(response.title,label,input);
    assert.ok(response.choices.some(c=>c.text===form),input);
  }
  for(const [input,id] of [['I understand.','volume-01-scene-28 · 3'],['I see it.','volume-01-scene-09 · 4']]){
    const [line]=analyze(input).choices;
    assert.equal(line.source.entry_id,id);
    assert.equal(line.source.label,'Reviewed excerpt');
    assert.ok(!line.source.clipId);
  }
  check('I don’t understand.','ver nemaen I.');
  check('I see the lamp.','shalaen I shalkor.');
  check('Pardon. I understand.','Rakel. Nemaen I.');
  check('Yes. I see it.','Lia. Shalaen I.');
  const pairs=[
    ['Who are your friends?','ra rinaen serin-ya ri?'],
    ['Who is my friend?','ra rinaen ser-ian ri?'],
    ['Who are our friends?','ra rinaen Ilin-ka serin ri?'],
    ["let's go home",'Vael var Inko an teremil.'],
    ["let's go home",'Vael var Ilin an teremil.'],
    ['Let’s not go to the market tomorrow','Vael ver var Inko an evan nor shalkinn.'],
    ['Let us play','Vael dovaen Ilin.'],
    ['Will you be my friend?','ra nor-rinaen Ya ser-ian?'],
    ['Will you be at home?','ra nor-rinaen Ya an teremil?'],
    ['I won’t be hungry tomorrow','ver nor-rinaen I emilrav nor shalkinn.'],
    ['Trust me','va seraen Ya I!'],
    ['Don’t trust him','va ver seraen Ya La!'],
    ['Who do you trust?','ra seraen Ya ri?'],
    ['Do you trust my friends?','ra seraen Ya serin-ian?'],
    ['My friend trusted me','tha-seraen ser-ian I.'],
    ['My name is Ana-María O’Neal.','Aen I kelrin-ian: Ana-María O’Neal.'],
    ["I'm Kora",'Aen I kelrin-ian: Kora.'],
    ['I am hungry','rinaen I emilrav.'],
    ['I am not hungry','ver rinaen I emilrav.'],
    ['Is my friend thirsty?','ra rinaen ser-ian drorav?'],
    ['The friend is still tired','rinaen ser felkal nethnor.'],
    ['Your name','kelrin-ya'],['My tunic','belkor-ian'],['My coat','I-ka velbelxar'],
    ['My hand','korin-ian'],['Their mouth','kelvor-oshen'],['My friend','ser-ian'],
    ['I have gone home','varath I an teremil.'],['I usually go home','varas I an teremil.'],
    ['Do not go home','va ver var an teremil!'],
    ['The child is going home with my friend','varal felka an teremil ser ser-ian.'],
    ['I will go without water','nor-var I ka dren.'],
    ['I am going to the water','varal I an dren.'],
    ['Does the friend not go to the water?','ra ver var ser an dren?'],
    ['I try to carry my book','siv I vekaen I-ka lianbelrin.'],
    ['I try to carry my book','siv vekaen I I-ka lianbelrin.'],
    ['My friend must go home','var ser-ian an teremil belshara.'],
    ['The tunic is made at home','pralaen an belkor nor-ka an teremil.'],
    ['I must be helped','mbaen an I nor-ka belshara.'],
    ['I am hungry and I am tired','rinaen I emilrav ser rinaen I felkal.'],
    ['If the child goes home, I will rest','rath var felka an teremil, nor-nethaen I.'],
    ['I give at least three coins','tal I mbetu tren shena.'],
    ['Give me at most four coins','va tal senu quen shena var I!'],
    ['2/5','del thal peth'],['Who goes home?','ra var an teremil ri?'],
    ['Where is my path?','ra rinaen shara-ian lo?'],
    ['Why didn’t you go to the shop?','ra ver tha-var Ya an eshvan zhe?'],
    ['What do we drink?','ra drenaen Inko mu?'],
    ['How far is the village from the shop?','ra rinaen theren arin thal eshvan sha?']
  ];
  for(const pair of pairs)check(...pair);
  assert.deepEqual(Array.from(analyze("Let's go home").choices,c=>c.person),['Inko','Ilin']);
  assert.equal(analyze('Will you be my friend?').choices.length,1);
  let combinations=0;
  for(const [subject,person] of [['I','I'],['my friend','ser-ian'],['the child','felka'],['we two','Inko']]){
    for(const [verb,word,obj,noun] of [['drink','drenaen','water','dren'],['carry','vekaen','the rope','zhirin'],['open','kaxaraen','the door','vorkor'],['eat','velaen','bread','morlak']]){
      for(const [aux,tense,day,time] of [['Will','nor-','tomorrow','shalkinn'],['Did','tha-','yesterday','vethkinn'],['Will','nor-','today','thalkinn']]){
        for(const neg of [true,false]){
          const input=[aux,subject,neg?'not':'',verb,obj,day].filter(Boolean).join(' ')+'?';
          check(input,'ra '+(neg?'ver ':'')+tense+word+' '+person+' '+noun+' nor '+time+'?');
          combinations++;
        }
      }
    }
  }
  for(const input of ['1/0','Let’s go home yesterday','Let’s went home','Trust me completely','Will you be my friend forever?','I will go home yesterday','I went home tomorrow','I drink water upside down',
    'My name is Baron and I am tired','Do not go away next week','I am going to the market on Monday',
    'I am not going to the market in a spaceship','I cannot drink water','I am writing my name tomorrow morning']){
    assert.equal(analyze(input).choices.length,0,input);
  }
  assert.equal(analyze('water').choices.length,1);
  assert.equal(analyze('My name is Kora').choices[0].source,undefined);
  console.log('Engine checks passed',summary,combinations+' combinations',pairs.length+' focused checks');
};
