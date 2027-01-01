# ScannerXI tutorial quality review — December 31, 2026

> Historical baseline and review changes below. Current narration work is described in [English narration review](NARRATION-REVIEW.md).

## Verified baseline
- The public library lists 23 tutorials. It contains 20 MP4s, 20 JPEG posters and 20 English VTT caption files.
- The live PDF to Word tutorial played in a desktop Chrome session. Its recording is 1080 × 2340 portrait, approximately 39.7 seconds.
- The repository metadata of 18 videos was independently inspected. Each is 1080 × 2340, is approximately 31.6–40.7 seconds long and contains a video track only (no audio track). The GitHub connector could not retrieve the two larger Home Screen Widgets and Lock Screen Widgets MP4s; their actual stream properties were not confirmed.
- All 154 instructional caption cues match the chapter timestamps and text in the catalog, with an additional thank-you caption for each video. Existing files remain in place.
- Update, January 1, 2027: the last three videos are finished. Scan Document, Business Card and QR & Barcode were made in the iPhone simulator with a simulated camera picture: computer-drawn demo pages on a desk, not a filmed table. The app's own screens and its page cropping, card reading, saving, contact sheet and history are real; page tracking and code reading ran on the simulated picture through a recording-only build. Do not present them as filmed demonstrations.

## Changes in this review
- Sixteen app tutorials now use distinct preview images taken from the recordings themselves, rather than generic home-screen frames. Four widget/shortcut posters are unchanged. No MP4s were altered.
- The player is prepared for narrated MP4s: user-initiated playback is no longer forced silent, and the sound control appears when audio is known or detected. No artificial browser speech or background music is added.
- Selectable captions, playback speed, complete clickable chapter instructions, actual media duration after metadata loads, explicit retry feedback, and better handling of the first poster.
- More useful desktop side-by-side reading layout, and compact controls at the smallest mobile width. Original ScannerXI branding, the existing 23 tutorial links and category navigation are retained.
- OCR, Math Scan, Word and Excel instructions encourage users to verify the result rather than implying perfect recognition. The matching VTT and catalog text remain synchronized.

## Validation
- All 16 locally inspected application MP4s match the original Git blob hashes and decode to H.264 1080 × 2340; all new JPEGs were extracted from those originals, checked for successful decoding at 720 × 1560, and visually reviewed together.
- All 20 caption files checked against the catalog; 154 chapter cues and 20 ending cues.
- Five dependency-free player behavior tests pass with a mock DOM: direct navigation, play/pause and poster state, captions, rates and audio availability, search, route changes, seek before metadata, error feedback, mobile back and theme query handling.
- JavaScript syntax checks pass.
- The original live page played in Chrome. The edited branch has **not** been visually or interactively verified in a real browser: the local Chromium installation did not contain its executable. Mobile Safari/iPhone playback and fullscreen must still be manually checked before publishing.

## Next production steps
1. Confirm the English narrator and approve one timed PDF to Word pilot (see below).
2. Add synchronized dry voiceover to the 20 completed MP4s, preserving all original picture frames and the ending card. Use one consistent voice, intelligible instructions, comfortable pauses, accessible captions synchronized to the new speech, and no distracting music.
3. Re-record PDF to Word, Text (OCR), Math Scan, PDF to Excel and Settings if their current device screens differ from the recorded versions. Do not advertise experimental recognition accuracy as validated. Demonstrate representative, successful results and explicitly review outputs.
4. Film the final three tutorials on an unlocked iPhone using prepared fictional demo documents and a harmless sample QR code. Keep every video approximately 30–45 seconds, original ScannerXI visual identity, readable touch indicators, and the existing closing line.
5. Test on actual iPhone Safari and desktop Chrome with playback, captions, seeking, orientation changes, volume, fullscreen, light/dark appearance, slow connection, and every deep link. Confirm audio tracks and end cards, then publish.

### PDF to Word voiceover pilot (proposed, not recorded)
The existing visual chapters run on the following time ranges; these compact narration lines are a starting script. Final cue timings must be aligned against the actual recording and checked by listening.

| Start | End | Spoken line |
|---:|---:|---|
| 0.0 | 2.48 | Open Tools in ScannerXI. |
| 2.48 | 5.62 | Choose PDF to Word. |
| 5.62 | 10.58 | Open ScannerXI Files and select your PDF. |
| 10.58 | 14.40 | Tap Convert to Word. |
| 14.40 | 18.57 | Review the detected tables and correct them if needed. |
| 18.57 | 20.65 | Create the Word document. |
| 20.65 | 24.20 | Tap Open File to view it. |
| 24.20 | 29.38 | Check the text and tables against your original PDF. |
| 29.38 | 35.53 | Use Share to send or save your Word document. |
| 36.13 | 38.93 | Thank you for using ScannerXI. |

Keep the picture unmodified in the pilot and render a separate version for review before replacing the existing MP4. Do not use a voice or recording the user has not approved for this tutorial series.
