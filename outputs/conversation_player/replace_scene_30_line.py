"""Replace only Nara's faulty fourth turn; keep the other decoded samples intact.

Inputs are 44.1 kHz mono 16-bit WAV files decoded using macOS afconvert.
The original MP3 and the downloaded ElevenLabs retake remain preserved.
"""
from array import array
import hashlib
import json
import math
from pathlib import Path
import wave

ROOT = Path(__file__).resolve().parents[2]
WORK = ROOT / 'outputs/conversation_player'
VOLUME = ROOT / 'audio/conversations/volume_01'
ORIGINAL = VOLUME / 'scene_30_take_01.mp3'
RETAKE = VOLUME / 'scene_30_nara_line_04_take_02.mp3'
OUTPUT = VOLUME / 'scene_30_take_02.wav'


def read(name):
    with wave.open(str(WORK / name)) as stream:
        assert (stream.getnchannels(), stream.getsampwidth(), stream.getframerate()) == (1, 2, 44100)
        return array('h', stream.readframes(stream.getnframes()))


def voiced_rms(samples):
    blocks = [samples[i:i + 441] for i in range(0, len(samples), 441)]
    voiced = [x for block in blocks if math.sqrt(sum(x*x for x in block) / len(block)) > 196.608 for x in block]
    assert voiced
    return math.sqrt(sum(x*x for x in voiced) / len(voiced))


assert hashlib.sha256(ORIGINAL.read_bytes()).hexdigest() == '3afac5c51fc10fb1d4cfc01d887b2163a1930a5eb7a853ed9e6088e4847fec8f'
original = read('scene_30_original_decoded.wav')
replacement = read('scene_30_nara_retaken.wav')
rate = 44100
start, end = round(7.32 * rate), round(9.68 * rate)
assert len(replacement) <= end - start, 'A longer retake requires new turn timings, not truncation.'
gain = min(voiced_rms(original[round(1.69 * rate):round(4.75 * rate)]) / voiced_rms(replacement), 1.5, 31128 / max(abs(x) for x in replacement))
fade = round(.005 * rate)
for i, value in enumerate(replacement):
    envelope = min(1, i / fade, (len(replacement) - 1 - i) / fade)
    replacement[i] = round(value * gain * envelope)
padding = end - start - len(replacement)
before = padding // 2
slot = array('h', [0]) * before + replacement + array('h', [0]) * (padding - before)
result = original[:start] + slot + original[end:]
assert len(result) == len(original)
assert result[:start] == original[:start] and result[end:] == original[end:]
with wave.open(str(OUTPUT), 'wb') as stream:
    stream.setnchannels(1)
    stream.setsampwidth(2)
    stream.setframerate(rate)
    stream.writeframes(result.tobytes())
receipt = {
    'scene': 'A song before good night', 'turn': 4, 'speaker': 'Nara',
    'written_text': 'Lia. Aenthaelaen Inko.', 'generation_prompt': '[warm] Lia Aenthaelaen eenko',
    'voice_name': 'Ayinde - young British Nigerian', 'voice_id': '77aEIu0qStu8Jwv1EdhX',
    'model_id': 'eleven_v4', 'generation_id': 'iKAk16CmWMcK3xncfScc',
    'flow_id': '6WyNxB9ZiZvAJS43oorH', 'session_id': 'xY37CwkYnIBYPU5gHXgH',
    'original': str(ORIGINAL.relative_to(ROOT)), 'retake': str(RETAKE.relative_to(ROOT)),
    'integrated': str(OUTPUT.relative_to(ROOT)),
    'original_sha256': hashlib.sha256(ORIGINAL.read_bytes()).hexdigest(),
    'retake_sha256': hashlib.sha256(RETAKE.read_bytes()).hexdigest(),
    'integrated_sha256': hashlib.sha256(OUTPUT.read_bytes()).hexdigest(),
    'replacement_start_seconds': 7.32, 'replacement_end_seconds': 9.68,
    'replacement_start_frame': start, 'replacement_end_frame': end,
    'gain': gain, 'edge_fade_seconds': .005,
    'duration_seconds': len(result) / rate, 'frames': len(result),
    'other_turns_unchanged_pcm': True, 'original_preserved': True,
    'technical_checks': 'Mono PCM; duration and all turn boundaries retained; no clipping; unchanged samples outside the replaced turn.',
    'listening_review': 'Pending user listening review.'
}
(WORK / 'scene_30_retake_receipt.json').write_text(json.dumps(receipt, indent=2) + '\n')
print(json.dumps(receipt, indent=2))
