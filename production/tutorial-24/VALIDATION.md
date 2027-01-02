# Tutorial #24 — Delete Files & Manage Trash

Current presentation: screen-only video, using the same website iPhone frame and player as Text (OCR). The earlier embedded phone frame, extra Trash icon, title and subtitle have been removed. The website heading, red sidebar icon and green New badge remain.

Video: `videos/delete-files-manage-trash.mp4`. Duration remains exactly 90.000 seconds (2,700 frames, 30 fps). Resolution now matches the existing 23 website videos: 1080 × 2340. H.264 High, yuv420p, the original screen-only production export (libx264 medium, CRF 22), fast-start MP4. The original encoded AAC narration is copied without alteration.

See [the presentation polish validation](POLISH-VALIDATION.md) for side-by-side geometry, appearance, fullscreen and playback results. The older `validation-evidence.json` records the initial framed export's quality checks; narration and tutorial action timings remain unchanged.

## Original recording and narration

The supplied latest application source was `/Volumes/ALL DRIVE/ScannerXI-M-Series/NEWBADGE-20270101/worktree`. It was built in an isolated directory and recorded in a newly created iPhone simulator whose Documents folder was initially empty. Four purpose-made demo PDFs from the existing production assets were used. One file was deleted, two were deleted together, one was restored, and the remaining two were permanently deleted after the actual confirmation warning. Restored and untouched sample contents were verified byte-for-byte. No application functionality, OCR engine, recognition model or personal document was modified.

The approved narrator remains Kokoro `af_heart`, fixed speed 0.97, US English, with ScannerXI spoken “Scanner Eleven.” No music or effects. Narration was originally checked by Whisper small.en and medium.en on every line; both matched. Integrated loudness −16.12 LUFS, true peak −2.54 dBFS, click/clipping and overlap checks passed. The current audio stream has the identical encoded SHA-256 checksum, so those narration checks remain applicable.

Original production resources: `ScannerXI-Tutorials-20261230` and `ScannerXI-Audio-20270101`. The existing screen-only render and its real touch animations are reused unchanged. The closing logo and thank-you template remain.

## Preservation

All 69 video/poster/caption files belonging to the original 23 tutorials are byte-identical to the original publishing baseline. Their definitions in `js/tutorials.js` are unchanged. Tutorial #24's steps, times, duration, narration and VTT captions are unchanged by this polish. Only its presentation, thumbnail and cache version change.

Audio validation is machine-based; no physical-device listening review is claimed.
