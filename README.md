# Egor Verkhovykh · Portfolio

[Visit the portfolio](https://gdfaler.github.io/) · [Try the demos](https://gdfaler.github.io/#projects) · [About](https://gdfaler.github.io/#about)

Six interactive project demos, an About section and individual project notes. Built with HTML, CSS and JavaScript. The site and its six demos use a single dark, monochrome palette. Images, video and icons are bundled. No package manager, build step, tracking or API keys required.

Drag the silver EV signature to rotate it. Scroll to turn it into a flowing waveform, then try each project. Reversing the scroll reverses the transition. When you stop scrolling, the closest demo takes over. The Projects link skips the introduction. Use the category filters, the project timeline or the Prev and Next controls to browse the demos directly. Reduced motion and short screens use a simpler layout.

## Try it locally

From the repository root run `python3 -m http.server 8000 --bind 127.0.0.1` and open [the local site](http://127.0.0.1:8000/). Use the expand button beside any hint to enlarge a working demo. Press Escape or click the close button to return.

## Deployment

GitHub Pages publishes the repository root on every push to `main`. The empty `.nojekyll` file keeps the static files intact. The social preview uses `assets/egor-verkhovykh.png` at 1200 × 630. If the domain changes, update the absolute URLs in `index.html`.

## Editing the site

- `catalog.js` holds project descriptions, repository links and release settings. Verify the latest release before enabling a new app download.
- `site.js` handles navigation, scroll transitions, filters and project pages. Layout and responsive styles live in `style.css`.
- `reel.js` animates an icon for each app, clips the outgoing and incoming demos and releases inactive controls.
- `weave.js` builds the signature from the header’s SVG path, draws its silver threads in WebGL and provides a canvas fallback.
- `desktop.js` and `desktop.css` define the shared stage and the DynamicIsland, TorrentPlayer and ClipShot demos.
- `monitor.js` and `monitor.css` implement the HWMonitor simulation.
- `lab.js` and `lab.css` implement Burmalstu and GDF AI. `icons.js` defines interface icons.

## What the demos do

- HWMonitor uses simulated workloads and sensor readings. Enable auto-cooling and compare the Overview and Processes views. The site has no access to the visitor’s processes.
- DynamicIsland simulates two silent tracks with a scrubber and an animated visualizer. Pick a time, collapse the island, then tap the bubble to switch between music and a countdown. Changing audio outputs only affects the preview.
- TorrentPlayer plays an original, silent 20-second animation. Seek past the buffered range to see the simulated piece cache move to the new playhead position. The browser only fetches the bundled MP4. The full-screen control is disabled in the player. You can still enlarge the demo from the portfolio page.
- ClipShot uses a local photo and an in-page clipboard. Select an area or choose Full Screen, then paste into the Notes mockup. The visitor’s desktop and system clipboard stay private.
- Burmalstu uses a fictional one-day schedule. Try adding a study session at 12:00 to see a conflict, then at 16:00 to confirm the draft. The demo lists the titles, authors and years of five translated book records as plain text. All external links on the site lead to GitHub.
- GDF AI matches questions against an English adaptation of training examples. It stores chats in memory for the current preview. No model weights or inference service are bundled.
