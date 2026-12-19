import { createApp, vaporInteropPlugin } from "vue";
import App from "./App.vue";
import { loadEditor } from "./lib/editorLoader.js";
import { registerServiceWorker } from "./lib/serviceWorker.js";
import type { ShareState } from "./lib/share.js";
import { isShareHash, loadShare } from "./lib/shareLink.js";
import "./fonts.css";
import "./style.css";

// CodeMirror downloads while the page renders; until it's in, the format shows as static text
// (components/AtfEditor.vue), and the editor takes over just after the first paint.
loadEditor().catch(() => {
  /*
  the editor retries when it mounts
  */
});

function mount(shared?: ShareState) {
  const app = createApp(App, { shared });
  // Vapor mode only (vapor.config.ts): lets Vapor components render inside this app. A constant
  // false elsewhere, so the default build has no Vapor code at all.
  if (__VAPOR__) app.use(vaporInteropPlugin);
  app.mount("#app");
}

// The first layout waits for the fonts preloaded in index.html. Preloading only downloads them: a
// layout before they're usable opens the system fallbacks instead, and on Windows Segoe UI alone can
// take 60-80 ms for each weight. At most half a second, so a slow or failed font never holds the page up.
const FONT_WAIT_MS = 500;
const fontsReady = Promise.race([
  Promise.all([
    document.fonts.load("1em Exo"),
    document.fonts.load('350 1em "Roboto Condensed"'),
    document.fonts.load('1em "Iosevka Charon Mono"', "a▸"),
    document.fonts.load('italic 1em "Iosevka Charon Mono"'),
    document.fonts.load('700 1em "Iosevka Charon Mono"'),
  ]),
  new Promise(resolve => setTimeout(resolve, FONT_WAIT_MS)),
]).catch(() => {
  /* a font failed to load: the fallbacks it is */
});

// A share link (#f=…) is read before the first render; only then does lz-string load at startup.
const shared = isShareHash(location.hash)
  ? loadShare().then(s => s.decodeShare(location.hash)).catch(() => undefined)
  : undefined;
Promise.all([shared, fontsReady]).then(([state]) => mount(state));
registerServiceWorker("./sw.js");
