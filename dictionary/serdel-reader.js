(() => {
  const root=document.getElementById("storiesView"), prior=window.CelanStories;
  const $=id=>document.getElementById(id), data=window.serdelStory;
  const storageKey="celan.serdel.reader.v1";
  let memory={};
  try{memory=JSON.parse(localStorage.getItem(storageKey))||{}}catch{}
  let active=false,chapter=Number.isInteger(memory.chapter)?Math.max(0,Math.min(4,memory.chapter)):0,mode=memory.mode||"book",currentWord,saved=new Set(memory.words||[]);
  let manifest=window.serdelAudio||[],queue=[],position=0,playing=false,token=0,audio,loadedCue,loadedPath,finished=false,markedSections=[];
  // Use Story 1's sentence and dialogue-turn boundaries. Recording files may
  // contain several such sections, located here using their saved word timings.
  function sectionCues(cue,chapter){
    let normalized="",offsets=[];
    for(const token of cue.text.matchAll(/\s+|[^\s]/g)){
      normalized+=/\s/.test(token[0])?" ":token[0].replace(/[“”]/g,'"');
      offsets.push(token.index);
    }
    const parts=window.raftPlayer.split(normalized,cue.language,cue.passage,cue.language==="english"&&chapter>0);
    let cursor=0;
    return parts.map((part,n)=>{
      const at=normalized.indexOf(part.text,cursor);
      if(at<0)throw new Error("Story section does not match its recording: "+cue.id);
      const from=offsets[at],to=offsets[at+part.text.length]??cue.text.length;
      const word=cue.words?.find(w=>w.to>from);
      cursor=at+part.text.length;
      return {...cue,id:cue.id+"-s"+n,parentId:cue.id,text:cue.text.slice(from,to).trimEnd(),start:n?(word?.start??cue.start):cue.start};
    });
  }
  manifest=manifest.map((chapter,i)=>({...chapter,tracks:Object.fromEntries(Object.entries(chapter.tracks).map(([lang,track])=>[lang,{...track,cues:track.cues.flatMap(cue=>sectionCues(cue,i))}]))}));
  const chooser=document.createElement("div");
  chooser.className="story-choose";
  chooser.setAttribute("role","navigation");
  chooser.setAttribute("aria-label","Choose a story");
  const cardArt=(svg,prefix)=>svg.replace(/id="([^"]+)"/g,(_,id)=>'id="'+prefix+id+'"').replace(/url\(#([^)]+)\)/g,(_,id)=>'url(#'+prefix+id+')');
  chooser.innerHTML='<p class="story-choose-heading">Your stories</p>'+[
    {id:"chooseRaft",title:"Kinnshara ser Mahrpral",english:"A Day’s Journey with the Raft",art:cardArt(raftArt.landscape(0),"choose-raft-")},
    {id:"chooseSerdel",title:data.title,english:data.englishTitle,art:cardArt(serdelArt.landscape(0),"choose-serdel-")}
  ].map(c=>`<button type="button" id="${c.id}" class="story-choice" aria-pressed="false">
    <span class="story-choice-art">${c.art}</span>
    <span class="story-choice-copy"><strong lang="x-celan">${c.title}</strong><span>${c.english}</span><small class="story-choice-current">Reading now</small><small class="story-choice-open">Open story →</small></span>
    </button>`).join("");
  root.prepend(chooser);
  const shell=document.createElement("div");
  shell.className="serdel-shell";shell.hidden=true;
  const {scenes,landscape,portrait}=serdelArt;
  function banner(i,title,subtitle){
    const tag=i?'h4':'h3';
    return `<header class="story-cover si-cover" style="--scene:${scenes[i][1]}">
      <div class="si-art">${landscape(i)}</div>
      <div class="story-titles">
        ${i?`<small>Chapter 0${i+1}</small>`:''}
        <${tag} id="${i?'siHeading'+i:'siTitle'}" tabindex="-1">${escapeMarkup(title)}</${tag}>
        <p>${escapeMarkup(subtitle)}</p>
      </div></header>`;
  }
  const modes={book:"Storybook",parallel:"Parallel",immersion:"Immersion"};
  shell.innerHTML=`
    ${banner(0,data.title,data.englishTitle)}
    <nav class="si-rail" aria-label="Serdel Inko chapters">
      ${data.chapters.map((c,i)=>`<button type="button" data-si-chapter="${i}" style="--scene:${scenes[i][1]}" aria-label="Chapter ${i+1} · ${c.title}">
        <span class="story-chapter-number">0${i+1}</span>${scenes[i][0]}</button>`).join("")}
    </nav>
    <div class="si-toolbar story-tools">
      <label class="si-jump"><strong id="siProgress"></strong>
        <select id="siJump" aria-label="Jump to chapter">${data.chapters.map((c,i)=>`<option value="${i}">${i+1} · ${c.title}</option>`).join('')}</select>
      </label>
      <div class="si-modes" role="group" aria-label="Reading mode">
        ${Object.entries(modes).map(([id,name])=>`<button type="button" data-si-mode="${id}">${name}</button>`).join("")}
      </div>
      <button id="siWords" type="button">Saved words</button>
    </div>
    <div class="si-audio" id="siAudio" hidden>
      <div class="story-transport">
        <button id="siPlay" type="button" disabled>▶ Read along</button>
        <button id="siReplay" type="button" disabled>↺ Replay</button>
        <button id="siSpeed" type="button" aria-pressed="false">1×</button>
        <select id="siTrack" aria-label="Narration language"><option value="celan">Celan</option><option value="english">English</option><option value="both">Celan then English</option></select>
      </div>
      <div class="story-options"><label class="si-audio-jump"><select id="siAudioJump" aria-label="Narration chapter">${data.chapters.map((c,i)=>`<option value="${i}">${i+1} · ${c.title}</option>`).join('')}</select></label><label><input id="siFollow" type="checkbox" checked> Follow narration</label><span id="siAudioStatus" role="status"></span></div>
      <input id="siSeek" type="range" min="0" max="0" value="0" step="1" aria-label="Narration line">
    </div>
    <div id="siChapters"></div>
    <footer class="si-end"><p>Serdel Inko</p><span>Between the Two of Us</span>
      <button type="button" id="siTop">Back to the beginning ↑</button>
    </footer>`;
  root.append(shell);
  function remember(){
    $("siWords").textContent="Saved words · "+saved.size;
    memory={...memory,chapter,mode,words:[...saved]};
    try{localStorage.setItem(storageKey,JSON.stringify(memory))}catch{}
  }
  function entry(word){
    const key=normalizeHeadword(word),base=key.replace(/^(tha|nor)-/,"").replace(/-(ian|oshen|ya|ka)$/,"");
    return appHeadwords.get(key)||appHeadwords.get(base)||(base.endsWith("in")?appHeadwords.get(base.slice(0,-2)):null)||(base.endsWith("n")?appHeadwords.get(base.slice(0,-1)):null);
  }
  function linked(s){
    return s.split(/(\s+)/).map(chunk=>{
      const parts=chunk.split(/([a-zA-Z]+(?:['’-][a-zA-Z]+)*)/);
      const html=parts.map((t,i)=>i%2&&entry(t)?'<button type="button" class="si-word" aria-haspopup="dialog">'+escapeMarkup(t)+'</button>':escapeMarkup(t)).join("");
      return parts.length===3&&(parts[0]||parts[2])?'<span class="story-word-with-punctuation">'+html+'</span>':html;
    }).join("");
  }
  const cueParts=new Map();
  function timedParagraphs(source,language,i,j){
    const formatter=language==="celan"?linked:escapeMarkup;
    const cues=manifest[i]?.tracks?.[language]?.cues.filter(c=>c.passage===j)||[];
    const ranges=[];let cursor=0;
    for(const cue of cues){
      const at=source.indexOf(cue.text,cursor);
      if(at<0)continue;
      ranges.push({from:at,to:at+cue.text.length,id:cue.id});
      cueParts.set(cue.id,[]);cursor=at+cue.text.length;
    }
    let offset=0;
    return source.split("\n\n").map((text,k)=>{
      let html="",end=0;
      for(const range of ranges){
        const from=Math.max(0,range.from-offset),to=Math.min(text.length,range.to-offset);
        if(to<=from)continue;
        const id="siCue-"+range.id+"-"+k;
        cueParts.get(range.id).push(id);
        html+=formatter(text.slice(end,from))+'<span class="story-cue" id="'+id+'">'+formatter(text.slice(from,to))+'</span>';
        end=to;
      }
      html+=formatter(text.slice(end));offset+=text.length+2;return html;
    });
  }
  // One speaker per paragraph, indexed within the original paired audio passages.
  // Periods keep narration and the tree's echoes unlabelled. M is the child's letter.
  const speakers=[
    ["TC.TCT","..",".C.","..SC","...CT",".S",".S..","LS.L"],
    ["T.SL","MMM","M",".SLS","TSL",".SL","SLSL","L.S."],
    ["..T","P.","TLT",".TL","TLTL",".TL.","L.T","LTLT."],
    ["..LT","LT.L",".TLT","LTLT",".LTL","TL.","TL.L",".L.T"],
    [".TS",".TS",".T.",".TST","..LT",".TLTL","T..","TL.L."]
  ];
  function passage([ce,en],i,j){
    const english=timedParagraphs(en,"english",i,j),celan=timedParagraphs(ce,"celan",i,j),roles=speakers[i][j];
    const rows=ce.split("\n\n").map((text,k)=>{
      const key=roles[k];
      const voice=key==="M"||key==="."?'':portrait(key);
      return `<div class="si-line${voice?' si-dialogue':''}">${voice}
        <p class="si-celan story-celan" lang="x-celan">${celan[k]}</p>
        <p class="si-english" lang="en">${english[k]}</p>
      </div>`;
    }).join('');
    return `<article class="si-passage" id="siPassage${i}-${j}" data-si-passage="${i}:${j}">${roles[0]==='M'?`<div class="si-letter">${j===1?'<strong>From Mechuma</strong>':''}${rows}</div>`:rows}</article>`;
  }
  const chapters=$("siChapters");
  let rendered=false;
  function renderChapters(){
    chapters.innerHTML=data.chapters.map((c,i)=>`
      <section class="si-chapter" id="siChapter${i}" data-si-section="${i}" style="--scene:${scenes[i][1]}" aria-labelledby="siHeading${i}">
        ${i?banner(i,c.celanTitle,c.title):`<header class="si-opening">
          <h4 tabindex="-1" id="siHeading0">${c.celanTitle} <span>${c.title}</span></h4>
          <button id="siBegin" type="button" hidden>Continue reading ↓</button>
          <p class="story-hint">Tap a Celan word to hear it and explore its meaning.</p></header>`}
        ${c.lines.map((pair,j)=>passage(pair,i,j)).join('')}
      </section>`).join("");
    rendered=true;
  }

  function markChapter(i){
    chapter=i;
    $("siJump").value=String(i);
    $("siAudioJump").value=String(i);
    shell.querySelectorAll("[data-si-chapter]").forEach(b=>b.setAttribute("aria-current",Number(b.dataset.siChapter)===i?"location":"false"));
    $("siProgress").textContent="Chapter "+(i+1)+" / 5";
    remember();
  }
  function jump(i){
    pause();
    const next=queue.findIndex(c=>c.chapter===i);
    if(next>=0)position=next;
    loadedCue=undefined;finished=false;
    memory.passage=0;
    markChapter(i);
    $("siBegin").hidden=true;
    (i?$("siChapter"+i):root).scrollIntoView({block:"start"});
    $(i?"siHeading"+i:"siTitle").focus({preventScroll:true});
  }
  shell.querySelectorAll("[data-si-chapter]").forEach(b=>b.addEventListener("click",()=>window.celanNavigate(()=>jump(Number(b.dataset.siChapter)))));
  $("siJump").onchange=()=>window.celanNavigate(()=>jump(Number($("siJump").value)));
  // Track a reading line just below the toolbar, including when a chapter banner is visible.
  let tracking=false;
  function trackPosition(){
    tracking=false;
    if(!active||root.classList.contains("hidden")||playing||$("storyGloss").open)return;
    const audioBottom=$("siAudio").hidden?0:$("siAudio").getBoundingClientRect().bottom;
    const line=Math.max(audioBottom+32,140,window.innerHeight*.28);
    const headings=shell.querySelectorAll("[data-si-section]");
    if(!headings.length||headings[0].getBoundingClientRect().top>line)return;
    let c=0,p=0;
    for(const heading of headings)if(heading.getBoundingClientRect().top<=line)c=Number(heading.dataset.siSection);
    for(const el of headings[c].querySelectorAll("[data-si-passage]")){
      if(el.getBoundingClientRect().top>line)break;
      p=Number(el.dataset.siPassage.split(":")[1]);
    }
    if(chapter!==c||memory.passage!==p){
      const next=queue.findIndex(cue=>cue.chapter===c&&cue.passage===p);
      if(next>=0){position=next;loadedCue=undefined;finished=false}
      memory.passage=p;markChapter(c);
    }
  }
  window.addEventListener("scroll",()=>{
    if(active&&!tracking){tracking=true;window.requestAnimationFrame(trackPosition)}
  },{passive:true});
  function readingMode(m){
    mode=["book","parallel","immersion"].includes(m)?m:"book";
    shell.dataset.mode=mode;
    if(mode==="immersion"&&$("siTrack").value!=="celan"){$("siTrack").value="celan";buildQueue()}
    shell.querySelectorAll("[data-si-mode]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.siMode===mode)));
    remember();
  }
  shell.querySelectorAll("[data-si-mode]").forEach(b=>b.addEventListener("click",()=>{
    const edge=shell.querySelector(".si-toolbar").getBoundingClientRect().bottom;
    const anchor=Array.from(chapters.querySelectorAll("header,.si-line")).find(el=>el.getBoundingClientRect().bottom>edge);
    const before=anchor?.getBoundingClientRect().top;
    readingMode(b.dataset.siMode);
    if(!anchor)return;
    const align=()=>window.scrollBy(0,anchor.getBoundingClientRect().top-before);
    align();
    // Mobile browsers can reflow the preceding text again as focus settles.
    window.requestAnimationFrame(()=>{if(active&&mode===b.dataset.siMode)align()});
  }));
  let showingSaved=false;
  function showWord(group){
    if(!group)return;
    pause();window.raftPlayer.pause();showingSaved=false;currentWord=group.id;
    $("storyTerm").textContent=group.term;
    $("storyMeanings").innerHTML='<div class="story-sound">'+audioButton(audioCatalog.headwords[group.id],group.term)+escapeMarkup(group.pronunciation||"")+'</div>'+displayUses(group).map(s=>'<p>'+escapeMarkup(s.meaning)+'</p>').join("");
    attachAudioButtons($("storyMeanings"));
    $("storySave").hidden=false;$("storySave").textContent=saved.has(currentWord)?"Remove from saved words":"Save word";
    if(!$("storyGloss").open)$("storyGloss").showModal();
  }
  chapters.addEventListener("click",e=>{const b=e.target.closest(".si-word");if(b)window.celanNavigate(()=>showWord(entry(b.textContent)))});
  $("storySave").addEventListener("click",()=>{
    if(!active||!currentWord)return;
    if(saved.has(currentWord))saved.delete(currentWord);else saved.add(currentWord);
    $("storySave").textContent=saved.has(currentWord)?"Remove from saved words":"Save word";remember();
  });
  $("siWords").addEventListener("click",()=>window.celanNavigate(showSaved));
  function showSaved(){
    pause();showingSaved=true;$("storyTerm").textContent="Saved words";$("storySave").hidden=true;
    $("storyMeanings").replaceChildren();
    if(!saved.size)$("storyMeanings").textContent="Tap a word in the story to save it here.";
    for(const id of saved){const group=appHeadwords.get(id);if(!group)continue;const b=document.createElement("button");b.type="button";b.textContent=group.term;b.onclick=()=>window.celanNavigate(()=>showWord(group));$("storyMeanings").append(b)}
    if(!$("storyGloss").open)$("storyGloss").showModal();
  }
  function pause(){token++;playing=false;audio?.pause();$("siPlay").textContent=finished?"↻ Play again":loadedCue?"▶ Resume":"▶ Read along"}
  function buildQueue(){
    const prior=queue[position];
    markedSections.forEach(el=>el.classList.remove("reading"));markedSections=[];
    pause();const track=$("siTrack").value||"celan";$("siTrack").value=track;
    queue=manifest.flatMap((c,i)=>(c.tracks?.[track]?.cues||[]).map(cue=>({...cue,chapter:i,path:c.tracks[track].path})));
    let next=prior?queue.findIndex(c=>c.id===prior.id):-1;
    if(next<0)next=queue.findIndex(c=>c.chapter===(prior?.chapter??chapter)&&c.passage===(prior?.passage??0));
    position=Math.max(0,next);loadedCue=undefined;finished=false;
    $("siAudio").hidden=!queue.length;shell.classList.toggle("si-has-audio",!!queue.length);
    $("siPlay").disabled=!queue.length;$("siReplay").disabled=!queue.length;
    $("siSeek").max=Math.max(0,queue.length-1);$("siSeek").value=position;
    $("siAudioStatus").textContent=queue.length?"Choose a language and listen.":"Narration in preparation";
  }

  function paintSection(follow){
    const cue=queue[position];if(!cue)return;
    markedSections.forEach(el=>el.classList.remove("reading"));
    markedSections=(cueParts.get(cue.id)||[]).map(id=>$(id)).filter(Boolean);
    markedSections.forEach(el=>el.classList.add("reading"));
    if(follow&&$("siFollow").checked){
      const el=markedSections[0],box=el?.getBoundingClientRect?.(),bar=$("siAudio").getBoundingClientRect?.();
      if(box&&bar&&(box.top<bar.bottom+12||box.bottom>window.innerHeight-30))el.scrollIntoView({block:"center"});
    }
  }
  function highlight(follow){
    const cue=queue[position];if(!cue)return;

    memory.passage=cue.passage;markChapter(cue.chapter);
    $("siAudioStatus").textContent=(cue.language==="celan"?"Celan":"English")+" · "+(position+1)+" / "+queue.length;
    $("siSeek").value=position;
    $("siSeek").setAttribute("aria-valuetext",$("siAudioStatus").textContent);
    paintSection(follow);
  }

  async function play(){
    if(!active||!queue.length)return;
    if(finished){position=0;finished=false;loadedCue=undefined}
    const cue=queue[position],version=++token;
    audioPlayer?.pause();resetAudioButton();
    if(!audio)audio=new Audio();
    if(loadedPath!==cue.path){audio.src=cue.path;loadedPath=cue.path;loadedCue=undefined}
    if(loadedCue!==cue.id)audio.currentTime=cue.start;
    loadedCue=cue.id;audio.playbackRate=$("siSpeed").getAttribute("aria-pressed")==="true"?.8:1;
    audio.ontimeupdate=()=>{
      if(version!==token||!playing||audio.seeking)return;
      const before=position;
      while(position+1<queue.length&&queue[position+1].chapter===cue.chapter&&audio.currentTime>=queue[position+1].start)position++;
      if(before!==position){loadedCue=queue[position].id;highlight(true)}
    };
    audio.onended=()=>{
      if(version!==token||!active||!playing)return;
      const next=queue.findIndex(c=>c.chapter>cue.chapter);
      if(next>=0){position=next;loadedCue=undefined;play()}
      else {finished=true;pause();$("siAudioStatus").textContent="Story complete"}
    };
    audio.onerror=()=>{if(version===token){pause();loadedCue=undefined;$("siAudioStatus").textContent="Audio unavailable. Tap Play to try again."}};
    playing=true;$("siPlay").textContent="Ⅱ Pause";highlight(true);
    try{await audio.play()}catch{if(version===token){pause();$("siAudioStatus").textContent="Playback paused. Tap Play to try again."}}
  }
  $("siPlay").onclick=()=>{if(playing)pause();else play()};
  $("siReplay").onclick=()=>{pause();finished=false;loadedCue=undefined;play()};
  $("siTrack").onchange=()=>{const resume=playing;if(mode==="immersion"&&$("siTrack").value!=="celan")readingMode("book");buildQueue();if(resume)play()};
  $("siSeek").onchange=()=>{const resume=playing;pause();position=Number($("siSeek").value);loadedCue=undefined;finished=false;if(resume)play();else highlight(true)};
  $("siAudioJump").onchange=()=>window.celanNavigate(()=>jump(Number($("siAudioJump").value)));
  $("siSpeed").onclick=()=>{const slow=$("siSpeed").getAttribute("aria-pressed")!=="true";$("siSpeed").setAttribute("aria-pressed",String(slow));$("siSpeed").textContent=slow?"0.8×":"1×";if(audio)audio.playbackRate=slow?.8:1};
  $("siTop").onclick=()=>window.celanNavigate(()=>jump(0));
  const oldPause=window.raftPlayer.pause;window.raftPlayer.pause=()=>{oldPause();pause()};
  function activate(next){
    pause();oldPause();active=next;
    root.classList.toggle("serdel-active",active);shell.hidden=!active;
    $("chooseRaft").setAttribute("aria-pressed",String(!active));
    $("chooseSerdel").setAttribute("aria-pressed",String(active));
    root.setAttribute("aria-labelledby",active?"siTitle":"storyTitle");
    try{localStorage.setItem("celan.story.selected",active?data.id:"raft")}catch{}
    if(active&&!rendered)renderChapters();
    remember();
  }
  function chooseStory(next){
    if(active===next)return;
    window.celanNavigate(()=>{
      activate(next);
      if(active){
        readingMode(mode);markChapter(chapter);showResume();
        const nextCue=queue.findIndex(c=>c.chapter===chapter&&c.passage===(memory.passage||0));
        if(nextCue>=0)position=nextCue;loadedCue=undefined;finished=false;
      }else prior.open({scrollY:0});
      root.scrollIntoView({block:"start"});
    });
  }
  $("chooseRaft").onclick=()=>chooseStory(false);
  $("chooseSerdel").onclick=()=>chooseStory(true);
  function showResume(){
    const c=chapter, p=memory.passage||0;
    $("siBegin").hidden=!(c||p);
    $("siBegin").textContent="Continue · Chapter "+(c+1)+" ↓";
    $("siBegin").onclick=()=>window.celanNavigate(()=>{
      memory.passage=p;
      markChapter(c);
      $("siPassage"+c+"-"+p)?.scrollIntoView({block:"start"});
    });
  }
  window.CelanStories={
    open(page={}){
      let chosen=false;try{chosen=localStorage.getItem("celan.story.selected")===data.id}catch{}
      const requested=String(page.key||"").startsWith(data.id+":");
      activate(requested||(!page.key&&chosen));
      if(!active){prior.open(page);return}
      const index=Number(String(page.key||"").split(":")[1])-1;
      if(requested&&data.chapters[index]){
        if(chapter!==index)memory.passage=0;
        chapter=index;
      }
      readingMode(page.storyMode||mode);markChapter(chapter);showResume();
      const next=queue.findIndex(c=>c.chapter===chapter&&c.passage===(memory.passage||0));
      if(next>=0)position=next;loadedCue=undefined;finished=false;
      if(requested&&chapter&&page.scrollY==null)window.requestAnimationFrame(()=>{
        if(active)$("siChapter"+chapter).scrollIntoView({block:"start"});
      });
      if(page.gloss===":saved")showSaved();else if(page.gloss)showWord(appHeadwords.get(page.gloss));
    },
    snapshot(){return active?{key:data.id+":"+(chapter+1),storyMode:mode,gloss:$("storyGloss").open?(showingSaved?":saved":currentWord):null}:prior.snapshot()}
  };
  readingMode(mode);buildQueue();
  window.addEventListener("pagehide",pause);
})();
