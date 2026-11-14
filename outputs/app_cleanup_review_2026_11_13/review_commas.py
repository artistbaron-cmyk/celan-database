"""Prepare punctuation recommendations only; leave source workbook and app untouched."""
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
workbook = json.loads((HERE/'workbook_cells.json').read_text())
sheet = next(s for s in workbook['sheets'] if s['name']=='Missing commas')
evidence = json.loads((HERE/'app_evidence.json').read_text())

# Each recommendation was reviewed as an English clause. Only commas are added.
suggested = {
2:'To drop, release downward, or let fall',
3:'To follow a person, route, sequence, or instruction',
4:'To remember or retain a fact, person, event, or intention in memory',
5:'an incorrect act, judgment, or construction',
6:'the hardened copper-based alloy used for tools, vessels, fittings, or ornament',
7:'to rub or work a surface until it becomes smooth, clean, or reflective',
8:'To stabilize an anomaly by restoring coherent physical, spatial, and temporal law',
9:"To avoid or route around a known person, object, place, or hazard so it does not enter one's path",
11:'a flexible narrow band used to secure, carry, suspend, or fasten something',
12:'a coordinated set of worn straps used to carry, restrain, secure, or transmit pulling force',
13:'a worn eye or face shield that filters light, blocks hazards, or carries visible information',
14:'dense animal hair as a natural body covering or as a material used for warmth, padding, trim, or craft',
15:'spinnable insulating animal fiber prepared for thread, felt, padding, or woven cloth',
16:'a constructed system whose connected parts transmit or transform force, energy, motion, or information',
17:'one constructed part intended to function within a larger machine, device, or assembly',
18:'a paired gripping tool used to hold, lift, or turn hot, dangerous, or difficult objects',
19:'a hard-edged tool driven or pressed to cut, groove, or shape stone, wood, ice, or metal',
20:'a narrow handheld instrument used to write, mark, draw, or operate a responsive surface',
21:'a reusable flat object used to hold written, calculated, drawn, or displayed information',
22:'a holder around which thread, wire, cord, or another flexible line is wound',
23:'a device that detects a physical, environmental, energetic, or magical condition',
24:'an enclosed constructed channel that carries liquid, gas, energy, or protected lines',
25:'a flexible metallic line, alone or bundled, used to carry force, charge, or signal',
26:'a resilient component that stores force through bending, compression, extension, or coiling',
27:'a runner-supported vehicle drawn or pushed across snow, ice, sand, or another yielding surface',
28:'an engine-driven land vehicle including an ordinary car, field car, or jeep',
29:'a patterned covering that filters light, sight, air, or passage',
30:'A bridge between separated people, groups, systems, or ideas',
31:'an enclosed passage through or beneath earth, stone, or another obstruction',
32:'an organized place where a scheduled transport journey begins, ends, or transfers',
33:'a prepared raised surface used for boarding, loading, speaking, working, or observation',
34:'a built waterside platform used to board, load, unload, or secure vessels',
35:'a sheltered water area where vessels can anchor, arrive, or depart',
36:'movable constructed objects that support sitting, resting, storing, eating, or ordinary indoor work',
37:'an enduring organized body or system established to perform a recognized social, civic, educational, religious, or economic function',
38:'a deliberative governing or advisory body whose members listen, speak, and decide together',
39:'the recognized leader and guide of a clan, mobile community, or local people',
40:'an adopted principle, plan, or course that guides recurring institutional decisions',
41:'an active disagreement involving competing claims, rights, accounts, or interests',
42:'the enduring recognized civic status, rights, and duties of a citizen',
43:'a deliberate binding agreement that states obligations, permissions, or exchange',
44:'a person entrusted with managing and caring for a shared resource, place, household, institution, or continuing responsibility',
45:'a craftsperson whose defining work is shaping, joining, treating, or repairing metal',
46:'a craftsperson who builds or repairs using prepared stone, brick, or comparable structural units',
47:'a person who designs, analyzes, directs, or maintains complex constructed systems',
48:'a person engaged in systematic study, measurement, interpretation, and production of knowledge',
49:'a person responsible for carrying messages, records, or small entrusted goods between people or places',
50:'a person who determines and guides a safe route through terrain, sea, air, underground space, or outer space',
51:"to acquire goods, access, or services into one's possession through payment",
52:"to transfer goods, access, or services out of one's possession in return for payment",
53:'an established state or recognized right of direct possession, control, use, exclusion, or transfer',
54:'an object or device designed or deliberately used to injure, disable, threaten, or destroy',
55:'a handheld, worn, generated, or projected defensive barrier that intercepts or deflects attack',
56:'a weapon that directs electrical, magical, kinetic, radiant, or comparable non-material energy',
57:'a consumable projectile, cartridge, charge, or stored firing unit loaded or supplied to a weapon',
58:'a formally organized body trained, equipped, and commanded for sustained armed operations',
59:'an organized watch journey repeatedly made through an area to observe, warn, deter danger, or maintain security',
60:'a concealed or prepared device, placement, or situation intended to capture, restrain, injure, or disable',
61:'a person, place, object, or point deliberately selected as the focus of observation, pursuit, action, or attack',
62:"to align one's attention, body, tool, weapon, or projected action toward an intended target",
63:'to intercept, stop, or turn aside an incoming strike, projectile, or directed attack',
64:'a substance that disrupts bodily function or causes illness, injury, or death through ingestion, contact, inhalation, or injection',
65:'sustained organized armed conflict between political communities, states, peoples, or major factions',
66:'sexual activity or intercourse involving bodily intimacy without specifying participants, relationship, purpose, or gender',
67:'an unobscured and internally ordered state of thought without implying truth, evidence, or correctness',
68:'to glide using foot-worn runners, wheels, or comparable low-friction equipment',
69:'a festive observance expressing shared joy, recognition, or remembrance',
70:'To examine or assess clinically through directed observation, questions, touch, measurement, or testing',
71:'Defined medical treatment, therapeutic intervention, or planned course selected for a particular condition',
72:'a prepared substance, formulation, or directed therapeutic agent used to prevent, relieve, or treat illness or injury',
73:'immediate limited care intended to preserve life, prevent worsening, or stabilize someone before fuller treatment',
74:'continued bodily life or essential function despite danger, deprivation, injury, or destructive conditions',
75:'a shallow submerged ridge or structure of rock, coral, or accumulated biological material',
76:'a traveling rise, fall, or surge across a body of water',
77:'a visible gathered body of water droplets, ice, dust, or vapor in the sky',
78:'wind-driven sand dense or forceful enough to impair travel, sight, or safety',
79:'a socially or spatially gathered body of animals including a herd, flock, pack, school, or swarm',
80:'a place used by an animal for shelter, rest, birth, or raising young',
81:'sustained damage that weakens the health or functioning of land, water, air, or living systems',
82:'harmful or unwanted matter or energy dispersed through shared air, water, soil, or surroundings',
83:'gradual wearing, cutting, or removal of soil, rock, or surface material over time',
84:'deliberate long-term protection of lands, waters, species, or ecological processes',
85:'a usable supply, substance, energy source, or environmental provision available to meet a need',
86:'meaningful content capable of being known, communicated, represented, or stored',
87:'observations, measurements, states, or symbols arranged so they can be examined or processed',
88:'information deliberately preserved as an account of an event, state, decision, person, or transaction',
89:'a detectable variation of energy, sound, light, pressure, motion, or magic that carries information',
90:'the shared boundary through which two people, devices, or systems exchange information or control',
91:'information, energy, material, or instruction supplied into a system for operation or processing',
92:'information, energy, material, or result produced outward from a system',
93:'rule-governed transformation or evaluation of numbers, symbols, states, or information',
94:'to transform or evaluate numbers, symbols, states, or information through defined operations',
95:'To transmit information or a signal from one person, device, or place toward another',
96:'one bounded flaw in a component, design, instruction set, or program that can produce incorrect behavior',
97:'a defined point at which charge, signal, or a conductive connection enters, leaves, or joins a component',
98:'a condition in which supplied power, current, or demand exceeds the safe capacity of a system',
99:'intentional relationship or practice through which extraordinary forces, beings, places, artifacts, conditions, or systems produce effects beyond ordinary causation',
100:'magic acting through essence, spirits, attunement, spiritual bonds, or metaphysical identity',
101:'magic acting upon matter, bodies, elements, energy, force, motion, or physically manifested change',
102:'magic acting upon thought, awareness, perception, memory, emotion, dream, or will',
103:'a bounded repeatable magical formulation encoded through words, movement, marks, calculation, music, tools, or another defined expression',
104:'a sustained extraordinary property or directive bound into the operative identity of a person, object, or place',
105:'a maintained protective condition held through essence, bond, intention, or magic',
106:'an intended beneficial condition conferred upon a person, object, place, relationship, or undertaking',
107:'a sustained hostile condition imposed upon a person, object, place, relationship, or undertaking',
108:'an object made, carried, or used as an independently meaningful magical instrument',
109:'magical practice whose operation depends upon active integration with machines, computation, constructed systems, or engineered interfaces',
110:'a nonbodily or partly embodied presence understood to possess awareness, will, or agency',
111:'a maintained bond that attaches, confines, obligates, or anchors a spirit-being to a person, object, place, agreement, or task',
112:'To bind a spirit-being to a person, object, place, agreement, or task',
113:'To shape or control air, wind, or atmospheric motion through extraordinary trained practice',
114:'To shape or control cold, frost, snow, or ice through extraordinary trained practice',
115:'To shape or control electricity, lightning, energetic charge, or comparable active power through extraordinary trained practice',
116:'To shape, direct, or sustain visible light or radiance through extraordinary trained practice',
117:'To shape, deepen, move, or sustain shadow and concealment through extraordinary trained practice',
118:"to bind or override another person's choice or will toward an action, decision, or restraint",
119:'a condition that blocks, narrows, redirects, or suppresses what reaches conscious awareness',
120:'to prevent or redirect conscious notice of a person, object, event, sensation, or feature',
121:'passage of more force, energy, or magical influence than a body, tool, bond, environment, or system can safely mediate',
122:'an unintended harmful return, spill, or breakdown traveling through the path of a forceful, energetic, or magical working',
123:'Interior or inside area of a bounded place, object, or region',
124:'a bodily, vocal, or breath-driven expression arising from amusement, relief, tension, embarrassment, disbelief, or social response',
125:'to express laughter through voice, breath, face, or bodily movement',
126:'playful framing, incongruity, or expression offered or received as amusing',
127:'a bounded utterance, story beat, gesture, or act framed for amusement rather than ordinary literal uptake',
128:'humor made through a turn in sound, wording, segmentation, or multiple meaning',
129:'skill in producing apt, economical, or artfully timed humor',
130:'pointed irony used to criticize, sting, challenge, or teasingly rebuke',
131:'to make an existing statement, idea, instruction, or understanding less obscure or ambiguous',
132:"to contribute effort, ability, care, or resources toward another's need or undertaking",
133:'painful comparative desire for an advantage, possession, quality, opportunity, or position understood to belong to another',
134:'fear that another may displace oneself within a valued bond, attention, or relational place',
135:'immediate self-conscious social discomfort caused by awkwardness, exposure, error, or unwanted attention',
136:'an unpleasant or restless absence of engagement, meaningful occupation, novelty, or attention',
137:'painful longing for connection that feels absent, insufficient, or unreachable',
138:'anger or grievance retained across time because a harm, insult, exclusion, or unfairness feels unanswered',
141:'optional content-question particle requesting an unidentified thing, event, content, or matter',
142:'optional content-question particle requesting a place, location, source, or destination',
143:'a handheld pointed tool for piercing holes in hide, cloth, wood, or another workable material',
}

# The workbook numbering is authoritative. Validate against words and clauses;
# the early entries differ by one from a rough line-number reading.
rows=[]
for source_row in sheet['rows'][1:]:
    r=source_row['row']; cells=source_row['cells']
    number=int(cells[f'A{r}']['value']); word=cells[f'C{r}']['value']; clause=cells[f'D{r}']['value']
    rows.append({'number':number,'sheet_row':r,'word':word,'current_clause':clause})

# Keys 18–138 above were transcribed one row early after Felmek. Align by the
# actual clause text rather than preserving that temporary drafting offset.
by_original = {text.replace(',',''):text for text in suggested.values()}
decisions=[]
for row in rows:
    original=row['current_clause']
    entry=evidence['entries'][row['word'].lower()]
    matches=[u['senseId'] for u in entry['uses'] if original.lower() in u['meaning'].lower()]
    assert matches, row
    replacement=by_original.get(original)
    if replacement:
        assert replacement.replace(',','') == original
        verdict='Add punctuation'
        note='List punctuation improves this visible definition without changing its words.'
        if row['word']=='Njor':
            note='This assumes people and groups are separate list items. If “people groups” is intended as a compound term, keep that phrase together and punctuate the remaining items.'
    else:
        assert row['word'] in ['Lun','Eshkrezaen','Lesh'], row
        replacement=original;verdict='Keep as written'
        note='No three-item list here: the alternatives are joined normally by or.'
    decisions.append({**row,'verdict':verdict,'suggested_clause':replacement,'feedback':note,'sense_ids':matches})
assert len(decisions)==142
assert sum(r['verdict']=='Add punctuation' for r in decisions)==139
output={'total':142,'add_punctuation':139,'keep':3,'decisions':decisions}
(HERE/'comma_decisions.json').write_text(json.dumps(output,ensure_ascii=False,indent=2)+'\n')

report=[
'# Missing commas: review of all 142 entries','',
'Reviewed November 13, 2026. These are recommendations for English definition wording in the app. The source workbook and app files were not changed.','',
'**139 entries would benefit from punctuation. Keep Lun, Eshkrezaen, and Lesh as written.** All 142 supplied clauses were located in current visible app senses. These are separate from the 135 Issues rows; Issues #83 is the umbrella item for this list.','',
'Each proposed clause preserves every original word and adds commas only. Existing definition labels and other clauses outside the excerpt should remain. The serial comma is used consistently. For Njor, confirm whether “people groups” is intended as one compound term or as two list items before applying the proposed punctuation.','',
'| # | Workbook row | Word | Recommendation | Proposed clause |','| ---: | ---: | --- | --- | --- |']
for row in decisions:
    escaped_clause = row['suggested_clause'].replace('|','\\|')
    report.append(f"| {row['number']} | {row['sheet_row']} | {row['word']} | {row['verdict']} | {escaped_clause} |")
report += ['',
'Lun: “natural satellite or lunar body” contains two alternatives. Eshkrezaen: “surrounding or radiating toward it” contains two coordinated descriptions. Lesh has two alternatives in each of “strand or pathway” and “sensation or movement signals.” None requires list commas.','',
'This is a punctuation review. It does not independently approve every definition’s linguistic, scientific, or worldbuilding content.','']
(HERE/'missing_commas_review.md').write_text('\n'.join(report))
print(json.dumps({k:output[k] for k in ['total','add_punctuation','keep']},indent=2))
