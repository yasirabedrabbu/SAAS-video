"""Creates public/audio/timing.json with word times matched to the exact script."""
import json
import re
from difflib import SequenceMatcher
from faster_whisper import WhisperModel

source = open("src/data/script.ts", encoding="utf-8").read()
script = [w for line in re.findall(r'text:\s*"([^"]*)"', source) for w in line.split()]


def clean(word):
    return re.sub(r"[^a-z0-9]", "", word.lower())


model = WhisperModel("small.en", device="cpu", compute_type="int8")
segments, _ = model.transcribe("public/audio/Saas_Voice.mp3", word_timestamps=True)

heard, times = "", []
for segment in segments:
    for w in segment.words:
        chars = clean(w.word)
        step = (w.end - w.start) / max(1, len(chars))
        for i, c in enumerate(chars):
            heard += c
            times.append((w.start + i * step, w.start + (i + 1) * step))

wanted = "".join(clean(w) for w in script)
mapping = {}
for block in SequenceMatcher(None, wanted, heard, autojunk=False).get_matching_blocks():
    for k in range(block.size):
        mapping[block.a + k] = times[block.b + k]

words, pos = [], 0
for text in script:
    n = len(clean(text))
    hits = [mapping[i] for i in range(pos, pos + n) if i in mapping]
    pos += n
    words.append({"text": text,
                  "start": hits[0][0] if hits else None,
                  "end": hits[-1][1] if hits else None})

missing = [w["text"] for w in words if w["start"] is None]
for i, w in enumerate(words):
    if w["start"] is None:
        w["start"] = words[i - 1]["end"] if i else 0.0
        later = next((x["start"] for x in words[i + 1:] if x["start"] is not None), w["start"] + 0.3)
        w["end"] = min(later, w["start"] + 0.4)

with open("public/audio/timing.json", "w", encoding="utf-8") as f:
    json.dump({"words": words}, f, indent=2)
print(f"Aligned {len(words)} words. Interpolated: {missing}")