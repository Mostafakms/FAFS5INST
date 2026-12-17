import {
  appPath,
  configureClientRouterBasename,
} from "@agent-native/core/client/api-path";
import { installRouteChunkRecovery } from "@agent-native/core/client/route-chunk-recovery";
import { hydrateRoot } from "react-dom/client";
import { HydratedRouter } from "react-router/dom";

installRouteChunkRecovery();

configureClientRouterBasename();

hydrateRoot(document, <HydratedRouter />);

// ---------------------------------------------------------------------------
// Pick up a new build on open.
//
// The installed app (the PWA on the phone, the APK, a tab left open) can come
// back without loading the page again, so the phone keeps running the build it
// opened with. The page HTML is also CDN-cached for ten minutes. So on every
// open, and whenever the app returns to the foreground, ask the server which
// entry bundle it is serving and reload once if it is not the one running here.
// ---------------------------------------------------------------------------
const RELOAD_KEY = "fafs-build-reload";
const CHECK_EVERY_MS = 60_000;

// "/assets/entry.client-abc123.js" - the name changes on every build.
const entryBundleIn = (text: string) =>
  (text.match(/\/assets\/entry\.client-[A-Za-z0-9_-]+\.js/) ?? [""])[0];

const runningBundle = () => {
  const loaded = performance
    .getEntriesByType("resource")
    .map((entry) => entry.name)
    .find((name) => /\/assets\/entry\.client-[A-Za-z0-9_-]+\.js/.test(name));
  return entryBundleIn(loaded ?? document.documentElement.innerHTML);
};

const reloadTo = (serverBundle: string) => {
  try {
    // Never loop: if we already reloaded for this build, stay on what we have.
    if (sessionStorage.getItem(RELOAD_KEY) === serverBundle) return;
    sessionStorage.setItem(RELOAD_KEY, serverBundle);
  } catch {
    // No session storage: reload once anyway.
  }
  const url = new URL(window.location.href);
  url.searchParams.set("v", serverBundle.replace(/\W+/g, "").slice(-10));
  window.location.replace(url.toString());
};

const checkForNewBuild = async () => {
  try {
    const running = runningBundle();
    if (!running) return;
    // A fresh cache key, so neither the CDN nor the browser answers from cache.
    const response = await fetch(`${appPath("/")}?build=${Date.now()}`, {
      cache: "no-store",
    });
    if (!response.ok) return;
    const served = entryBundleIn(await response.text());
    if (served && served !== running) {
      reloadTo(served);
      return;
    }
    sessionStorage.removeItem(RELOAD_KEY);
  } catch {
    // Offline or the check failed: keep running what we have.
  }
};

let lastCheck = 0;
const checkWhenStale = () => {
  if (document.visibilityState !== "visible") return;
  if (Date.now() - lastCheck < CHECK_EVERY_MS) return;
  lastCheck = Date.now();
  void checkForNewBuild();
};

if (import.meta.env.PROD) {
  window.addEventListener("load", checkWhenStale);
  window.addEventListener("focus", checkWhenStale);
  document.addEventListener("visibilitychange", checkWhenStale);
}

if ("serviceWorker" in navigator && import.meta.env.PROD) {
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register(appPath("/sw.js"), { updateViaCache: "none" })
      .then((registration) => {
        // Coming back to the app also checks the service worker itself.
        document.addEventListener("visibilitychange", () => {
          if (document.visibilityState === "visible") {
            void registration.update();
          }
        });
      })
      .catch(() => {});
  });
}
