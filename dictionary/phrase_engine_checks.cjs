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
