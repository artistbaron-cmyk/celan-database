import json,re
from pathlib import Path
results={}
for root in [Path('audio/stories/serdel-inko'),Path('outputs/serdel-audio-trial')]:
 for path in root.rglob('*.json'):
  try:d=json.loads(path.read_text())
  except (ValueError,OSError):continue
  if isinstance(d,dict) and isinstance(d.get('result'),dict):
   for media in d['result'].get('media',[]):
    if media.get('words'):results[media['generation_id']]=media['words']
chapters=[];count=0
for i in range(5):
 folder=Path(f'audio/stories/serdel-inko/chapter-{i+1:02}')
 m=json.loads((folder/'manifest.json').read_text());takes={t['id']:t for t in m['takes']}
 for track in m['tracks'].values():
  for cue in track['cues']:
   take=takes[cue['id']];words=results[take['generation_id']]
   # The provider alignment includes prompt tags. They have no written token.
   while words and (words[0]['text'].startswith('[') or ']' in words[0]['text']):
    first=words.pop(0)
    if not first['text'].endswith(']'):
     while words and not words.pop(0)['text'].endswith(']'):pass
   tokens=list(re.finditer(r'\S+',cue['text']))
   assert len(tokens)==len(words),(cue['id'],len(tokens),len(words))
   cue['words']=[{'start':round(max(cue['start'],cue['start']+word['start']-take['trim_start']),4),'end':round(max(cue['start'],cue['start']+word['end']-take['trim_start']),4),'from':token.start(),'to':token.end()} for token,word in zip(tokens,words)]
   count+=len(words)
 tracks={lang:{'path':f'/stories/serdel-inko/chapter-{i+1:02}/{track["file"]}?v='+track['sha256'][:12],'duration':track['duration'],'cues':track['cues']} for lang,track in m['tracks'].items()}
 chapters.append({'tracks':tracks})
# Canonical timing output is separate from audio manifests, so the mixes stay intact.
raw=json.dumps(chapters,ensure_ascii=False,separators=(',',':'))
Path('dictionary/app_data/serdel_audio.js').write_text('// Continuous tracks with word timings from the original ElevenLabs generations.\nwindow.serdelAudio = '+raw+'.map(chapter=>({tracks:Object.fromEntries(Object.entries(chapter.tracks).map(([language,track])=>[language,{...track,path:audioBase+track.path}]))}));\n')
print('Exported',count,'word timestamps across the three listening modes.')
