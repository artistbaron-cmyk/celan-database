import json,html,sys
from pathlib import Path
number=int(sys.argv[1]) if len(sys.argv)>1 else 1
base=Path('audio/stories/serdel-inko')/f'chapter-{number:02}';d=json.loads((base/'manifest.json').read_text())
rows=[]
for take in d['takes']:
 rows.append('<article id="'+take['id']+'"><header><strong>'+html.escape(take['role'])+'</strong><span>'+html.escape(take['voice'])+' · Passage '+str(take['passage']+1)+'</span></header><p>'+html.escape(take['text'])+'</p><button type="button" data-cue="'+take['id']+'">Hear in sequence</button><audio controls preload="none" src="../../'+str(base/take['file'])+'"></audio></article>')
content='''<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Serdel Inko · Chapter 1 audio review</title><style>
*{box-sizing:border-box}body{margin:0;background:#f7f6f2;color:#173b49;font:17px/1.6 "Avenir Next",Arial,sans-serif}main{max-width:850px;margin:auto;padding:24px}h1{font-size:40px;letter-spacing:-.04em;line-height:1.1;margin:12px 0}p{white-space:pre-line}h1+p{margin-top:0}nav{position:sticky;top:0;z-index:2;background:#173b49;color:white;padding:16px;border-radius:18px;margin:24px 0;box-shadow:0 5px 20px #0002}nav audio{width:100%;margin-top:12px}label{display:inline-block}select,button{font:inherit;border-radius:12px;padding:9px 14px;border:1px solid #b5c8cf;background:white;color:#173b49;cursor:pointer}select{margin-left:10px;max-width:100%}button{background:#ffcf25;border:none;font-size:14px}article{padding:20px;margin:16px 0;background:white;border-radius:18px;scroll-margin-top:220px;border:2px solid transparent}article header{display:flex;gap:16px;justify-content:space-between;font-size:14px}article audio{display:block;width:100%;height:35px;margin-top:12px}article p{color:#282d2e}.active{border-color:#e7a522;background:#fff9e7}#current{font-size:14px;margin-top:5px;min-height:22px}@media(max-width:500px){main{padding:12px}h1{font-size:32px}nav{padding:12px}select{margin:0;display:block;width:100%}article header{display:block}}
</style><main><small>RECORDING TRIAL · CHAPTER 01</small><h1>Velpralim</h1><p>The Wisdom Transfer · Serdel Inko</p><p>Review the cast, pronunciation and pacing. Character performances use selected acting tags. Braon’s Celan narration and Nicola’s English narration are untagged.</p><nav><label for="track">Listen to the chapter</label><select id="track"><option value="celan">Celan · 1:55</option><option value="english">English · 1:27</option><option value="both">Celan then English · 3:24</option></select><audio id="mix" controls preload="metadata" src="../../audio/stories/serdel-inko/chapter-01/celan.m4a?v=retakes02"></audio><div id="current" role="status">Choose a track, then press Play.</div></nav>'''+''.join(rows)+'''</main><script>
const data=DATA,player=document.getElementById('mix'),track=document.getElementById('track'),status=document.getElementById('current');
track.onchange=()=>{player.pause();player.src='../../audio/stories/serdel-inko/chapter-01/'+track.value+'.m4a?v=retakes02';document.querySelectorAll('.active').forEach(e=>e.classList.remove('active'));status.textContent='Press Play to hear this track.'};
player.ontimeupdate=()=>{const cue=data[track.value].cues.filter(c=>c.start<=player.currentTime).at(-1);if(!cue)return;document.querySelectorAll('.active').forEach(e=>e.classList.remove('active'));document.getElementById(cue.id).classList.add('active');status.textContent='Passage '+(cue.passage+1)+' · '+cue.role};
document.querySelectorAll('[data-cue]').forEach(b=>b.onclick=()=>{const id=b.dataset.cue;let cue=data[track.value].cues.find(c=>c.id===id);if(!cue){track.value=id.startsWith('english')?'english':'celan';track.onchange();cue=data[track.value].cues.find(c=>c.id===id)}player.currentTime=cue.start;player.play().catch(()=>{})});
document.addEventListener('play',e=>{document.querySelectorAll('audio').forEach(a=>{if(a!==e.target)a.pause()})},true);
</script></html>'''
# Share the app's story styles and artwork in the listening review.
content=content.replace('<html lang="en">','<html lang="en" data-theme="light">')
content=content.replace('<style>', '<link rel="stylesheet" href="https://use.typekit.net/ypy4ifv.css"><link rel="stylesheet" href="../../dictionary/styles.css"><link rel="stylesheet" href="../../dictionary/themes.css"><link rel="stylesheet" href="../../dictionary/practice.css"><link rel="stylesheet" href="../../dictionary/stories.css"><link rel="stylesheet" href="../../dictionary/serdel-reader.css"><style>',1)
extra="""<style>
body{font-family:'new-hero','Avenir Next',Arial,sans-serif;background:var(--bg);color:var(--ink)}main{max-width:1140px}main>h1,main>h1+p{display:none}.review-cover{margin:16px 0 26px}.review-cover h3{font-size:clamp(30px,5vw,56px);margin:0;line-height:1.1;letter-spacing:-.04em}.review-cover .story-titles{width:52%}.review-cover small{font-size:.75rem;letter-spacing:.13em}#storyArt{inset:0;z-index:-1}#storyArt::after{background:linear-gradient(90deg,#102f40 10%,#102f40ab 32%,transparent 60%)}main>article,main>nav,main>p{max-width:760px;margin-inline:auto}main>article{background:var(--reading);border:0;border-radius:4px 22px 22px;padding:18px 22px}main>article p{font-size:21px;line-height:1.65;color:var(--ink)}main>article.active{box-shadow:inset 4px 0 var(--sun)}article header{color:var(--blue)}article audio{display:none}#storyPlayer{border-radius:20px}#storyPlayer .story-transport select{margin-left:auto;width:auto}#mix{display:none}#storySeek{width:100%;accent-color:#ffce00}.review-cast{color:var(--secondary-ink);font-size:.9rem}article button{background:transparent;border:1px solid var(--reading-line);color:var(--blue)}@media(max-width:760px){.review-cover .story-titles{width:100%}#storyArt{position:relative;height:180px}.review-cover h3{font-size:32px}main>article{padding:12px 14px}.review-cover{min-height:0}}
</style>"""
content=content.replace('</style><main>','</style>'+extra+'<main>')
cover='<header class="story-cover review-cover"><div id="storyArt"></div><div class="story-titles"><small>CHAPTER 01 · AUDIO REVIEW</small><h3>Velpralim</h3><p>The Wisdom Transfer</p></div></header>'
content=content.replace('<small>RECORDING TRIAL · CHAPTER 01</small>',cover)
content=content.replace('<nav><label for="track">Listen to the chapter</label>', '<nav id="storyPlayer"><div class="story-transport"><button id="storyPlay" type="button">▶ Read along</button><button id="repeat" type="button">↺ Replay</button><button id="speed" type="button">1×</button><label for="track" hidden>Listen to the chapter</label>')
content=content.replace('</select><audio id="mix"','</select></div><audio id="mix"')
content=content.replace('</nav>', '<input type="range" id="storySeek" min="0" max="1000" value="0" aria-label="Chapter progress"></nav>')
content=content.replace('<script>','<script src="../../dictionary/serdel-art.js"></script><script>',1)
content=content.replace("const data=DATA", "document.getElementById('storyArt').innerHTML=serdelArt.landscape(0);const data=DATA")
content=content.replace("</script></html>", """
const playButton=document.getElementById('storyPlay'),seek=document.getElementById('storySeek');
playButton.onclick=()=>{if(player.paused)player.play().catch(()=>status.textContent='Tap Play to try again.');else player.pause()};
player.onplay=()=>playButton.textContent='Ⅱ Pause';player.onpause=()=>playButton.textContent='▶ Resume';player.onended=()=>playButton.textContent='↻ Play again';
player.addEventListener('timeupdate',()=>{if(player.duration)seek.value=player.currentTime/player.duration*1000});
seek.onchange=()=>{if(player.duration)player.currentTime=seek.value/1000*player.duration};
document.getElementById('repeat').onclick=()=>{const cue=data[track.value].cues.filter(c=>c.start<=player.currentTime).at(-1);player.currentTime=cue?.start||0;player.play().catch(()=>{})};
document.getElementById('speed').onclick=e=>{player.playbackRate=player.playbackRate===1?.8:1;e.target.textContent=player.playbackRate===1?'1×':'0.8×'};
</script></html>""")
content=content.replace('DATA',json.dumps(d['tracks'],ensure_ascii=False).replace('</','<\\/'))
story=json.loads(Path('dictionary/app_data/serdel_story.js').read_text().split(' = ',1)[1].rstrip().rstrip(';'))['chapters'][number-1]
content=content.replace('Velpralim',story['celanTitle']).replace('The Wisdom Transfer',story['title']).replace('CHAPTER 01',f'CHAPTER {number:02}').replace('Chapter 1',f'Chapter {number}').replace('serdelArt.landscape(0)',f'serdelArt.landscape({number-1})').replace('chapter-01',f'chapter-{number:02}')
for language,old in [('celan','1:55'),('english','1:27'),('both','3:24')]:
 seconds=round(d['tracks'][language]['duration']);content=content.replace(old,f'{seconds//60}:{seconds%60:02}')
links='<p class="review-cast">Chapter '+str(number)+' · '+ ' · '.join('<a href="'+('index.html' if n==1 else f'chapter-{n:02}.html')+'">'+str(n)+'</a>' for n in range(1,6))+'</p>'
content=content.replace('<main>','<main>'+links)
Path('outputs/serdel-audio-trial/'+('index.html' if number==1 else f'chapter-{number:02}.html')).write_text(content)
assert len({t['generation_id'] for t in d['takes']})==len(d['takes'])
for lang,t in d['tracks'].items():
 assert len(t['cues'])== len([t for t in d['takes'] if lang=='both' or t['language']==lang])
 assert all(a['start']<b['start'] for a,b in zip(t['cues'],t['cues'][1:]))
print('Created chapter',number,'review page, verified recordings and timings.')
