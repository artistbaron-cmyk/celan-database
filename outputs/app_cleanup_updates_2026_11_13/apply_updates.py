"""Apply the reviewed app cleanup, retaining stable IDs and a field-level log."""
import copy
import csv
import io
import json
import re
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent.parent
DATA = ROOT/'dictionary/app_data'
REVIEW = ROOT/'outputs/app_cleanup_review_2026_11_13'
FILES = ['dictionary_entries.csv','dictionary_senses.csv','dictionary_examples.csv','grammar_guide.csv','dictionary_families.json','expressions_app.json','phrase_builder.json']
before = {name:(DATA/name).read_text() for name in FILES}
headers = {}
def read_csv(name):
    reader=csv.DictReader(io.StringIO(before[name])); headers[name]=reader.fieldnames
    return list(reader)
entries=read_csv('dictionary_entries.csv')
senses=read_csv('dictionary_senses.csv')
examples=read_csv('dictionary_examples.csv')
grammar=read_csv('grammar_guide.csv')
families=json.loads(before['dictionary_families.json'])
expressions=json.loads(before['expressions_app.json'])
phrase_builder=json.loads(before['phrase_builder.json'])
old = copy.deepcopy({'entries':entries,'senses':senses,'examples':examples,'grammar':grammar,'families':families,'expressions':expressions,'phrase_builder':phrase_builder})
entry_by_id={r['id']:r for r in entries}
sense_by_id={r['sense_id']:r for r in senses}
def visible(headword):
    rows=[r for r in senses if r['headword_id']==headword and r['visible']=='Yes']
    assert len(rows)==1, headword
    return rows[0]

# Punctuation is restricted to the independently reviewed visible clauses.
comma_review=json.loads((REVIEW/'comma_decisions.json').read_text())
comma_count=0
for item in comma_review['decisions']:
    if item['verdict']!='Add punctuation':continue
    replacement=item['suggested_clause']
    if item['word']=='Njor':
        # Preserve the possible compound "people groups" while separating the
        # three unambiguous alternatives. No lexical interpretation is chosen.
        replacement='A bridge between separated people groups, systems, or ideas'
    for sense_id in item['sense_ids']:
        row=sense_by_id[sense_id]
        assert row['visible']=='Yes' and item['current_clause'] in row['meaning'],item
        row['meaning']=row['meaning'].replace(item['current_clause'],replacement,1)
    comma_count+=1
assert comma_count==139

notes={
    'aen-':'', 'bel-':'', 'dren-':'', 'esh-':'',
    'kel-':"Kel commonly describes informal speech or naming; Aen also covers ordinary speaking and breathing.",
    'krez-':'Krezthal and Krezathal are unsmoothed and smoothed forms of the same compound.',
    'lian-':'', 'morl-':'A smoothing vowel can link Morl and Thar: Morl + Thar → Morlathar.',
    'pralaen-':'', 'rath-':"Rath can name an enemy or introduce a condition meaning “if.”",
    'rin-':'', 'ser-':"As a noun, Ser means friend or ally. It also connects words as “with” or “and.”",
    'shal-':'', 'shara-':'',
    'var-':"As a verb, Var means “to go.” As a preposition, it means “to” or “toward.”",
    'vok-':'', 'zhir-':'In compounds, Zhir can express a thread, line, lineage, or connection through time.',
    'ven':'Place Ven between number forms to mean “minus.”',
    'vaneshem':'', 'kora':'Introduces a reason clause.', 'thalaneshen':'', 'vellian':'',
    'vaaranoraen':'A verb expressing contentment or inner peace. Follows verb–subject–object order.',
    "vaar'kelaen":'A verb expressing relief. Follows verb–subject–object order.',
    'phelvin':'A comforting warm herbal drink.',
    "vaar'a":'Exclamation formed from Vaar with emphatic -a.',
    'morlak':'', 'velrin':'', 'arthlor':'', 'maganeth':'', 'selineth':'', 'vershara':''
}
for word,note in notes.items():visible(word)['usage_note']=note
visible('ser-')['meaning']='Friend, ally; also “with” and “and.”'
visible('alor')['meaning']='To fall; to descend'
visible('bros')['word_type']='Noun'
visible('bros')['meaning']='Layer; stratum; layering or stratification'
visible('awek')['meaning']='Spring; a natural water source'
visible('zhaelor')['meaning']='Spring; the blooming season'

# Do not present uncertain analyses as settled morphology. The evidence remains
# recorded internally; no component meaning or new headword is invented.
for word in ['ilinor','melen','vellian','vaneshem']:
    families[word]['morphologyReview']={
        'status':'open',
        'reason':'The recorded etymology is conjectural; keep it out of the learner breakdown until reviewed.'
    }

# Clean component glosses without altering the original source witness or order.
gloss_words=['jorkal','arthlor','serenkal','rathvethor','lianaen','talrin','rinvarash','belshen','vaneshem','thalaneshen','ka-shen','vellian']
for word in gloss_words:
    for part in families[word]['components']:
        part['meaning']=re.split(r'\s*/\s*Meaning:',part['meaning'],flags=re.I)[0].strip()
for word in ['belrin','belar','belmor','drobel','zhelbel','belzhir','belwek','belverd','dralbelaen','thalbel','belreth','lianbel','belvelrathor','belkoraen']:
    for part in families[word]['components']:
        if part['id']=='root:bel':part['meaning']='binding or weaving'

# Give the two legacy compound-form records a clear learner display while
# preserving their IDs, recordings, source references, and old URL targets.
for word,label,forms in [
    ('reth- / rethvok-','Reth- and Rethvok-',[
        {'form':'Reth-','meaning':'Uncertainty, confusion, doubt, or a question.','headword':'Reth'},
        {'form':'Rethvok-','meaning':'Chaos or disorder.','headword':'Rethvok'}]),
    ('terra- / terra-','terra- and Terra-',[
        {'form':'terra-','meaning':'Ordinary earth, soil, physical ground, or land.','headword':'Terra'},
        {'form':'Terra-','meaning':'The living world-force or spiritual Earth entity.','headword':'Terra'}])
]:
    row=entry_by_id[word];override=json.loads(row['override_json'])
    override.update({'displayLabel':label,'combiningForms':forms})
    row['override_json']=json.dumps(override,ensure_ascii=False,separators=(',',':'))
    visible(word)['usage_note']='These forms have distinct uses. A trailing hyphen marks a form used in compounds.'

# Readable creature notes, with mythic status kept distinct from habitat.
creature_words=['harven','zharrel','tharokh','velshen','shavrek','mossquill','rynarth','vroshan','brinnek','thravic','fennlur','vexflit','grivol','rethal','lumora','thryssal','braskal','selkari','zhenlor','zharak','lorynth']
for word in creature_words:
    row=visible(word);note=row['usage_note']
    body,role=note.split('; Cultural role: ',1)
    place,description=body.split('; ',1)
    label='Status' if place.startswith('Mythic') else 'Habitat'
    row['usage_note']=f'{label}: {place}\nDescription: {description}\nCultural role: {role}'

# Standardize the two apostrophes throughout current app records and links.
def clean_spelling(value):
    if isinstance(value,str):return value.replace('Lia‘ser',"Lia'ser").replace('Reth‘thal',"Reth'thal")
    if isinstance(value,list):return [clean_spelling(x) for x in value]
    if isinstance(value,dict):return {k:clean_spelling(v) for k,v in value.items()}
    return value
entries=clean_spelling(entries);senses=clean_spelling(senses);examples=clean_spelling(examples)
families=clean_spelling(families);expressions=clean_spelling(expressions);grammar=clean_spelling(grammar);phrase_builder=clean_spelling(phrase_builder)

# Expressions retain their current cultural tags and their unresolved reviews.
expression_edits={
    'Aen Terra Thal-ka.':'The land itself remembers; listen to the world for truth.',
    'Lorin Dren Morl.':'Natural forces guide each other; look to established patterns; strength directs flow.',
    'Arth Vel vaar.':'Calm endurance preserves peace; find strength in stillness.',
    'Tal Krez vaar.':'Hardship or intense effort brings eventual rest/peace; find warmth in difficulty.'
}
for row in expressions:
    if row['celan_expression'] in expression_edits:row['natural_meaning']=expression_edits[row['celan_expression']]
    row['searchText']=' '.join(str(value) for key,value in row.items() if key!='searchText').lower()

for row in examples:
    if row['entry_id']=='PE-V3-0112':row['celan_text']=row['celan_text'].replace('serilín','serilin')
    if row['entry_id']=='PE-S4A-0004':
        row['celan_text']='seraen I an Thal.'
        row['translation']='I trust in balance.'
        row['analysis']='Seraen (trust) – Verb; I (I) – Subject; an Thal (in balance) – Prepositional complement.'

# Ordinary sentence openings follow the app's stated convention. Preserve names,
# pronouns, phrases, historical/teaching material, and marked ceremonial usage.
verbs={r['headword_id'] for r in senses if r['visible']=='Yes' and r['word_type']=='Verb'}
case_changes=0
for row in examples:
    if row['display_kind']!='sentence':continue
    if re.search(r'ritual|ceremon|poetic|national sample',row['example_type']+' '+row['source_section'],re.I):continue
    match=re.match(r"([A-Z][A-Za-z’'-]*)\b",row['celan_text'])
    if not match:continue
    opening=match[1];key=opening.lower().replace('’',"'")
    base=re.sub(r'^(?:tha|nor|ver)-','',key)
    if key not in verbs and base not in verbs and key not in ['ra','va','ver']:continue
    row['celan_text']=opening[0].lower()+row['celan_text'][1:]
    case_changes+=1

# Keep existing explicit sense links synchronized with approved wording edits.
sense_by_id={r['sense_id']:r for r in senses}
for row in examples:
    if row['sense_id']:row['sense_meaning']=sense_by_id[row['sense_id']]['meaning']

def grammar_copy(value):
    if isinstance(value,str):return value.replace('Vokathar','Vokathal').replace('an euphonic choice','a euphonic choice')
    if isinstance(value,list):return [grammar_copy(x) for x in value]
    if isinstance(value,dict):return {k:grammar_copy(v) for k,v in value.items()}
    return value
grammar=grammar_copy(grammar)
phrase_builder=grammar_copy(phrase_builder)

# Family records explicitly support Rinaen→Aen and the sky compounds. Preserve
# those. Only the three recorded relational "connection" endings are reclassified.
relational=['drenvokesh','pralvokesh','zhivokesh']
suffix_members=['-esh','kalvokesh','thalesh',*relational]
entry_by_id={r['id']:r for r in entries}
for word in relational:
    family=families[word]
    family['familyRoots']=[x for x in family['familyRoots'] if x.lower()!='esh']
    family['sharedAffixes']=list(dict.fromkeys([*family['sharedAffixes'],'-esh']))
    for part in family['components']:
        if part['id']=='root:esh':
            part.update({'id':'suffix:esh','form':'-esh','kind':'affix','target':'-esh','meaning':'deep relational ties','description':'relational connection'})
    for analysis in family.get('morphologyAnalyses',[]):
        analysis['componentIds']=['suffix:esh' if x=='root:esh' else x for x in analysis['componentIds']]
    for group in family.get('relatedGroups',[]):
        if group['key']=='root:esh':
            group.update({'key':'suffix:esh','label':'-esh','entries':[{'id':i,'term':entry_by_id[i]['headword']} for i in suffix_members if i!=word]})
for word,family in families.items():
    changed=False
    for group in family.get('relatedGroups',[]):
        if group['key']=='root:esh':
            original=group['entries'];group['entries']=[x for x in original if x['id'] not in relational]
            changed|=len(original)!=len(group['entries'])
        elif group['key']=='suffix:esh':
            present={x['id'] for x in group['entries']}
            for member in relational:
                if member!=word and member not in present:
                    group['entries'].append({'id':member,'term':entry_by_id[member]['headword']});changed=True
    if changed or word in relational:
        grouped={item['id']:item for group in family.get('relatedGroups',[]) for item in group['entries']}
        family['relatedEntries']=[item for item in family['relatedEntries'] if item['id'] in grouped]
        present={item['id'] for item in family['relatedEntries']}
        family['relatedEntries'] += [item for key,item in grouped.items() if key not in present]

datasets={'entries':entries,'senses':senses,'examples':examples,'grammar':grammar,'families':families,'expressions':expressions,'phrase_builder':phrase_builder}
keys={'entries':lambda r:r['id'],'senses':lambda r:r['sense_id'],'examples':lambda r:f"{r['headword_id']}/{r['section']}/{r['display_order']}",'grammar':lambda r:f"{r['record_type']}/{r['id']}",'expressions':lambda r:r['expression_id']}
log=[]
for dataset,key in keys.items():
    previous={key(r):r for r in old[dataset]}
    for row in datasets[dataset]:
        prior=previous[key(row)]
        fields={name:{'before':prior.get(name),'after':value} for name,value in row.items() if prior.get(name)!=value}
        if fields:log.append({'dataset':dataset,'id':key(row),'fields':fields})
for word,value in families.items():
    if old['families'][word]!=value:log.append({'dataset':'families','id':word,'before':old['families'][word],'after':value})
if phrase_builder!=old['phrase_builder']:log.append({'dataset':'phrase_builder','before':old['phrase_builder'],'after':phrase_builder})

def write_csv(name,rows):
    output=io.StringIO(newline='');writer=csv.DictWriter(output,fieldnames=headers[name],lineterminator='\n');writer.writeheader();writer.writerows(rows)
    (DATA/name).write_text(output.getvalue())
for name,rows in [('dictionary_entries.csv',entries),('dictionary_senses.csv',senses),('dictionary_examples.csv',examples),('grammar_guide.csv',grammar)]:write_csv(name,rows)
for name,value in [('dictionary_families.json',families),('expressions_app.json',expressions),('phrase_builder.json',phrase_builder)]:
    if value!=json.loads(before[name]):(DATA/name).write_text(json.dumps(value,ensure_ascii=False,indent=2)+'\n')
summary={'comma_candidates_updated':comma_count,'ordinary_sentence_openings_normalized':case_changes,'changed_rows_or_records':len(log),'headwords':len(entries),'visible_senses':sum(r['visible']=='Yes' for r in senses),'example_placements':len(examples),'expressions':len(expressions)}
(HERE/'changes.json').write_text(json.dumps({'summary':summary,'changes':log},ensure_ascii=False,indent=2)+'\n')
print(json.dumps(summary,indent=2))
