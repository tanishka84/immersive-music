import { expect, test } from "@playwright/test";
import { readFile } from "node:fs/promises";

test.beforeEach(async ({ page }) => {
  await page.route(/https:\/\/(api|discoveryprovider)\.audius\.co\//, (route) => route.fulfill({ status: 503, body: "" }));
});

test("the tab icon and Audius help use working application destinations", async ({ page }) => {
  await page.goto("/");
  const icon = await page.locator('link[rel="icon"]').getAttribute("href");
  expect(icon).toMatch(/^\/icon\.png/);
  const response = await page.request.get(icon!);
  expect(response.ok()).toBe(true);
  expect(response.headers()["content-type"]).toContain("image/png");
  await expect(page.getByRole("link", { name: "Music discovery by Audius" })).toHaveAttribute("href", "https://docs.audius.co/api/");
  await expect(page.getByRole("link", { name: "Audius playback help" })).toHaveAttribute("href", /^https:\/\/help\.audius\.co\//);
});

test("moving toward the sculpture deforms it and leaving lets it settle", async ({ page, isMobile }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/#listen");
  const scene = page.locator("[data-visualizer]");
  await expect(scene).toHaveAttribute("data-ready", "true");
  const viewport = page.viewportSize()!;
  const x = viewport.width * (isMobile ? .5 : .71);
  const y = viewport.height * (isMobile ? .63 : .50);
  await page.mouse.move(x, y, { steps: 6 });
  await expect.poll(() => scene.getAttribute("data-pointer-level").then(Number)).toBeGreaterThan(.35);
  await page.evaluate(() => document.documentElement.dispatchEvent(new PointerEvent("pointerleave")));
  await expect.poll(() => scene.getAttribute("data-pointer-level").then(Number)).toBeLessThan(.03);
  await page.mouse.move(x + 8, y);
  await expect.poll(() => scene.getAttribute("data-pointer-level").then(Number)).toBeGreaterThan(.35);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.mouse.move(x, y);
  await expect(scene).toHaveAttribute("data-pointer-level", "0.00");
});

test("the library uses a translucent backdrop and honors reduced transparency", async ({ page }) => {
  await page.goto("/#library");
  const library = page.getByRole("region", { name: "Track library" });
  await expect(library).toHaveCSS("backdrop-filter", "blur(8px)");
  await expect(library).toHaveCSS("background-image", /rgba\(/);
  await expect(library).toHaveCSS("opacity", "1");

  const browser = await page.context().newCDPSession(page);
  try {
    await browser.send("Emulation.setEmulatedMedia", {
      features: [{ name: "prefers-reduced-transparency", value: "reduce" }],
    });
    await expect(library).toHaveCSS("backdrop-filter", "none");
    await expect(library).toHaveCSS("background-image", /rgb\(/);
    await expect(library.getByRole("searchbox", { name: "Search tracks" })).toBeVisible();
  } finally {
    await browser.detach();
  }
});

test("keyboard search, playback and queue controls work in the glass library", async ({ page }) => {
  await page.goto("/#library");
  const library = page.getByRole("region", { name: "Track library" });
  const search = library.getByRole("searchbox", { name: "Search tracks" });
  await library.getByRole("heading").focus();
  await page.keyboard.press("Tab");
  await expect(search).toBeFocused();
  await expect(library.locator(".library-search")).toHaveCSS("outline-style", "solid");
  await search.fill("no matching track");
  await expect(library.getByText("No tracks match your search.")).toBeVisible();
  await search.clear();

  const demo = library.getByRole("button", { name: /Digital Horizon Synthetic Waves/ });
  await demo.press("Enter");
  await expect(demo).toHaveAttribute("aria-pressed", "true");
  await library.getByRole("button", { name: /Queue Goldberg Variations/ }).press("Enter");
  await page.getByRole("button", { name: "Open queue" }).click();
  await expect(page.getByRole("dialog", { name: "Up next" }).getByText(/Goldberg Variations/)).toBeVisible();
});

test("the enlarged player and queue honor reduced transparency", async ({ page }) => {
  await page.goto("/#player");
  const controls = page.getByRole("region", { name: "Audio player" }).locator(".player-shell");
  const details = page.locator(".expanded-player .track-details");
  await page.getByRole("button", { name: "Open queue" }).click();
  const queue = page.getByRole("dialog", { name: "Up next" });
  await expect(queue).toBeVisible();
  const panels = [details, controls, queue];
  for (const panel of panels) {
    await expect(panel).toHaveCSS("backdrop-filter", "blur(8px)");
    await expect(panel).toHaveCSS("opacity", "1");
  }

  const browser = await page.context().newCDPSession(page);
  try {
    await browser.send("Emulation.setEmulatedMedia", {
      features: [{ name: "prefers-reduced-transparency", value: "reduce" }],
    });
    for (const panel of panels) {
      await expect(panel).toHaveCSS("backdrop-filter", "none");
      await expect(panel).toHaveCSS("background-image", /rgb\(/);
    }
  } finally {
    await browser.detach();
  }
});

test("the glass upload panel supports dragging files and the file picker", async ({ page, isMobile }) => {
  await page.goto("/#upload");
  const panel = page.locator(".upload-panel");
  const dropZone = page.getByRole("group", { name: "Drop audio here" });
  const chooseFile = dropZone.getByRole("button", { name: "Choose audio file" });
  await expect(panel).toHaveCSS("backdrop-filter", "blur(8px)");
  await expect(dropZone).toHaveCSS("border-top-style", "dashed");
  await expect(chooseFile).toBeEnabled();

  if (isMobile) {
    const [picker] = await Promise.all([page.waitForEvent("filechooser"), chooseFile.tap()]);
    await picker.setFiles("public/audio/song.mp3");
    await expect(panel.getByRole("status")).toHaveText("song was added to your library.");
  } else {
    const fileDrag = await page.evaluateHandle(async () => {
      const audio = await fetch("/audio/song.mp3").then((response) => response.blob());
      const transfer = new DataTransfer();
      transfer.items.add(new File([audio], "Dropped track.mp3", { type: "audio/mpeg" }));
      return transfer;
    });
    await dropZone.dispatchEvent("dragenter", { dataTransfer: fileDrag });
    await expect(panel).toHaveAttribute("data-dragging", "true");
    await dropZone.dispatchEvent("dragleave", { dataTransfer: fileDrag });
    await expect(panel).toHaveAttribute("data-dragging", "false");
    await dropZone.dispatchEvent("dragenter", { dataTransfer: fileDrag });
    await dropZone.dispatchEvent("drop", { dataTransfer: fileDrag });
    await expect(panel.getByRole("status")).toHaveText("Dropped track was added to your library.");
    await expect(panel).toHaveAttribute("data-dragging", "false");
    await fileDrag.dispose();
  }

  const browser = await page.context().newCDPSession(page);
  try {
    await browser.send("Emulation.setEmulatedMedia", {
      features: [{ name: "prefers-reduced-transparency", value: "reduce" }],
    });
    await expect(panel).toHaveCSS("backdrop-filter", "none");
    await expect(panel).toHaveCSS("background-image", /rgb\(/);
    await expect(chooseFile).toBeVisible();
  } finally {
    await browser.detach();
  }
});

test("the glass navigation rail stays readable and operable in both layouts", async ({ page, isMobile }) => {
  await page.goto("/#player");
  const rail = page.getByRole("navigation", { name: "Music controls" });
  const player = rail.getByRole("link", { name: /Open enlarged player/ });
  await expect(player).toHaveAttribute("aria-current", "page");
  await expect(rail).toHaveCSS("backdrop-filter", "blur(8px)");
  await expect(rail).toHaveCSS("background-image", /rgba\(/);
  await expect(rail).toHaveCSS("grid-template-columns", isMobile ? /^(\S+px ){5}\S+px$/ : /^\S+px$/);

  const upload = rail.getByRole("link", { name: "Upload" });
  if (isMobile) await upload.tap();
  else await upload.press("Enter");
  await expect(upload).toHaveAttribute("aria-current", "page");
  await expect(page.getByRole("heading", { name: "Add music" })).toBeVisible();

  const browser = await page.context().newCDPSession(page);
  try {
    await browser.send("Emulation.setEmulatedMedia", {
      features: [{ name: "prefers-reduced-transparency", value: "reduce" }],
    });
    await expect(rail).toHaveCSS("backdrop-filter", "none");
    await expect(rail).toHaveCSS("background-image", /rgb\(/);
    await expect(upload).toBeVisible();
  } finally {
    await browser.detach();
  }
});

test("the glass header stays clear and usable while scrolling", async ({ page, isMobile }) => {
  await page.goto("/#listen");
  const header = page.getByRole("banner");
  const home = header.getByRole("link", { name: "Immersive" });
  const library = header.getByRole("link", { name: "Library" });
  const addMusic = header.getByRole("link", { name: "Add music" });
  await expect(header).toHaveCSS("backdrop-filter", "blur(8px)");
  await expect(header).toHaveCSS("background-image", /rgba\(/);

  for (const id of ["library", "finale"]) {
    await page.locator(`#${id}`).evaluate((section) => section.scrollIntoView({ behavior: "instant" }));
    await expect.poll(() => header.evaluate((element) => element.getBoundingClientRect().top)).toBe(0);
    for (const action of [home, library, addMusic]) await expect(action).toBeInViewport();
  }

  if (isMobile) {
    await page.setViewportSize({ width: 320, height: 700 });
    await expect(library).toBeInViewport({ ratio: 1 });
    await addMusic.tap();
  } else {
    await addMusic.press("Enter");
  }
  await expect(page.getByRole("heading", { name: "Add music" })).toBeVisible();

  const browser = await page.context().newCDPSession(page);
  try {
    await browser.send("Emulation.setEmulatedMedia", {
      features: [{ name: "prefers-reduced-transparency", value: "reduce" }],
    });
    await expect(header).toHaveCSS("backdrop-filter", "none");
    await expect(header).toHaveCSS("background-image", /rgb\(/);
  } finally {
    await browser.detach();
  }
});

test("library search, upload and playlists share the browser library", async ({ page }) => {
  await page.goto("/");
  const search = page.getByRole("searchbox", { name: "Search tracks" });
  await search.fill("not a track");
  await expect(page.getByText("No tracks match your search.")).toBeVisible();
  await search.fill("synthetic waves");
  await expect(page.getByRole("button", { name: /Digital Horizon Synthetic Waves/ })).toBeVisible();
  await search.clear();

  await page.getByRole("link", { name: "Add music" }).click();
  await expect(page.getByRole("heading", { name: "Add music" })).toBeFocused();
  await expect(page.getByRole("heading", { name: "Track library" })).toHaveCount(0);
  const input = page.getByLabel("Audio file");
  await input.setInputFiles({ name: "invalid.txt", mimeType: "text/plain", buffer: Buffer.from("invalid") });
  await expect(page.getByText(/Choose a supported audio file/)).toBeVisible();
  await input.setInputFiles("public/audio/song.mp3");
  await expect(page.getByText("song was added to your library.")).toBeVisible();
  await page.getByRole("link", { name: "Back to library" }).click();
  await expect(page.getByRole("heading", { name: "Track library" })).toBeFocused();
  await expect(page.getByRole("button", { name: /song From your device/i })).toBeVisible();
  await page.getByRole("button", { name: "Soft Focus" }).click();
  await page.getByText("Edit tracks").click();
  await page.getByRole("checkbox", { name: "song" }).check();
  await page.getByRole("button", { name: "Save playlist" }).click();
  await expect(page.getByText("Playlist saved.")).toBeVisible();
  await page.reload();
  await page.getByRole("button", { name: "Soft Focus" }).click();
  await expect(page.getByRole("button", { name: "Play song from playlist" })).toBeVisible();
  await page.getByRole("button", { name: "Remove song", exact: true }).click();
  await expect(page.getByRole("button", { name: "Play song from playlist" })).toHaveCount(0);
});

test("playback, bookmarks and queue survive screen navigation", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Play in dock" }).click();
  await expect(page.getByRole("button", { name: "Pause in dock" })).toBeVisible();
  await page.getByRole("link", { name: "Open enlarged player" }).click();
  await expect(page.getByRole("heading", { name: "Digital Horizon" })).toBeFocused();
  await expect(page.getByRole("button", { name: "Pause track", exact: true })).toBeVisible();
  const audio = page.locator("audio");
  await expect.poll(() => audio.evaluate((element) => (element as HTMLAudioElement).currentTime)).toBeGreaterThan(0);
  await page.getByRole("button", { name: "Save moment" }).click();
  await page.getByRole("textbox", { name: /Moment at/ }).fill("Opening");
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.getByRole("button", { name: /Play Opening at/ })).toBeVisible();
  await page.getByRole("link", { name: "Add music" }).click();
  await expect(page.getByRole("button", { name: "Pause in dock" })).toBeVisible();
  await page.getByRole("button", { name: "Open queue" }).click();
  await expect(page.getByRole("dialog", { name: "Up next" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: "Open queue" })).toBeFocused();
  await page.goBack();
  await expect(page.getByRole("heading", { name: "Digital Horizon" })).toBeVisible();
  await page.getByRole("button", { name: "Pause track", exact: true }).click();
  await expect(page.getByRole("button", { name: "Play in dock" })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("button", { name: /Play Opening at/ })).toBeVisible();
});

test("scene survives screen changes and follows scroll and sound", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const canvas = page.locator("[data-visualizer]");
  await expect(canvas).toHaveAttribute("data-ready", "true", { timeout: 15000 });
  await canvas.evaluate((element) => element.setAttribute("data-test-identity", "original"));
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await expect.poll(() => canvas.getAttribute("data-progress").then(Number)).toBeGreaterThan(.65);
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect.poll(() => canvas.getAttribute("data-progress").then(Number)).toBeLessThan(.15);
  await page.getByRole("link", { name: "Open enlarged player" }).click();
  await expect(canvas).toHaveAttribute("data-test-identity", "original");
  await page.getByRole("button", { name: "Play track", exact: true }).click();
  await expect.poll(() => canvas.getAttribute("data-level").then(Number)).toBeGreaterThan(.08);
  await page.getByRole("button", { name: "Pause track", exact: true }).click();
  await expect(page.getByRole("button", { name: "Play track", exact: true })).toBeVisible();
  await expect.poll(() => canvas.getAttribute("data-level").then(Number)).toBeLessThan(.04);
  await page.getByRole("button", { name: "Visual motion" }).click();
  await expect(page.getByRole("button", { name: "Visual motion" })).toHaveAttribute("aria-pressed", "false");
});

test("reduced-motion navigation and narrow screens remain usable without WebGL", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type: string, ...args: unknown[]) {
      if (type.startsWith("webgl")) return null;
      return Reflect.apply(getContext, this, [type, ...args]);
    } as typeof getContext;
  });
  await page.goto("/#player");
  await expect(page.locator("[data-visualizer]")).not.toHaveAttribute("data-ready", "true");
  expect(await page.locator(".scene-background").evaluate((element) => getComputedStyle(element, "::after").backgroundImage))
    .toContain("visualizer-still.webp");
  await expect(page.getByRole("button", { name: "Visual motion" })).toBeDisabled();
  await expect(page.getByRole("button", { name: "Play track", exact: true })).toBeVisible();
  await page.getByRole("link", { name: "Back to library" }).click();
  await expect(page.getByRole("heading", { name: "Track library" })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});

test("media controls and dynamic accent follow the active track", async ({ page }) => {
  await page.goto("/#upload");
  await expect(page.getByRole("button", { name: "Choose audio file" })).toBeEnabled();
  await page.getByLabel("Audio file").setInputFiles("public/audio/song.mp3");
  await expect(page.getByText("song was added to your library.")).toBeVisible();
  await page.getByRole("link", { name: "Back to library" }).click();
  const room = page.locator(".listening-room");
  const getTone = () => room.evaluate((element) => (element as HTMLElement).style.getPropertyValue("--track-tone"));
  const demoTone = await getTone();
  await page.getByRole("button", { name: "Play demo", exact: true }).click();
  await page.getByRole("button", { name: "Queue song" }).click();
  await page.getByRole("button", { name: "Open queue" }).click();
  await expect(page.getByRole("button", { name: "Play song from queue" })).toBeVisible();
  await page.getByRole("button", { name: "Remove song from queue" }).click();
  await expect(page.getByText(/Queue is empty/)).toBeVisible();
  await page.getByRole("button", { name: "Close queue" }).click();
  await page.getByRole("button", { name: "Queue song" }).click();
  await page.locator("audio").evaluate((element) => {
    const audio = element as HTMLAudioElement;
    audio.currentTime = audio.duration - .05;
  });
  await expect.poll(getTone).not.toBe(demoTone);
  const media = page.locator("audio");
  await expect.poll(() => media.evaluate((element) => (element as HTMLAudioElement).currentSrc)).toContain("blob:");
  await page.getByRole("link", { name: /Open enlarged player/ }).click();
  await page.getByRole("slider", { name: "Seek" }).fill("12");
  await expect.poll(() => media.evaluate((element) => (element as HTMLAudioElement).currentTime)).toBeGreaterThanOrEqual(11.8);
  await page.getByRole("button", { name: "Mute", exact: true }).click();
  await expect.poll(() => media.evaluate((element) => (element as HTMLAudioElement).muted)).toBe(true);
  await page.getByRole("button", { name: "Unmute", exact: true }).click();
  if (await page.getByRole("slider", { name: "Volume" }).isVisible()) {
    await page.getByRole("slider", { name: "Volume" }).fill(".4");
    await expect.poll(() => media.evaluate((element) => (element as HTMLAudioElement).volume)).toBe(.4);
  }
});

test("Audius catalog retries the alternate stream and playback remains reactive", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  const fixture = await readFile("public/audio/song.mp3");
  const track = { id: "Mock25", title: "Night Signal", duration: 142, genre: "Electronic",
    release_date: "2026-11-30", user: { name: "Example artist" }, is_streamable: true };
  let alternate = false;
  await page.route(/https:\/\/(api|discoveryprovider)\.audius\.co\//, async (route) => {
    const url = new URL(route.request().url());
    const cors = { "access-control-allow-origin": "*" };
    if (url.pathname.endsWith("/stream")) {
      if (url.hostname === "api.audius.co") return route.fulfill({ status: 503, headers: cors });
      alternate = true;
      return route.fulfill({ status: 200, contentType: "audio/mpeg", headers: cors, body: fixture });
    }
    return route.fulfill({ status: 200, headers: cors, json: { data: url.pathname === "/" ? ["https://api.audius.co"] : [track] } });
  });
  await page.goto("/#library");
  await page.getByRole("button", { name: "Trending Now" }).click();
  await page.getByRole("button", { name: /Night Signal Example artist/ }).click();
  await expect(page.getByRole("button", { name: "Pause in dock" })).toBeVisible();
  expect(alternate).toBe(true);
  await page.getByRole("link", { name: /Open enlarged player/ }).click();
  await expect(page.getByRole("heading", { name: "Night Signal" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Audius track details" }))
    .toHaveAttribute("href", "https://api.audius.co/v1/tracks/Mock25?app_name=Immersive");
  await expect.poll(() => page.locator("[data-visualizer]").getAttribute("data-level").then(Number)).toBeGreaterThan(.05);
});

test("the glass footer keeps links and FAQ usable before the finale", async ({ page, isMobile }) => {
  await page.goto("/");
  const footer = page.getByRole("contentinfo");
  const faq = footer.getByText("FAQ", { exact: true });
  await footer.scrollIntoViewIfNeeded();
  await expect(footer).toHaveCSS("backdrop-filter", "blur(8px)");
  await expect(footer).toHaveCSS("background-image", /rgba\(/);
  await expect(footer.getByRole("link")).toHaveCount(3);
  await expect(footer.getByRole("link", { name: /Open Goldberg Variations/ })).toBeVisible();
  if (isMobile) await faq.tap();
  else await faq.press("Enter");
  await expect(footer.getByText(/Imports and playlists stay in this browser/)).toBeVisible();

  const browser = await page.context().newCDPSession(page);
  try {
    await browser.send("Emulation.setEmulatedMedia", {
      features: [{ name: "prefers-reduced-transparency", value: "reduce" }],
    });
    await expect(footer).toHaveCSS("backdrop-filter", "none");
    await expect(footer).toHaveCSS("background-image", /rgb\(/);
  } finally {
    await browser.detach();
  }
});

test("the post-footer finale animates in both directions and stays readable with reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/#listen");
  const finale = page.locator("[data-finale]");
  expect(await finale.evaluate((element) => element.previousElementSibling?.tagName)).toBe("FOOTER");
  await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
  await expect(page.getByRole("heading", { name: "Sound takes shape." })).toBeVisible();
  await expect.poll(() => finale.getAttribute("data-finale-progress").then(Number)).toBeGreaterThan(.85);
  const transform = await page.locator("[data-finale-first]").evaluate((element) => getComputedStyle(element).transform);
  await page.getByRole("link", { name: "Back to top" }).click();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeLessThan(40);
  await expect.poll(() => page.locator("[data-finale-first]").evaluate((element) => getComputedStyle(element).transform)).not.toBe(transform);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.getByRole("heading", { name: "Sound takes shape." })).toBeVisible();
  await expect.poll(() => finale.getAttribute("data-finale-progress")).toBeNull();
});

test("custom playlists can be created, renamed and deleted while the local catalog plays", async ({ page }) => {
  await page.goto("/#library");
  await expect(page.getByText("Enter World · Local catalog")).toBeVisible();
  await page.getByRole("button", { name: "Classics", exact: true }).click();
  await page.getByRole("button", { name: /Goldberg Variations.*Kimiko/ }).click();
  await expect(page.getByRole("button", { name: "Pause in dock" })).toBeVisible();
  await expect.poll(() => page.locator("audio").evaluate((element) => (element as HTMLAudioElement).duration)).toBeGreaterThan(160);
  await page.getByRole("button", { name: "New playlist" }).click();
  await page.getByLabel("Playlist name", { exact: true }).fill("Listening notes");
  await page.getByRole("button", { name: "Create playlist" }).click();
  await expect(page.getByRole("heading", { name: "Listening notes" })).toBeVisible();
  await page.getByText("Edit tracks").click();
  await page.getByLabel("Playlist name", { exact: true }).fill("After the encore");
  await page.getByRole("checkbox", { name: /Goldberg Variations/ }).check();
  await page.getByRole("button", { name: "Save playlist" }).click();
  await page.reload();
  await page.getByRole("button", { name: "After the encore", exact: true }).click();
  await expect(page.getByRole("button", { name: /Play Goldberg Variations.*from playlist/ })).toBeVisible();
  page.once("dialog", (dialog) => void dialog.accept());
  await page.getByRole("button", { name: "Delete playlist" }).click();
  await expect(page.getByRole("button", { name: "After the encore", exact: true })).toHaveCount(0);
});

test("library, upload and enlarged player fit the supported breakpoints", async ({ page }) => {
  for (const width of [320, 390, 768, 820, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const [hash, heading] of [["", "Music in motion."], ["#upload", "Add music"], ["#player", "Digital Horizon"]]) {
      await page.goto(`/${hash}`);
      await expect(page.getByRole("heading", { name: heading, exact: true })).toBeVisible();
      const fits = await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
      expect(fits, `Screen ${hash || "library"} at ${width}px`).toBe(true);
    }
  }
});
