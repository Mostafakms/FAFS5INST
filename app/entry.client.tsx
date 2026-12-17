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
// opened with, and the page HTML is also cached for ten minutes. So on every
// open, and whenever the app comes back to the foreground, ask the server for
// its build id and reload once when it is not the build running here.
// ---------------------------------------------------------------------------
const BUILD_ID: string = typeof __BUILD_ID__ === "string" ? __BUILD_ID__ : "";
const RELOAD_KEY = "fafs-build-reload";
const CHECK_EVERY_MS = 60_000;

const reloadTo = (serverBuild: string) => {
  try {
    // Never loop: if we already reloaded for this build, stay on what we have.
    if (sessionStorage.getItem(RELOAD_KEY) === serverBuild) return;
    sessionStorage.setItem(RELOAD_KEY, serverBuild);
  } catch {
    // No session storage: reload once anyway.
  }
  const url = new URL(window.location.href);
  url.searchParams.set("v", serverBuild.replace(/\W+/g, "").slice(-10));
  window.location.replace(url.toString());
};

const checkForNewBuild = async () => {
  if (!BUILD_ID) return;
  try {
    // A fresh cache key, so neither the CDN nor the browser answers from cache.
    const response = await fetch(
      `${appPath("/version.json")}?build=${Date.now()}`,
      { cache: "no-store" },
    );
    if (!response.ok) return;
    const body = (await response.json()) as { buildId?: string };
    if (body?.buildId && body.buildId !== BUILD_ID) {
      reloadTo(body.buildId);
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

if ("serviceWorker" in navigator && import.meta.env.PROD) {
  window.addEventListener("load", checkWhenStale);
  window.addEventListener("focus", checkWhenStale);
  document.addEventListener("visibilitychange", checkWhenStale);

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
