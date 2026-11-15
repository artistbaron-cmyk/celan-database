"""Install the three requested spoken-input corrections, preserving previous takes."""
import csv
import hashlib
import json
from pathlib import Path
import shutil

ROOT = Path(__file__).resolve().parents[3]
FOLDER = Path(__file__).resolve().parent


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def scoped(name):
    path = (ROOT / name).resolve()
    assert path.is_relative_to(ROOT)
    return path


def main():
    receipt_file = FOLDER / 'installed.json'
    assert not receipt_file.exists(), 'These retakes are already installed.'
    plan = json.loads((FOLDER / 'plan.json').read_text())
    generations = {row['source_id']: row for row in json.loads((FOLDER / 'generations.json').read_text())}
    checks = {row['source_id']: row for row in json.loads((ROOT / 'outputs/expression_retakes_2026_11_15/technical_checks.json').read_text())}
    manifest = ROOT / 'audio/expressions/volume_001/manifest.csv'
    with manifest.open(newline='') as handle:
        reader = csv.DictReader(handle)
        fields = reader.fieldnames
        rows = list(reader)
    operations = []
    for item in plan['items']:
        source_id = item['source_id']
        generation = generations[source_id]
        check = checks[source_id]
        row = next(row for row in rows if row['source_id'] == source_id)
        assert row == item['source_row_before_swap']
        assert generation['prompt'] == item['prompt']
        assert generation['voice_id'] == row['voice_id']
        assert generation['model_id'] == 'eleven_v4'
        original, staged, target, archive = [scoped(item[key]) for key in ['original_file', 'staged_file', 'target_file', 'archive_file']]
        assert digest(original) == item['original_sha256']
        assert staged.stat().st_size > 1000 and digest(staged) != digest(original)
        assert not target.exists() and not archive.exists()
        assert 0 < check['duration_seconds'] < 10
        assert check['channels'] == 1 and check['sample_rate'] == 44100
        operations.append((item, generation, check, row, original, staged, target, archive))
    assert len(operations) == 3
    backup = FOLDER / 'manifest_before.csv'
    with backup.open('xb') as output, manifest.open('rb') as source:
        shutil.copyfileobj(source, output)
    receipt = []
    for item, generation, check, row, original, staged, target, archive in operations:
        archive.parent.mkdir(parents=True, exist_ok=True)
        with target.open('xb') as output, staged.open('rb') as source:
            shutil.copyfileobj(source, output)
        assert digest(target) == digest(staged)
        original.rename(archive)
        assert digest(archive) == item['original_sha256']
        row.update(
            audio_file=target.name,
            voice_name=generation['voice_name'], voice_id=generation['voice_id'],
            model_id=generation['model_id'], generation_id=generation['generation_id'],
            generation_prompt=generation['prompt'],
            duration_seconds=str(check['duration_seconds']), bytes=str(target.stat().st_size),
            sha256=digest(target), audio_review_status='Retake requested; pending listening review',
            pronunciation_attention='User requested exact spoken input: ' + generation['prompt'],
            app_integration_status='Integrated in local dictionary app',
            source_pass='punctuation_retake_2026_11_15'
        )
        receipt.append({**item, 'new_record': dict(row), 'generation': generation, 'technical_check': check})
    temporary = manifest.with_name('.manifest_punctuation_retake.csv.tmp')
    with temporary.open('x', newline='') as output:
        writer = csv.DictWriter(output, fieldnames=fields)
        writer.writeheader()
        writer.writerows(rows)
    temporary.replace(manifest)
    receipt_file.write_text(json.dumps(receipt, ensure_ascii=False, indent=2) + '\n')
    print('Installed three retakes; previous recordings and manifest preserved.')


if __name__ == '__main__':
    main()
