"""Extract attached workbook cells without editing or exporting the workbook."""
import json
import posixpath
import zipfile
import xml.etree.ElementTree as ET
from pathlib import Path

source = Path('/Users/admin/Downloads/Celan Dictionary Cleanup Tracker.xlsx')
destination = Path(__file__).resolve().parent / 'workbook_cells.json'
ns = {'s':'http://schemas.openxmlformats.org/spreadsheetml/2006/main'}
rel_ns = 'http://schemas.openxmlformats.org/package/2006/relationships'
doc_rel = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships'
with zipfile.ZipFile(source) as archive:
    shared = []
    if 'xl/sharedStrings.xml' in archive.namelist():
        shared = [''.join(item.itertext()) for item in ET.fromstring(archive.read('xl/sharedStrings.xml')).findall('s:si',ns)]
    workbook = ET.fromstring(archive.read('xl/workbook.xml'))
    relations = {r.attrib['Id']:r.attrib['Target'] for r in ET.fromstring(archive.read('xl/_rels/workbook.xml.rels')).findall(f'{{{rel_ns}}}Relationship')}
    sheets = []
    for sheet in workbook.findall('s:sheets/s:sheet',ns):
        target = relations[sheet.attrib[f'{{{doc_rel}}}id']]
        target = target.lstrip('/') if target.startswith('/') else posixpath.normpath(posixpath.join('xl',target))
        root = ET.fromstring(archive.read(target))
        rows = []
        for row in root.findall('s:sheetData/s:row',ns):
            cells = {}
            for cell in row.findall('s:c',ns):
                value_node = cell.find('s:v',ns)
                value = value_node.text if value_node is not None else ''
                if cell.get('t') == 's':
                    value = shared[int(value)]
                elif cell.get('t') == 'inlineStr':
                    value = ''.join(cell.find('s:is',ns).itertext())
                formula = cell.find('s:f',ns)
                if value or formula is not None:
                    cells[cell.attrib['r']] = {'value':value or '', **({'formula':formula.text} if formula is not None else {})}
            if cells:
                rows.append({'row':int(row.attrib['r']),'cells':cells})
        sheets.append({'name':sheet.attrib['name'],'state':sheet.get('state','visible'),'rows':rows})
destination.write_text(json.dumps({'source':str(source),'sheets':sheets},ensure_ascii=False,indent=2)+'\n')
for sheet in sheets:
    print('SHEET',sheet['name'],'STATE',sheet['state'],'NONEMPTY_ROWS',len(sheet['rows']))
    for row in sheet['rows'][:7]:
        print(json.dumps(row,ensure_ascii=False))
