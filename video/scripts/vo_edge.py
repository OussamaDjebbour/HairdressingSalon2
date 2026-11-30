"""Narration with Microsoft neural voices (edge-tts). Run through `pnpm vo` (scripts/vo.mjs), not directly.

Each scene is spoken as ONE passage, so the intonation runs across its caption lines, then cut into one WAV per
line at the word timings the service returns. Output: public/vo/<lang>/<scene>-<line>.wav and short-<n>.wav.
Needs macOS `afconvert` (mp3 -> wav). Voices and speeds: "edge" in src/script.json.
"""
import asyncio, json, re, subprocess, sys, tempfile, wave
from pathlib import Path
import edge_tts

ROOT = Path(__file__).resolve().parent.parent
SCRIPT = json.loads((ROOT / "src/script.json").read_text(encoding="utf8"))
CFG = SCRIPT["edge"]
SAY = SCRIPT.get("say", {})  # per language: how to spell a word for the voice (captions keep the written form)
LEAD, TAIL, FADE = 0.04, 0.16, 0.012  # seconds kept before the first word / after the last, and the edge fade
WORD = re.compile(r"\w", re.UNICODE)


def words(text):
    """Spoken words of a line, counted the way the service reports them (bare punctuation is not a word)."""
    return [w for w in text.split() if WORD.search(w)]


async def speak(lang, text, mp3):
    """Synthesizes `text`; returns [(start, end)] in seconds for each word."""
    com = edge_tts.Communicate(text, CFG["voices"][lang], rate=CFG["rate"][lang], boundary="WordBoundary")
    marks = []
    with open(mp3, "wb") as f:
        async for chunk in com.stream():
            if chunk["type"] == "audio":
                f.write(chunk["data"])
            elif chunk["type"] == "WordBoundary":
                marks.append((chunk["offset"] / 1e7, (chunk["offset"] + chunk["duration"]) / 1e7))
    return marks


def write_clip(pcm, rate, a, b, out):
    """Writes samples [a, b) seconds of mono 16-bit `pcm` with short fades."""
    n = len(pcm) // 2
    i0, i1 = max(0, int(a * rate)), min(n, int(b * rate))
    clip = bytearray(pcm[i0 * 2 : i1 * 2])
    fade = min(int(FADE * rate), (i1 - i0) // 2)
    for k in range(fade):
        for pos in (k, i1 - i0 - 1 - k):
            v = int.from_bytes(clip[pos * 2 : pos * 2 + 2], "little", signed=True)
            clip[pos * 2 : pos * 2 + 2] = int(v * k / fade).to_bytes(2, "little", signed=True)
    out.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(out), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(rate)
        w.writeframes(bytes(clip))


async def passage(lang, lines, outs, tmp):
    """Speaks `lines` as one passage and cuts it into `outs`. Falls back to one request per line if the word
    count of the answer doesn't match (then the cut points can't be trusted)."""
    for written, spoken in SAY.get(lang, {}).items():
        lines = [l.replace(written, spoken) for l in lines]
    counts = [len(words(l)) for l in lines]
    mp3 = tmp / "p.mp3"
    marks = await speak(lang, " ".join(lines), mp3)
    if len(marks) != sum(counts):
        if len(lines) == 1:
            marks, counts = [marks[0][:1] + marks[-1][1:]], [1]
        else:
            print(f"  word count mismatch ({len(marks)} vs {sum(counts)}), line by line: {lines[0][:30]}…", file=sys.stderr)
            for l, o in zip(lines, outs):
                await passage(lang, [l], [o], tmp)
            return
    wav = tmp / "p.wav"
    subprocess.run(["afconvert", "-f", "WAVE", "-d", "LEI16@44100", "-c", "1", str(mp3), str(wav)], check=True)
    with wave.open(str(wav), "rb") as w:
        rate, pcm = w.getframerate(), w.readframes(w.getnframes())
    total = len(pcm) / 2 / rate
    at = 0
    for i, (count, out) in enumerate(zip(counts, outs)):
        first, last = marks[at], marks[at + count - 1]
        prev_end = marks[at - 1][1] if at else 0.0
        next_start = marks[at + count][0] if at + count < len(marks) else total
        a = max(first[0] - LEAD, (prev_end + first[0]) / 2, 0.0)
        b = min(last[1] + TAIL, (last[1] + next_start) / 2 if i < len(counts) - 1 else total)
        write_clip(pcm, rate, a, b, out)
        at += count


async def main():
    with tempfile.TemporaryDirectory() as d:
        tmp = Path(d)
        for lang in [l for l in ("fr", "en", "ar") if l in sys.argv[1:]] or ("fr", "en", "ar"):
            vo = ROOT / "public/vo" / lang
            for s, scene in enumerate(SCRIPT["scenes"]):
                await passage(lang, scene[lang], [vo / f"{s}-{c}.wav" for c in range(len(scene[lang]))], tmp)
            short = [slot[lang] for slot in SCRIPT["short"]]
            await passage(lang, short, [vo / f"short-{i}.wav" for i in range(len(short))], tmp)
            print(f"{lang}: {CFG['voices'][lang]} done")


asyncio.run(main())
