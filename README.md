# Immersive

Immersive is a browser-local music library and an Audius-powered discovery player. Explore the catalog, use the **Player** rail control to open the 3D visualizer, or choose **Add music** to import an audio file up to 50 MB.

The app keeps one playback session across the library, upload screen, and enlarged player. Local tracks, playlists, and Saved moments persist in IndexedDB. User-created playlists can be renamed and deleted. If Audius discovery is unavailable, the bundled catalog includes Kimiko Ishizaka's CC0 recording of Bach's Goldberg Variations.

The full-width finale sits immediately after the footer. Open `/#finale` to jump to it. Scroll changes the typography and glyph field, and pointer movement affects the field on devices with a mouse.

## Local development

```sh
npm ci
npm run dev
npm run lint
npm run build
npm test -- --workers=1
```

Playwright uses installed Chrome by default. Set `PLAYWRIGHT_CHANNEL` to select another installed browser channel or `PLAYWRIGHT_BASE_URL` to test a running preview. See [Test Case Report](TEST_CASE_REPORT.md).
