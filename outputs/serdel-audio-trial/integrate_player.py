from pathlib import Path
p=Path('dictionary/serdel-reader.js');s=p.read_text()
s=s.replace('playing=false,token=0,audio;', 'playing=false,token=0,audio,loadedCue,loadedPath,finished=false;')
s=s.replace('disabled>▶ Listen','disabled>▶ Read along')
s=s.replace('<div class="story-options"><label><input id="siFollow" type="checkbox"> Follow narration</label><span id="siAudioStatus" role="status"></span></div>', '''<div class="story-options"><label class="si-audio-jump"><select id="siAudioJump" aria-label="Narration chapter">${data.chapters.map((c,i)=>`<option value="${i}">${i+1} · ${c.title}</option>`).join('')}</select></label><label><input id="siFollow" type="checkbox" checked> Follow narration</label><span id="siAudioStatus" role="status"></span></div>
      <input id="siSeek" type="range" min="0" max="0" value="0" step="1" aria-label="Narration line">''')
s=s.replace('$("siJump").value=String(i);','$("siJump").value=String(i);\n    $("siAudioJump").value=String(i);')
s=s.replace('if(next>=0)position=next;', 'if(next>=0)position=next;\n    loadedCue=undefined;finished=false;')
s=s.replace('    if(chapter!==c||memory.passage!==p){memory.passage=p;markChapter(c)}','''    if(chapter!==c||memory.passage!==p){
      const next=queue.findIndex(cue=>cue.chapter===c&&cue.passage===p);
      if(next>=0){position=next;loadedCue=undefined;finished=false}
      memory.passage=p;markChapter(c);
    }''')
a=s.index('  function pause(){');b=s.index('  $("siTop").onclick',a)
s=s[:a]+'''  function pause(){token++;playing=false;audio?.pause();$("siPlay").textContent=finished?"↻ Play again":loadedCue?"▶ Resume":"▶ Read along"}
  function buildQueue(){
    const prior=queue[position];
    pause();const track=$("siTrack").value;
    queue=manifest.flatMap((c,i)=>(c.tracks?.[track]?.cues||[]).map(cue=>({...cue,chapter:i,path:c.tracks[track].path})));
    let next=prior?queue.findIndex(c=>c.id===prior.id):-1;
    if(next<0)next=queue.findIndex(c=>c.chapter===(prior?.chapter??chapter)&&c.passage===(prior?.passage??0));
    position=Math.max(0,next);loadedCue=undefined;finished=false;
    $("siAudio").hidden=!queue.length;shell.classList.toggle("si-has-audio",!!queue.length);
    $("siPlay").disabled=!queue.length;$("siReplay").disabled=!queue.length;
    $("siSeek").max=Math.max(0,queue.length-1);$("siSeek").value=position;
    $("siAudioStatus").textContent=queue.length?"Choose a language and listen.":"Narration in preparation";
  }
  function highlight(follow){
    const cue=queue[position];if(!cue)return;
    shell.querySelectorAll(".si-reading").forEach(el=>el.classList.remove("si-reading"));
    const el=$("siPassage"+cue.chapter+"-"+cue.passage);el.classList.add("si-reading");
    memory.passage=cue.passage;markChapter(cue.chapter);
    $("siAudioStatus").textContent=(cue.language==="celan"?"Celan":"English")+" · "+(position+1)+" / "+queue.length;
    $("siSeek").value=position;
    $("siSeek").setAttribute("aria-valuetext",$("siAudioStatus").textContent);
    if(follow&&$("siFollow").checked){
      const box=el.getBoundingClientRect?.(),bar=$("siAudio").getBoundingClientRect?.();
      if(box&&bar&&(box.top<bar.bottom+12||box.top>window.innerHeight-60))el.scrollIntoView({block:"center"});
    }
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
  $("siTrack").onchange=()=>{const resume=playing;buildQueue();if(resume)play()};
  $("siSeek").onchange=()=>{const resume=playing;pause();position=Number($("siSeek").value);loadedCue=undefined;finished=false;if(resume)play();else highlight(true)};
  $("siAudioJump").onchange=()=>window.celanNavigate(()=>jump(Number($("siAudioJump").value)));
  $("siSpeed").onclick=()=>{const slow=$("siSpeed").getAttribute("aria-pressed")!=="true";$("siSpeed").setAttribute("aria-pressed",String(slow));$("siSpeed").textContent=slow?"0.8×":"1×";if(audio)audio.playbackRate=slow?.8:1};
''' +s[b:]
s=s.replace('      readingMode(page.storyMode||mode);markChapter(chapter);showResume();','''      readingMode(page.storyMode||mode);markChapter(chapter);showResume();
      const next=queue.findIndex(c=>c.chapter===chapter&&c.passage===(memory.passage||0));
      if(next>=0)position=next;loadedCue=undefined;finished=false;''')
p.write_text(s)
p=Path('dictionary/index.html');s=p.read_text().replace('<script src="./serdel-reader.js?v=grove2">','<script src="./app_data/serdel_audio.js?v=1"></script>\n  <script src="./serdel-reader.js?v=narration1">').replace('serdel-reader.css?v=grove2','serdel-reader.css?v=narration1');p.write_text(s)
p=Path('dictionary/serdel-reader.css');p.write_text(p.read_text()+'''
.si-has-audio .si-toolbar {position:static;box-shadow:none}
.si-audio {position:sticky;top:6px;z-index:4;margin-block:14px 22px}
.si-audio .story-options {justify-content:space-between}
.si-audio .story-options select {font-size:.84rem;min-height:32px;padding:4px 8px;margin:0;max-width:260px}
.si-audio #siSeek {display:block;width:100%;accent-color:#ffce00;cursor:pointer;margin:8px 0 0}
.si-has-audio .si-chapter,.si-has-audio .si-passage {scroll-margin-top:200px}
@media(max-width:760px){.si-audio {top:2px;padding:10px}.si-audio .story-options {font-size:.8rem}.si-audio .story-options select {max-width:230px}.si-has-audio .si-chapter,.si-has-audio .si-passage {scroll-margin-top:250px}}
''')
