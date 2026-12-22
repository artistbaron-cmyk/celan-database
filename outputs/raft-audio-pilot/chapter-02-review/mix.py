import sys, audioop, wave, subprocess, json, hashlib
from pathlib import Path
revised = '--revised' in sys.argv[1:]
manifest = json.loads(Path('review-revised.json' if revised else 'review.json').read_text())
takes = manifest['takes']
rate=44100
selected_language = next((arg for arg in sys.argv[1:] if arg in ('celan', 'english')), None)
for language in ([selected_language] if selected_language else ['celan', 'english']):
 stem = language + ('-revised' if revised else '')
 mix=bytearray()
 cues={}
 prev=None
 for original in takes:
  key=original['id']
  if not key.startswith(language):continue
  t = original
  path = Path(t.get('file', 'clips/' + key + '.mp3'))
  assert hashlib.sha256(path.read_bytes()).hexdigest()==t['sha256']
  pcm=subprocess.check_output(['../pacing/decode', str(path)])
  assert abs(len(pcm)/(rate*2)-t['duration'])<0.15
  # Keep the first delivery of Nicola's one-word response. The original
  # take has two further voiced sections after a pause.
  if 'preview_end' in t:
   pcm = pcm[:round(t['preview_end'] * rate) * 2]
  # Detect speech in 10ms windows and retain quiet consonants on both sides.
  levels=[audioop.rms(pcm[i:i+882],2) for i in range(0,len(pcm),882)]
  active=[i for i,v in enumerate(levels) if v>max(45,max(levels)*.009)]
  start=max(0,active[0]-6)
  end=min(len(levels),active[-1]+10)
  part=pcm[start*882:end*882]
  if prev:
   different=prev['id'].split('-')[1]!=key.split('-')[1]
   attribution=lambda x:x['role']=='narrator' and x['text'].startswith('tha-aen ')
   gap=38 if different else 17 if attribution(prev) or attribution(t) else 25 if prev['role']==t['role'] else 21
   mix.extend(bytes(882*max(0,gap-tail-(active[0]-start))))
  cues[key] = round(len(mix) / (rate * 2), 4)
  mix.extend(part)
  tail=end-active[-1]-1
  prev=t
  print(key,start*10,(len(levels)-end)*10,round(cues[key],2))
 with wave.open(stem+'.wav','wb') as f:
  f.setparams((1,2,rate,0,'NONE','not compressed'))
  f.writeframes(mix)
 Path(stem+'.json').write_text(json.dumps(cues,indent=2))
 print(language,'duration',len(mix)/(rate*2))
