// Chapter 1 uses one recording per sentence or change of speaker.
window.raftPlayer=(()=>{
  const get=id=>document.getElementById(id);
  const panel=get('storyPlayer'),play=get('storyPlay'),seek=get('storySeek');
  const track=get('storyTrack'),speed=get('storySpeed'),listen=get('storyListen'),sound=get('storySound');
  const chapter=raftStory[0].lines.map(([celan,english],i)=>{
    function split(text,language){
      const chunks=language==='celan'?text.match(/"[^"]+"|[^"]+/g):[text];
      return chunks.flatMap(s=>s.match(/[^.?!]+[.?!]+["]?|[^.?!]+$/g)||[])
        .map(s=>s.trim()).filter(Boolean).map((text,n)=>({
          id:language+'-'+(i+1)+'-'+(n+1),text,language,passage:i
        }));
    }
    return {celan:split(celan,'celan'),english:split(english,'english')};
  });
  let queue=[],position=0,running=false,done=false,loaded='',slow=false,revision=0,mark;
  let voice,background;
  const base=audioBase+'/stories/raft/chapter-01/';
  function wrap(i,language,formatter){
    return chapter[i][language].map(c=>'<span class="story-cue" id="cue-'+c.id+'">'+formatter(c.text)+'</span>').join(' ');
  }
  function update(follow=false){
    const cue=queue[position];
    if(!cue)return;
    play.textContent=running?'Ⅱ Pause':done?'↻ Play again':loaded?'▶ Resume':listen.checked?'▶ Listen':'▶ Read along';
    seek.max=queue.length-1;
    seek.value=position;
    const label=(cue.language==='celan'?'Celan':'English')+' · '+(position+1)+' / '+queue.length;
    seek.setAttribute('aria-valuetext',label);
    get('storyPlaying').textContent=done?'Chapter complete':label;
    mark?.classList.remove('reading');
    mark=get('cue-'+cue.id);
    if(!done&&(running||loaded||position))mark?.classList.add('reading');
    if(follow&&!listen.checked){
      const box=mark?.getBoundingClientRect?.();
      if(box&&(box.top<panel.getBoundingClientRect().bottom+12||box.bottom>window.innerHeight-30)){
        mark.scrollIntoView({block:'center'});
      }
    }
  }
  function ambience(){
    if(!running||!sound.checked){background?.pause();return}
    if(!background){
      background=new Audio(base+'dock.wav');
      background.loop=true;
      background.volume=.28;
    }
    background.play().catch(()=>{if(running)sound.checked=false});
  }
  function pause(){
    revision++;
    running=false;
    voice?.pause();background?.pause();
    update();
  }
  function fail(token){
    if(token!==revision)return;
    pause();loaded='';
    play.textContent='▶ Retry';
    get('storyPlaying').textContent='Audio unavailable. Try again or keep reading.';
  }
  function start(){
    if(panel.hidden||!queue.length)return;
    if(done){done=false;position=0;loaded=''}
    audioPlayer?.pause();resetAudioButton();
    const cue=queue[position],token=++revision;
    if(!voice)voice=new Audio();
    if(loaded!==cue.id){
      voice.pause();
      voice.src=base+cue.id+'.mp3?v=2';
      loaded=cue.id;
    }
    voice.playbackRate=slow?.8:1;
    voice.onended=()=>{
      if(token!==revision||!running)return;
      loaded='';
      if(position+1<queue.length){position++;start()}
      else{done=true;pause()}
    };
    voice.onerror=()=>fail(token);
    running=true;update(true);ambience();
    voice.play().catch(()=>fail(token));
  }
  function select(n,autoplay){
    pause();
    position=Math.max(0,Math.min(n,queue.length-1));
    loaded='';done=false;
    if(autoplay)start();else update(true);
  }
  function sequence(language,keep){
    const prior=keep&&queue[position],resume=keep&&running;
    pause();
    track.value=language;
    queue=chapter.flatMap(pair=>language==='both'?[...pair.celan,...pair.english]:pair[language]);
    let next=prior?queue.findIndex(c=>c.id===prior.id):-1;
    if(next<0&&prior)next=queue.findIndex(c=>c.passage===prior.passage);
    position=Math.max(0,next);loaded='';done=false;
    if(resume)start();else update();
  }
  function show(i){
    pause();
    panel.hidden=i!==0;
    get('storiesView').classList.toggle('listening',!panel.hidden&&!!listen.checked);
    if(!panel.hidden)sequence(track.value||'celan',false);
  }
  play.addEventListener('click',()=>running?pause():start());
  get('storyRepeat').addEventListener('click',()=>select(position,true));
  speed.addEventListener('click',()=>{
    slow=!slow;
    speed.setAttribute('aria-pressed',String(slow));
    speed.textContent=slow?'0.8×':'1×';
    if(voice)voice.playbackRate=slow?.8:1;
  });
  sound.addEventListener('change',ambience);
  listen.addEventListener('change',()=>{
    get('storiesView').classList.toggle('listening',listen.checked);
    update(!listen.checked);
    if(listen.checked)get('storiesView').scrollIntoView({block:'start'});
  });
  seek.addEventListener('change',()=>select(Number(seek.value),running));
  track.addEventListener('change',()=>sequence(track.value,true));
  window.addEventListener('pagehide',pause);
  return {show,wrap,pause,chapter,celan(){
    if(track.value!=='celan')sequence('celan',true);
  }};
})();
