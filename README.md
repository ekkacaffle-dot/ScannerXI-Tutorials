# ScannerXI-Tutorials
Free interactive visual guides for ScannerXI

Live: https://ekkacaffle-dot.github.io/ScannerXI-Tutorials/

Static HTML, CSS and JavaScript with no build step, packages or tracking. Open `index.html` to preview.
Add `?theme=light` or `?theme=dark` to force an appearance.

20 of 23 videos are finished. All 20 completed tutorial videos are temporarily silent while narration is being revised. Video, captions and steps are unchanged. Not finished yet: Scan Document, Business Card, QR & Barcode. The page marks them.

| File | Purpose |
|---|---|
| `index.html`, `css/library.css`, `js/library.js` | Video library: list, search and player |
| `js/tutorials.js` | The tutorials, their steps and times |
| `videos/` | Videos, first pictures and captions |
| `widget-guide.html`, `css/styles.css`, `js/tutorial.js`, `js/screens.js`, `js/icons.js` | Animated widget guide |
| `assets/app-logo.png` | ScannerXI logo |
| `THIRD-PARTY-NOTICES.txt` | Lucide license notices |

## Tutorial quality
See [the tutorial quality review](TUTORIAL-QUALITY-REVIEW.md) for the current audit, remaining filming, and the original narration proposal. Run the dependency-free player behavior tests with `node --test tests/library.test.cjs`. Real browser and iPhone playback tests are still required before publishing the review branch.

See [English narration review](NARRATION-REVIEW.md) for the historical voiceover status, measured media validation and remaining listening checks.

See [the updated audio polish review](AUDIO-POLISH-REVIEW.md) for the pre-silence audio cleanup, consistent measured levels and five revised narrations.
