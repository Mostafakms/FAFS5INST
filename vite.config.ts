import { agentNative } from "@agent-native/core/vite";
import { reactRouter } from "@react-router/dev/vite";
import { defineConfig } from "vite";

const reactRouterPlugins = reactRouter as unknown as () => any[];

const agentNativePlugins = agentNative as unknown as (
  options?: Parameters<typeof agentNative>[0],
) => any[];

// The id of this build. Every deploy gets a new one, which is how the installed
// app knows the server is serving a newer build than the one it is running.
const buildId =
  process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 12) ?? String(Date.now());

// Serves /version.json with the build id and hands the same id to the client.
function buildVersion(buildId: string) {
  return {
    name: "fafs-build-version",
    apply: "build" as const,
    generateBundle(this: any) {
      this.emitFile({
        type: "asset" as const,
        fileName: "version.json",
        source: JSON.stringify({ buildId }),
      });
    },
  };
}

export default defineConfig({
  define: {
    __BUILD_ID__: JSON.stringify(buildId),
  },

  optimizeDeps: {
    entries: [
      "app/entry.client.tsx",
      "app/root.tsx",
      "app/components/layout/{Layout,Sidebar}.tsx",
      "app/components/chat/ChatRouteContent.tsx",
      "app/routes/{home,chat.$threadId}.tsx",
    ],
  },

  plugins: [
    ...reactRouterPlugins(),

    ...agentNativePlugins({
      ssrStubs: ["shiki"],

      nitro: {
        preset: "vercel",
      },
    }),

    buildVersion(buildId),
  ],
});
