/// <reference types="vite/client" />

// The id of this build, replaced at build time (see vite.config.ts).
declare const __BUILD_ID__: string;

declare module "react-dom/server.browser" {
  export * from "react-dom/server";
  export { default } from "react-dom/server";
}
