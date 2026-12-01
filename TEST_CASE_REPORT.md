# Immersive Test Case Report

## Implementation checkpoint 1

Production build compiled and passed TypeScript. An initial Playwright invocation used the CLI copy with a different version from the test runner and was corrected to use the installed `@playwright/test` CLI. A simultaneous test-output cleanup interrupted the first lint scan.

Chrome production smoke and regression run: **6 passed, 4 failed**. Search, upload, playlist persistence, bookmarks, queue navigation, scroll reversal, canvas continuity and measured audio response passed in desktop and Pixel 7 emulation. Axe flagged the mini-player visible text missing from its accessible name in both projects. The 320 px fallback test found 7 px of horizontal overflow in both projects. The name, playlist card sizing, and narrow navigation were corrected for the next checkpoint.

Original software-rendered scroll pass, Chrome 158 and SwiftShader, local production server, no throttling:

| Profile | LCP | CLS | Scroll frame time p95 | Canvas pixels | JS transferred |
|---|---:|---:|---:|---:|---:|
| 1440 × 900 desktop | 1392 ms | 0 | 173.4 ms | 1,148,532 | 396,475 B |
| Pixel 7 emulation | 400 ms | 0 | 69.5 ms | 629,392 | 396,475 B |

Software p95 missed the proposed targets. The next checkpoint reduces the software pixel budget, moves normal calculations to the vertex shader, and scales the shape down to leave more room for the interface.

## Implementation checkpoint 2

Production build passed. The full browser suite returned **11 passed, 3 failed**. All supported widths fit, and queue transitions, theme changes, seeking, mute, and volume checks passed. Axe still flagged the manually composed player name, and one Pixel 7 run reported a stale audio level after pause. The next checkpoint uses the link's visible content as its accessible name, adds the static scene fallback, and publishes the final decayed audio value when rendering settles.

## Implementation checkpoint 3

Lint and production build passed. All **14 Playwright cases passed** on the production preview across desktop Chrome and Pixel 7 emulation. The suite checks axe on all three screens, keyboard focus and queue dismissal, browser Back, playback persistence across screens, local import and validation, search, playlist editing and persistence, queue advancement, seek, mute, desktop volume, bookmark persistence, theme changes, forward and reverse scroll, canvas identity, sound response and decay, motion preferences, and the static WebGL fallback. Layout checks cover 320, 390, 768, 820, 1024, and 1440 px.

## Final checkpoint

The canvas avoids React rerenders on routine audio time updates and skips identical scene attribute writes. Lint and the production build passed. The full suite passed **14 of 14** again on the final production preview at `http://127.0.0.1:3077/`.

| Test | Expected behavior | Desktop | Pixel 7 emulation |
|---|---|---|---|
| Accessibility | Library, Upload, and Player have no reported axe A/AA violations | Pass | Pass |
| Library | Filter tracks, reject an unsupported file, import an audio file, edit a playlist, and persist changes | Pass | Pass |
| Navigation | Open Player and Upload with music playing, dismiss the queue with Escape, and use browser Back | Pass | Pass |
| Saved moments | Save a timestamp and find it again after a reload | Pass | Pass |
| Scene | Scroll forward and backward without remounting the canvas, react to sound, decay on pause, and honor the motion control | Pass | Pass |
| Compatibility | Direct player link, reduced motion, and a static backdrop when WebGL is unavailable | Pass | Pass |
| Audio and theme | Queue add and remove, track advancement, accent change, seeking, mute, and volume where shown | Pass | Pass |
| Responsive layout | Three screens have no horizontal overflow at 320, 390, 768, 820, 1024, and 1440 px | Pass | Pass |

Chrome 158 production measurements, local server without throttling. Each scroll measurement sweeps the library from top to bottom over 1.7 seconds. JS transfer includes the application and the lazy scene chunk. The still fallback is 3,616 bytes.

| Render profile | LCP | CLS | Scroll frame p95 | Canvas pixels | Result against scroll target |
|---|---:|---:|---:|---:|---|
| Intel UHD, desktop 1440 × 900 | 592 ms | 0 | 14.0 ms | 848,848 | Pass |
| Intel UHD, Pixel 7 viewport/input emulation | 156 ms | 0 | 7.1 ms | 438,944 | Pass on host GPU |
| SwiftShader, desktop 1440 × 900 | 1664 ms | 0 | 159.6 ms | 259,532 | Above target |
| SwiftShader, Pixel 7 emulation | 516 ms | 0 | 97.2 ms | 259,539 | Above target |

The software runs transferred 396,830 bytes of JS. Pixel 7 emulation used the desktop host GPU and does not establish physical phone performance. Safari and physical mobile hardware were not measured in this run.

## Catalog and finale checkpoint

The production build and lint passed. The first complete catalog iteration passed **18 of 18 Playwright cases**. It includes an Audius primary-stream outage simulation, recovery through the alternate host, and a nonzero visualizer signal from the recovered track. The finale test checks that the section is directly after the footer, scroll progress changes in both directions, the return control works, and reduced motion leaves the text readable.

An independent smoke test used live Audius from the production preview. “Fer Bronckers - Drunken Banana” played and reached the active 3D analyser. The bundled CC0 Goldberg recording also played and reported a duration of 165.47 seconds. Neither flow triggered page errors. Desktop and Pixel 7 screenshots confirmed the main sculpture has its own space and the finale is reachable directly.

The final regression run passed **20 of 20 cases**, including playlist creation, rename, membership persistence, and deletion while the local catalog was playing during an Audius outage. A 1.7-second sweep from the finale's entry point to the bottom finished with full animation progress on both viewport profiles. Chrome on the Intel UHD host measured a 14.1 ms p95 frame interval at desktop size and 7.1 ms under Pixel 7 viewport emulation. Physical mobile hardware and Safari remain unmeasured.

The footer uses provider and recording links verified for this build. Publishing contact and social links requires project-owned details.

## Favicon, cursor motion, and Audius links

Lint and the production build passed. The full Playwright suite passed **24 of 24 cases** on the production preview.

| Test | Desktop Chrome | Pixel 7 emulation |
|---|---|---|
| Browser tab metadata points to the new PNG, which returns HTTP 200 | Pass | Pass |
| Cursor movement deforms the sculpture, leaving lets it settle, and changing system reduced motion clears the effect | Pass | Pass |
| Official Audius links and alternate-stream recovery with audio reactivity | Pass | Pass |

Live Audius playback of “Fer Bronckers - Drunken Banana” produced an analyser reading of 0.71. Its public track details and the official help page returned HTTP 200. The audius.co website block for the reported Ray ID remains a provider-side issue.

A 1.8-second cursor sweep at 1440 × 900 on the Intel UHD host measured a 13.9 ms p95 frame interval over 232 intervals, with an 848,848-pixel canvas. Physical mobile hardware was not measured.

## Track Library glass finish

Production build, lint, and all **28 Playwright checks** passed on 1 December 2026. The panel uses a 66–72% plum tint with an 8 px backdrop blur. The search field and track rows retain their own solid surfaces. The panel uses a solid gradient when the browser does not support blur or requests reduced transparency.

| Case | Procedure and expected result | Desktop Chrome | Pixel 7 emulation |
|---|---|---|---|
| TL-01 | Open `/#library`. Verify a translucent panel fill, 8 px blur, and fully opaque foreground content. | Pass | Pass |
| TL-02 | Emulate reduced transparency. Verify the panel switches to a solid gradient, with no blur and search still visible. | Pass | Pass |
| TL-03 | Tab from the library heading to search. Verify focus, search for an unmatched term, then clear it. | Pass | Pass |
| TL-04 | Play Digital Horizon with Enter, queue the bundled Goldberg variation, then confirm it appears in Up next. | Pass | Pass |
| TL-05 | Review before and after screenshots and run the existing accessibility and responsive checks. | Pass | Pass |

The automated axe scan reported zero WCAG A/AA violations. The responsive suite checked widths from 320 to 1440 px. A 1.7-second sweep from the hero into the glass panel measured 13.9 ms p95 frame intervals at 1440 × 900 and 7.1 ms in Pixel 7 emulation on the same desktop host. The measurement describes this build on the test host. Physical mobile devices and other browser engines were outside this run.

## Playlist card glass finish

The production build, lint, and all **28 Playwright checks** passed. Visual comparison at 1440 × 900 and in Pixel 7 emulation confirmed that the artwork remained sharp, the titles were legible over the darker lower edge, and the Playlists heading cleared the sticky header when opened directly.

| Case | Desktop Chrome | Pixel 7 emulation |
|---|---|---|
| Cards use the library's 8 px backdrop blur and switch to a solid fill with reduced transparency | Pass | Pass |
| Artwork loads and all three built-in titles remain legible | Pass | Pass |
| Minimum sampled title contrast across the three built-in cover images | 10.90:1 | 11.37:1 |

Contrast was estimated from the brightest background pixel within each title's bounds, sampled with the text hidden. The blur radius was verified from the browser's computed style. Browser checks used Chrome and desktop-hosted mobile emulation.

## Enlarged player and queue glass finish

The production build, lint, and all **30 Playwright checks** passed. Before-and-after captures with playback active showed readable text and a clear sculpture at 1440 × 900 and in Pixel 7 emulation, both with the queue open and with it closed.

| Case | Desktop Chrome | Pixel 7 emulation |
|---|---|---|
| Player details, transport, and queue use the 8 px glass finish and switch to a solid fill with reduced transparency | Pass | Pass |
| The WebGL visualizer continues reacting to audio with the queue open | Pass | Pass |
| A 13-row test fixture scrolls within the drawer, and Escape closes the queue and restores focus | Pass | Pass |

With the long list open, the drawer stayed to the right of the sculpture on desktop and began 450 px from the top on the 839 px mobile viewport. Physical mobile devices and other browser engines were outside this run.

## Upload screen glass finish

The production build, lint, and all **32 Playwright checks** passed. The upload panel uses the same 8 px backdrop blur and plum tint as Track Library. Its darker, dashed drop zone keeps the instructions and file picker visible over the scene.

| Check | Result |
|---|---|
| Desktop Chrome at 1440 × 900 | Reviewed the rendered panel. The drop zone highlighted on file entry, reset on exit, and imported a dropped MP3. |
| Pixel 7 emulation | Reviewed the rendered panel. Tapping Choose audio file opened the picker and imported an MP3. |
| Reduced transparency | The panel switched to a solid fill on both browser profiles. |
| Readability and target size | Sampled helper-text contrast was at least 11.59:1, and the file picker button measured 44 px high across desktop, Pixel 7 emulation, and a 320 px viewport. |

Contrast was estimated from the brightest rendered pixel behind the helper text. Mobile coverage used browser emulation.

## Navigation rail glass finish

The production build, lint, and all **34 Playwright checks** passed. The rail uses the shared 8 px blur with an extra plum tint to support brighter backgrounds. Its labels use a brighter, slightly heavier style. The rail switches to a solid finish with reduced transparency.

| Check | Desktop sidebar | Pixel 7 bottom bar |
|---|---|---|
| Before-and-after review of labels, icons, and the selected Player state | Pass | Pass |
| Navigation to Upload updates the selected state | Keyboard | Tap |
| Minimum sampled contrast for labels and icons with the finale in view | 8.26:1 labels, 8.21:1 icons | 13.76:1 labels, 9.69:1 icons |

All six icons and five visible labels fit their targets at 320 px. Contrast was estimated from rendered background pixels within each label or icon's bounds. Mobile checks used Chrome emulation.

## Sticky header glass finish

The production build, lint, and all **36 Playwright checks** passed. Screenshots and browser checks covered the header while scrolling through the library and to the finale. The header stayed pinned to the top, and the Immersive logo, Library link, and Add music button remained visible on desktop and mobile, including at 320 px.

| Check | Result |
|---|---|
| Shared 8 px blur and solid reduced-transparency fallback | Pass on desktop Chrome and Pixel 7 emulation |
| Scrolled header and Add music navigation | Pass with desktop keyboard and touch emulation at 320 px |
| Minimum sampled text contrast with the finale in view | 7.67:1 desktop, 12.09:1 Pixel 7 emulation, 12.11:1 at 320 px |

Contrast was estimated from rendered background pixels inside the controls with text hidden. Mobile checks used Chrome emulation.

## Footer glass finish

The production build, lint, and all **38 Playwright checks** passed. Before-and-after captures showed the footer and the animated finale together at 1440 × 900, in Pixel 7 emulation, and at 320 px wide.

| Check | Result |
|---|---|
| Shared 8 px blur and solid reduced-transparency fallback | Pass on desktop Chrome and Pixel 7 emulation |
| Credits and links | All three links visible. Minimum sampled text contrast was 10.08:1 on desktop, 10.11:1 in Pixel 7 emulation, and 10.19:1 at 320 px. |
| FAQ | Opens with Enter on desktop and tap in mobile emulation. |
| Transition into the finale | The finale follows the footer, reaches more than 85% animation progress on scroll, and passes reverse-scroll and reduced-motion checks. |

Contrast was estimated from rendered background pixels with footer text hidden. Mobile checks used Chrome emulation.
