# Tutorial #24 — Delete Files & Manage Trash

Created January 1, 2027. Video: `videos/delete-files-manage-trash.mp4`.

- Duration: exactly 90.000 seconds, 2,700 frames at 30 fps.
- Resolution: 1080 × 1920, H.264 High, yuv420p, BT.709 matrix; original libx264 medium / CRF 17 master export and fast-start MP4.
- Audio: original AudioToolbox AAC-LC encoder, 192 kb/s, stereo 48 kHz. No music or effects.
- Narrator: the approved local Kokoro `af_heart`, model v1.0, fixed speed 0.97, `en-us`, unchanged original speech generation and processing. ScannerXI is spoken “Scanner Eleven.” Model and voice-file checksums are recorded beside this report.

## Production reuse

Original production: `ScannerXI-Tutorials-20261230` and its later approved narration project `ScannerXI-Audio-20270101`. Publishing baseline: `8604ed19249eaa7bba8b6f58933b081482cc572d`.

Reused the original `compose.py` drawing functions, SFNS system font and variation weights, light-gray background (#F5F5F7), title/caption styling, device frame, shadows, teal touch marks, chapter fades, app logo and thank-you closing template. The intro uses the existing title/caption template for eight seconds. The closing template holds for the requested five seconds. Reading pauses extend still frames; the app screens and controls are not redrawn. The Trash icon is the latest app's Lucide Trash2 SVG in its exact semantic colors (#DC2626 / #F87171). The small green New badge uses the latest app's badge colors and dimensions.

The 1080 × 1920 master already contains its production phone frame. A scoped player class displays that canvas without adding a second phone frame. The original 23 players retain their original styling.

Latest application source: `/Volumes/ALL DRIVE/ScannerXI-M-Series/NEWBADGE-20270101/worktree`. Native and web source were copied to an isolated build directory and built successfully. The copy's preflight canonical-directory setting was adapted for the temporary build path; application functionality was not changed. No OCR engine, recognition model, production app installation or personal document was modified.

## Actions verified in the actual latest app

An entirely new iPhone 15 Pro Max simulator was created with an initially empty app Documents folder. Four purpose-made sample PDFs from the original production assets were copied there, with Demo-prefixed filenames.

1. Open Demo Weekly Meeting Notes in Files and tap its bottom Delete button. It moves to Trash without a confirmation.
2. Open Files' view/sorting menu → Select, select Demo Community Garden Plan and Demo Equipment Loan Agreement, then tap the red Trash action.
3. Open Settings → Trash and show all three deleted files.
4. Select Demo Weekly Meeting Notes and tap Restore. Its restored contents match the original sample byte-for-byte; the other two files remain in Trash.
5. Tap Select All and the red Trash action. Review the actual “Permanently Delete 2 Files?” warning, then confirm “Delete 2 Files.” The app displays “Trash is Empty.”

There is no separately labeled Empty Trash button in this build: Select All followed by confirmed permanent deletion empties it. The narration and captions describe that real flow. The untouched Demo Travel Guide also matches its initial sample byte-for-byte.

## Validation before publication

- Visually reviewed the complete timeline in one-second samples from 00:00 through 01:29, with higher-resolution review of the app screens, selection states, warning and outro.
- Full video/audio decode completed without errors.
- Original audio-check workflow: Whisper small.en and medium.en both matched all 15 spoken lines, including the brand pronunciation and closing. No narration overlaps or overruns.
- Measured integrated loudness −16.12 LUFS; true peak −2.54 dBFS. Per-channel line levels −19.1 to −19.0 LUFS. Inter-line decoded audio peak below −148 dBFS; click and clipping checks passed.
- Original player behavior suite: 8 passed, 0 failed.
- Chromium: complete 90-second playback at mobile and desktop sizes, no stalls or media/JavaScript errors, unmuted at normal speed. All 2,700 frames decoded; mobile dropped 0, desktop dropped 1 during concurrent validation.
- Layout: iPhone SE, iPhone, iPad and desktop, each light/dark, all 8 checks passed. Correct 24-item list, matching Trash icon, New badge, poster, metadata and captions; no horizontal overflow; playback controls meet 44-point touch targets.
- Safari WebKit: complete 90-second playback at mobile width; correct dimensions, unmuted, no media error or horizontal overflow. One initial waiting event was recorded.
- iPhone Safari simulator: played from 0:00 to 1:30, with middle and end screenshots; the player reached its Replay state.
- Preservation: all 69 pre-existing video/poster/caption files are byte-identical to the publishing baseline; `js/tutorials.js`, holding the original 23 definitions, is byte-identical. Tutorial #24 is appended by a separate script.

Audio validation is machine-based; no claim of a person's listening review or a physical-device playback test is made.

## Publishing

The existing GitHub Pages workflow publishes `main` at repository root (legacy Pages build). Publication proceeds only after the checks above pass. No existing tutorial media is replaced.
