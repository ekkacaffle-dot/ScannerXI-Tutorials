# Tutorial audio polish — January 1, 2027

The live tutorial recordings were revised to address reports of inconsistent voices, unexpected sounds, and music-like audio at the beginning of Merge PDF.

- All 19 previously narrated recordings inspected; original picture stream hashes are unchanged.
- 188 low-level intervals processed conservatively using smooth attenuation; leading and trailing quiet regions silenced where sustained speech-energy estimates allow. Merge PDF begins with digital silence through 1.1 seconds, rather than its unwanted tonal opening. Sign PDF and the replacement Text (OCR) also have their preceding low-level opening silenced.
- Five new takes using the same selected voice reference: ScannerXI Files, Text (OCR), Lock Screen Widgets, Settings, Siri & Shortcuts. The estimated pitch distributions of these tracks are closer to the series baseline; pitch estimation does not establish speaker identity.
- Fixed gain with peak limiting (not automatic gain increases in pauses) targets -19 LUFS. All 19 outputs measured between -19.55 and -19.02 LUFS, and their measured true peaks are no higher than -2.29 dBTP.
- Every timed script cue contains non-silent audio; full audio/video decoding passed for each of the 19 files with no FFmpeg errors. All seven player behavior tests passed. These objective checks cannot verify exact spoken words, perceived voice identity, or removal of artifacts overlapping speech; listening and pronunciation checks are still needed.
- The three unfilmed tutorials and the silent Split PDF tutorial are unchanged. Narration generation for Split PDF was previously blocked; no substitute was generated.
- A new asset version ensures the browser requests the revised player and media rather than reusing its cached audio.

| Tutorial | Integrated loudness (LUFS) | Peak (dBTP) | Recording |
|---|---:|---:|---|
| action-button | -19.09 | -2.94 | Cleaned original |
| add-watermark | -19.02 | -3.75 | Cleaned original |
| compress-pdf | -19.46 | -2.35 | Cleaned original |
| home-screen-widgets | -19.18 | -3.02 | Cleaned original |
| image-to-pdf | -19.36 | -2.97 | Cleaned original |
| import-file | -19.36 | -2.61 | Cleaned original |
| import-photo | -19.29 | -3.00 | Cleaned original |
| lock-screen-widgets | -19.41 | -2.90 | Fresh take |
| math-scan | -19.55 | -2.42 | Cleaned original |
| merge-pdf | -19.22 | -2.92 | Cleaned original |
| organize-pages | -19.20 | -3.07 | Cleaned original |
| pdf-to-excel | -19.19 | -2.51 | Cleaned original |
| pdf-to-image | -19.41 | -2.35 | Cleaned original |
| pdf-to-word | -19.22 | -3.04 | Cleaned original |
| scannerxi-files | -19.26 | -3.08 | Fresh take |
| settings | -19.15 | -2.73 | Fresh take |
| sign-pdf | -19.23 | -2.71 | Cleaned original |
| siri-shortcuts | -19.30 | -2.29 | Fresh take |
| text-ocr | -19.17 | -3.01 | Fresh take |
