// Each continuous mix has one start time per highlighted cue, in playback order.
window.raftPlayer=(()=>{
  const get=id=>document.getElementById(id);
  const panel=get('storyPlayer'),play=get('storyPlay'),seek=get('storySeek');
  const track=get('storyTrack'),speed=get('storySpeed'),listen=get('storyListen'),sound=get('storySound');
  function split(text, language, passage, joinAttributions = false) {
    const chunks = language === 'celan' ? text.match(/"[^"]+"|[^"]+/g) : [text];
    const sentences = chunks.flatMap(chunk => chunk.match(/[^.?!]+[.?!]+["]?|[^.?!]+$/g) || [])
      .map(sentence => sentence.trim()).filter(Boolean);
    const segments = [];
    const attribution = /^(?:he|she|they|\p{Lu}\p{L}+) (?:said|asked|called|joked)\.$/u;
    for (const sentence of sentences) {
      const last = segments.length - 1;
      // Nicola reads a quoted question or exclamation and its attribution together.
      const attribution = /^(?:he|she|they|\p{Lu}\p{L}+) (?:said|asked|called|joked)\.$/u;
      if (joinAttributions && /[?!]"$/.test(segments[last]) && attribution.test(sentence)) {
        segments[last] += ' ' + sentence;
      } else {
        segments.push(sentence);
      }
    }
    return segments.map((text, i) => ({id: language + '-' + (passage + 1) + '-' + (i + 1), text, language, passage}));
  }
  let queue=[],position=0,running=false,done=false,loaded='',slow=false,revision=0,mark;
  let voice,background,mode;
  const timings = [
    {
      celan: [
        0.0, 4.24, 7.69, 12.66, 14.61, 16.32, 17.62, 20.51, 21.29, 22.62, 25.45, 29.41,
        35.12, 41.85, 44.3, 45.69, 49.71, 52.09, 54.78, 57.0, 59.31, 60.84, 61.85, 64.49,
        67.48, 68.62, 69.95, 72.6, 77.01
      ],
      english: [
        0.0, 4.39, 9.35, 11.74, 14.04, 15.92, 17.57, 20.51, 24.65, 29.26, 31.27, 32.48,
        36.25, 38.56, 40.08, 41.81, 43.47, 44.99, 46.26, 48.18, 49.73, 51.86, 53.09, 56.32
      ],
      both: [
        0.0, 4.24, 7.69, 12.66, 14.83, 19.22, 24.4, 26.11, 27.41, 30.52, 32.91, 35.43,
        36.21, 37.54, 40.37, 44.55, 46.43, 48.08, 51.24, 56.95, 63.9, 68.04, 72.87, 75.32,
        76.71, 80.95, 82.96, 84.17, 88.16, 90.54, 93.23, 95.45, 97.98, 100.29, 101.81, 103.54,
        105.42, 106.95, 107.96, 110.6, 113.81, 115.33, 116.6, 118.52, 120.29, 121.43, 122.76, 125.41,
        129.82, 134.4, 136.53, 137.76, 140.99
      ]
    },
    {
      celan: [
        0.0, 4.51, 8.11, 9.71, 10.84, 12.18, 16.61, 19.78, 22.85, 27.62, 29.34, 30.69,
        32.85, 35.04, 39.54, 41.86, 43.28, 48.2, 49.03, 50.31, 52.15, 54.16, 54.88, 56.71,
        59.18, 65.38, 67.56, 68.93
      ],
      english: [
        0.0, 3.97, 8.14, 10.21, 13.79, 16.19, 19.29, 23.29, 25.1, 26.86, 28.67, 32.51,
        35.72, 39.74, 41.57, 43.22, 45.08, 46.24, 48.0, 49.7, 52.08, 55.16, 57.72
      ],
      both: [
        0.0, 4.51, 8.11, 9.93, 13.9, 18.29, 19.42, 20.76, 25.19, 28.58, 30.65, 34.23,
        36.85, 39.92, 44.91, 48.01, 52.23, 53.95, 55.3, 57.46, 59.87, 61.68, 63.44, 65.47,
        69.97, 72.29, 73.93, 77.77, 81.2, 86.12, 86.95, 88.23, 90.29, 94.31, 96.14, 98.01,
        100.02, 100.74, 102.57, 105.26, 107.12, 108.28, 110.04, 111.96, 118.16, 120.34, 121.71, 124.04,
        126.42, 129.5, 132.06
      ]
    },
    {
      celan: [
        0.0, 4.58, 8.53, 10.62, 12.06, 16.92, 19.3, 23.3, 25.05, 27.4, 28.77, 31.69,
        32.59, 36.1, 38.2, 40.91, 46.4, 49.53, 50.8, 54.71, 60.71, 63.59, 65.6
      ],
      english: [
        0.0, 4.03, 7.24, 10.18, 13.32, 15.73, 19.21, 21.09, 23.64, 25.09, 26.98, 28.64,
        30.27, 32.56, 36.16, 39.19, 41.73, 46.09, 49.45
      ],
      both: [
        0.0, 4.58, 8.75, 12.78, 16.21, 18.3, 19.74, 24.82, 27.76, 31.12, 33.5, 37.5,
        39.47, 41.88, 45.36, 47.46, 49.81, 51.18, 54.32, 56.87, 58.54, 59.44, 62.95, 65.27,
        67.16, 68.82, 70.67, 73.38, 79.09, 81.38, 85.2, 88.33, 89.6, 93.73, 96.76, 99.52,
        105.52, 108.4, 110.41, 114.01, 118.37, 121.73
      ]
    },
    {
      celan: [
        0.0, 3.25, 6.56, 12.72, 15.55, 18.15, 19.58, 22.69, 25.55, 27.46, 28.81, 31.63,
        34.68, 37.57, 43.58, 45.3, 46.65, 49.86, 55.1, 60.01, 64.06, 65.77, 67.21, 70.6
      ],
      english: [
        0.0, 4.47, 8.6, 11.04, 14.04, 16.59, 18.99, 22.34, 24.09, 28.59, 33.83, 36.97,
        39.79, 43.84, 48.14, 52.2, 54.47, 57.43, 60.36
      ],
      both: [
        0.0, 3.25, 6.56, 12.94, 17.41, 21.76, 24.59, 27.19, 28.62, 31.95, 34.39, 37.39,
        40.16, 43.02, 44.93, 46.28, 49.32, 51.72, 55.07, 57.04, 60.09, 62.98, 69.21, 73.71,
        79.17, 80.89, 82.24, 85.67, 88.81, 91.85, 97.09, 102.22, 106.27, 110.79, 114.84, 116.55,
        117.99, 121.6, 125.66, 127.93, 131.11, 137.85, 140.78
      ]
    },
    {
      celan: [
        0.0, 3.1, 5.78, 7.14, 9.96, 13.92, 20.44, 22.72, 29.0, 35.6, 37.15, 38.91,
        41.8, 42.66, 43.96, 46.91, 49.57, 53.5, 54.86, 58.8, 60.02
      ],
      english: [
        0.0, 2.75, 4.97, 6.57, 9.4, 14.77, 16.82, 21.16, 23.92, 26.67, 29.68, 32.23,
        34.32, 36.41, 38.74, 42.57, 45.25, 47.44
      ],
      both: [
        0.0, 3.1, 5.78, 7.14, 10.18, 12.93, 15.15, 16.97, 20.93, 27.67, 30.5, 36.09,
        38.37, 44.87, 46.92, 51.48, 58.3, 61.06, 64.03, 65.58, 67.34, 70.45, 73.46, 76.23,
        77.09, 78.39, 81.34, 84.22, 86.31, 88.4, 90.95, 94.88, 96.24, 100.4, 104.23, 107.13,
        108.35, 112.38, 114.57
      ]
    }
  ];
  const chapters = timings.map((starts, index) => ({
    index, starts,
    base: audioBase + '/stories/raft/chapter-' + String(index + 1).padStart(2, '0') + '/',
    passages: raftStory[index].lines.map(([celan, english], passage) => ({
      celan: split(celan, 'celan', passage),
      english: split(english, 'english', passage, index > 0)
    }))
  }));
  const hasAudio = index => !!chapters[index];
  let chapter;
  const cueId=(index,cue)=>'raft-'+index+'-cue-'+cue.id;
  function wrap(index,i,language,formatter){
    return chapters[index].passages[i][language].map(c=>'<span class="story-cue" id="'+cueId(index,c)+'">'+formatter(c.text)+'</span>').join(' ');
  }
  function update(follow=false){
    const cue=queue[position];
    if(!cue)return;
    play.textContent=running?'Ⅱ Pause':done?'↻ Play again':loaded?'▶ Resume':listen.checked?'▶ Listen':'▶ Read along';
    seek.max=queue.length-1;
    seek.value=position;
    const label=(cue.language==='celan'?'Celan':'English')+' · '+(position+1)+' / '+queue.length;
    seek.setAttribute('aria-valuetext',label);
    get('storyPlaying').textContent=done?'Story complete':label;
    mark?.classList.remove('reading');
    mark=get(cueId(chapter.index,cue));
    if(!done&&(running||loaded||position))mark?.classList.add('reading');
    if(follow&&!listen.checked){
      const box=mark?.getBoundingClientRect?.();
      if(box&&(box.top<panel.getBoundingClientRect().bottom+12||box.bottom>window.innerHeight-30)){
        mark.scrollIntoView({block:'center'});
      }
    }
  }
  function ambience(){
    if(!running||chapter!==chapters[0]||!sound.checked){background?.pause();return}
    if(!background){
      background=new Audio(chapter.base+'dock.wav');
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
    const times=chapter.starts[mode];
    const src=chapter.base+mode+'.m4a?v=3';
    if(loaded!==cue.id){
      voice.pause();
      if(voice.error||voice.getAttribute('src')!==src)voice.src=src;
      voice.currentTime=times[position];
      loaded=cue.id;
    }
    voice.playbackRate=slow?.8:1;
    voice.ontimeupdate=()=>{
      if(token!==revision||!running||voice.seeking)return;
      const previous=position;
      while(position+1<queue.length && voice.currentTime>=times[position+1])position++;
      if(position!==previous){
        loaded=queue[position].id;
        update(true);
      }
    };
    voice.onended=()=>{
      if(token!==revision||!running)return;
      const next=chapter.index+1;
      if(hasAudio(next)){
        show(next);
        start();
        return;
      }
      position=queue.length-1;
      loaded='';done=true;pause();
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
    if(!chapter)return;
    const prior=keep&&queue[position],resume=keep&&running;
    pause();
    mode=language;track.value=language;
    queue=chapter.passages.flatMap(pair=>language==='both'?[...pair.celan,...pair.english]:pair[language]);
    let next=prior?queue.findIndex(c=>c.id===prior.id):-1;
    if(next<0&&prior)next=queue.findIndex(c=>c.passage===prior.passage);
    position=Math.max(0,next);loaded='';done=false;
    if(resume)start();else update();
  }
  function show(i){
    pause();
    mark?.classList.remove('reading');
    mark=undefined;
    chapter=chapters[i];
    queue=[];
    panel.hidden=!chapter;
    get('storySoundOption').hidden=i!==0;
    get('storiesView').classList.toggle('listening',!panel.hidden&&!!listen.checked);
    if(!panel.hidden){
      sequence(track.value||'celan',false);
      window.raftPlayer.onChapter?.(i);
    }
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
    window.raftPlayer.onChapter?.(chapter.index);
    update(!listen.checked);
    if(listen.checked)get('storiesView').scrollIntoView({block:'start'});
  });
  seek.addEventListener('change',()=>select(Number(seek.value),running));
  track.addEventListener('change',()=>sequence(track.value,true));
  window.addEventListener('pagehide',pause);
  return {show,wrap,pause,chapters,hasAudio,split,get playing(){return running},celan(){
    if(track.value!=='celan')sequence('celan',true);
  }};
})();
