# English narration review — January 1, 2027

19 of the 20 finished recordings have English voiceover. The same approved voice is used throughout. Spoken scripts specify **Scanner Eleven** (including **Scanner Eleven Files**); written branding remains **ScannerXI**. PDF to Word is the corrected pilot. Split PDF remains silent because the voice-generation service blocked that request; no replacement voice was used. The three unfilmed camera tutorials remain unchanged.

## Media checks

- Original Git blob SHA verified for all 20 recordings. Every narrated output preserves its original H.264 picture stream byte-for-byte (stream SHA-256), original 1080 × 2340 portrait dimensions, duration, and closing card.
- Narration is embedded AAC audio, with English WebVTT sidecar captions and embedded English text subtitles. No music or new visual scenes.
- Measured audio duration matches picture duration within 0.08 s for all narrated videos. Each timed cue of the 18 newly generated voiceovers contains non-silent audio; these checks do not prove that the exact script was spoken or aligned correctly.
- Loudness and peak headroom were normalized. The corrected pilot is retained as approved.
- Full audio and video decoding passed for all 19 narrated MP4s, with zero FFmpeg errors.
- Six dependency-free player tests and JavaScript syntax checks pass.
- Listening and checking pronunciation, caption timing and actual browser/iPhone playback are still necessary before live publication.

| Tutorial | Duration (s) | Audio peak (dBFS) | RMS (dBFS) |
|---|---:|---:|---:|
| action-button | 34.10 | -4.91 | -20.76 |
| add-watermark | 34.73 | -4.22 | -21.35 |
| compress-pdf | 34.23 | -2.35 | -18.30 |
| home-screen-widgets | 38.60 | -1.93 | -18.08 |
| image-to-pdf | 34.53 | -2.42 | -18.15 |
| import-file | 38.27 | -2.31 | -19.26 |
| import-photo | 34.10 | -2.36 | -19.19 |
| lock-screen-widgets | 41.53 | -2.36 | -19.10 |
| math-scan | 34.33 | -2.35 | -18.87 |
| merge-pdf | 34.13 | -2.19 | -20.30 |
| organize-pages | 34.10 | -2.35 | -18.08 |
| pdf-to-excel | 40.67 | -2.23 | -19.72 |
| pdf-to-image | 38.10 | -2.50 | -19.50 |
| pdf-to-word | 39.73 | -1.78 | -21.00 |
| scannerxi-files | 34.33 | -2.05 | -17.75 |
| settings | 38.40 | -2.41 | -20.20 |
| sign-pdf | 35.10 | -2.03 | -18.64 |
| siri-shortcuts | 34.03 | -2.47 | -19.37 |
| text-ocr | 31.57 | -2.50 | -20.37 |
