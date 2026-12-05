# Explainer videos — booking + salon side

Vertical (1080×1920, 30 fps) Remotion videos built from real captures of the Élégance demo.
Six outputs: a 60 s explainer and an 18 s short, each in French, English and Arabic.

```bash
pnpm install
pnpm sfx           # synthesizes the music bed + sound effects → public/sfx/ (no samples, no licences)
pnpm music         # downloads the music beds (mixkit.co) → public/music/
pnpm vo            # narration with Microsoft neural voices (Denise / Ava / Amina, via `uvx edge-tts`) → public/vo/, durations → src/timing.json
pnpm studio        # preview
pnpm render:all    # everything: out/ (Instagram/TikTok, ends on "Lien en bio") and out/in-person/ (ends on the QR code)
```

- **Narration** = `src/script.json`: each scene's lines per language (`fr`, `en`, `ar`) and the short's five lines
  (`short`). Scene cuts and captions follow each line's audio length, so editing a line and re-running `pnpm vo`
  re-times everything. A line never starts before the action it describes (`CHUNK_MIN_AT` in `src/timeline.ts`).
- **Voices:** `engine` and `edge` in `src/script.json` (voice and speed per language; list them with
  `uvx edge-tts --list-voices`). Each scene is spoken as one passage and cut into its lines at the word timings
  (`scripts/vo_edge.py`). `"engine": "say"` goes back to the Mac's built-in voices (offline). edge-tts is an
  `pnpm vo fr` re-speaks one language only. Avoid the `…MultilingualNeural` voices for French: Vivienne read
  "Essayez la démo" with a Spanish accent. edge-tts is an
  unofficial client of Microsoft's service: fine for drafts, check the licence (or use Azure Speech) before paid ads.
- **Music:** `TRACKS` in `src/Explainer.tsx`; the default is "Majestic" (Diego Nava). Try another with
  `--props='{"lang":"fr","ctaUrl":"","music":"house-02"}'` (`house-02`, `see-line-funk`, `majestic`, `synth`).
  The tracks in `public/music/` (fetched by `pnpm music`, not committed) are from mixkit.co under the Mixkit Stock Music Free License (online videos
  and ads, no credit needed; not TV, radio, CD or games). To add one: drop the mp3 there, add it to `TRACKS` and
  the `music` enum, and set `gain` so it is as loud as the others.
- **Name and ending:** the product name is `BRAND` in `src/copy.ts`; `"say"` in `src/script.json` is how the voice
  should spell it per language (captions keep "Le Carnet Doré"). The `cta` prop picks the ending: `bio` ("Lien en bio",
  for phones, where nobody can scan their own screen) or `qr` (QR code + address, to show in person).
- **Real voice-over:** record one WAV per line at the same paths (`public/vo/<lang>/<scene>-<line>.wav` and
  `public/vo/<lang>/short-<n>.wav`), then `node scripts/vo.mjs --measure-only`.
- **On-screen words:** `src/copy.ts`. The demo address on the end card and in the QR code is `DEMO_URL` there;
  override per render with `--props='{"lang":"fr","ctaUrl":"example.dz"}'`.
- **Screens:** `public/shots/`, `public/flow/` (French) and `public/flow/ar/` (Arabic): 390 px-wide captures at 3×.
  `flow/` holds one image per UI state; scenes swap them on each tap, scroll the tall ones and slide sheets up.
  Every tap/scroll position is in `src/flow.ts` (app CSS px, measured with getBoundingClientRect when capturing).
  English uses the French screens (the app has no English). Stats show October (up on September).
- **The short** (`buildShort` in `src/timeline.ts`) replays scenes of the long version faster (`SpeedCtx`) with its
  own voice lines, then its own end card. Scenes read time with `useF()`, never `useCurrentFrame()`.

## Launch film (60 s, no narration)

`pnpm render:all` → `out/launch-fr-{9x16,1x1}.mp4` (Reels/TikTok, feed) and `out/in-person/launch-fr-{9x16,16x9}.mp4`. All of it is
`src/Launch.tsx`: hook (0–4 s) → tease close-ups (4–12 s) → the site snaps in on the music's drop (12 s) → feature
montage, faster as it goes (16–52 s) → end card with the free month, QR code and "Essayez la démo" (52–60 s).

- **Music leads.** "Let's Move" (Michael Ramir C., mixkit.co, Mixkit Stock Music Free License) is 120 bpm with its
  drop at 16.0 s; the film starts it 4 s in (`TRACK_OFFSET`), so every cut in `CUTS` sits on the beat grid
  (1 beat = 15 frames, 1 bar = 60). Changing the track means re-measuring its tempo and drop and moving `DROP`/`END`.
- **Aspects:** `layoutOf()` places the words and the phone per aspect; the 9:16 layout keeps clear of the top ~12%
  and bottom ~18% (platform buttons). Words are French only (`W` at the top of the file).
- The revenue shown is the demo's figure, counted up on its own: the demo's stats screen shows the month down on the
  month before, so it is not used.
