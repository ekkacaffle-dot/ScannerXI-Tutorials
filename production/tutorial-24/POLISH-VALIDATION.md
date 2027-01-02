# Presentation polish — Tutorial #24

Verified before publication against the unmodified Text (OCR) tutorial.

- Removed the extra embedded Trash icon, duplicate title/subtitle and embedded iPhone frame by reusing the existing 90-second screen-only production video. No app action or touch timing was changed.
- Removed Tutorial #24's custom player class and CSS overrides. It now uses the exact same iPhone/frame, spacing, centering and controls as Text (OCR).
- Preserved the website heading, sidebar Trash icon and small green New badge.
- The replacement MP4 has 2,700 frames, exactly 90.000 seconds, 1080 × 2340, matching the existing website media aspect ratio. Its encoded video stream is identical to the existing screen-only render.
- The narration's encoded AAC stream is byte-for-byte identical to the previous tutorial. The spoken script, settings, levels and timing are unchanged.
- All seven tutorial steps, their timestamps, and VTT captions are unchanged.

## Verified comparison and playback

All 12 side-by-side comparisons passed with exact equality of computed styles and measured geometry: phone width/height/center, aspect ratio, frame thickness, corner radius, padding, video dimensions, spacing below the website heading, gap above the controls, control size and button positions. The cases cover iPhone SE, iPhone, iPad and desktop in light/dark mode, plus iPhone and desktop fullscreen in both themes. The fullscreen checks enter real browser fullscreen mode.

Actual fullscreen playback and seeking to 1:15 passed in four additional phone/desktop × light/dark cases. Playback advanced while fullscreen, remained unpaused, and reported no media errors.

The complete corrected 90-second video played to its ended state: all 2,700 frames, no stalls, no media errors, normal speed with narration enabled. A full decode check reported no errors. Visual review covered the screen-only timeline, the closing template and side-by-side browser screenshots. The original player behavior suite passed all 8 tests.

All 69 original tutorial video/poster/caption assets are unchanged. `js/tutorials.js`, containing their definitions, is unchanged. The shared player additions only permit a new cache version for Tutorial #24; the other tutorials retain their existing media URLs and player styling.

See `polish-validation-evidence.json` for the measured reference/corrected values, stream checksums and playback results. The publishing workflow remains GitHub Pages from `main` at repository root.
