# ScannerXI-Tutorials
Free interactive visual guides for ScannerXI

Live: https://ekkacaffle-dot.github.io/ScannerXI-Tutorials/

Static HTML, CSS and JavaScript with no build step, packages or tracking. Open `index.html` to preview.
Add `?theme=light` or `?theme=dark` to force an appearance.

All 24 videos are finished and have English narration by one voice.

Scan Document, Business Card and QR & Barcode were made in the iPhone simulator with a simulated camera picture: computer-drawn demo pages on a desk, not a filmed table. The app's own screens and its page cropping, card reading, saving, contact sheet and history are real; page tracking and code reading ran on the simulated picture through a recording-only build.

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

See [English narration](NARRATION-REVIEW.md) for the current voice, its checks and the silent backup.

[The audio polish review](AUDIO-POLISH-REVIEW.md) describes an earlier narration that is no longer used.

Tutorial #24: [Delete Files & Manage Trash](https://ekkacaffle-dot.github.io/ScannerXI-Tutorials/#delete-files-manage-trash), 90 seconds at 1080 × 2340. Recorded in an isolated simulator from the January 1 latest app source; only demo files were used. [Production and validation](production/tutorial-24/VALIDATION.md).
