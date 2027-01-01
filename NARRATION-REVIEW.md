# English narration — January 1, 2027

All 23 videos have one narrator: the same voice (Kokoro, `af_heart`, Apache 2.0), the same speaking speed and the same loudness. There is no music and there are no sound effects. “ScannerXI” is written as always and spoken “Scanner Eleven”. Every video ends with “Thank you for using Scanner Eleven.”

- Each step has its own line, placed to match the action on the screen. No line overlaps another.
- The picture of every video is copied unchanged from the silent version (same stream checksum, size and length).
- Loudness is −16 LUFS (−16.0 to −16.2), true peak at most −2.5 dB, and there is digital silence between the lines.
- Two speech recognizers (Whisper small.en and medium.en) wrote down every line of every finished file. All of them match the script.
- The captions contain the spoken words.
- These are measurements. They do not replace listening by a person.

The words and times are in `narration-scripts.json`; checksums and levels are in `narration-media-manifest.json`. The silent versions of the first 20 are kept under the Git tag `silent-backup-20270101`.

`AUDIO-POLISH-REVIEW.md` and `audio-polish-manifest.json` describe an earlier narration that is no longer used.
