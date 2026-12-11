import { bindings, defineConfig, defineWorker } from "cf/config";

// Le nom du runtime local est distinct du projet Pages de production.
export default defineConfig({
  worker: defineWorker({
    name: "resis-espace-prive-local",
    entrypoint: "./cloudflare-worker.ts",
    compatibilityDate: "2026-12-06",
    compatibilityFlags: ["nodejs_compat"],
    assets: {
      htmlHandling: "none",
      notFoundHandling: "none",
      runWorkerFirst: ["/*", "!/_next/static/*", "!/*/_next/static/*"],
    },
    env: {
      ASSETS: bindings.assets(),
      RESIS_PRIVATE_MODE: bindings.secret(),
      RESIS_PRIVATE_ORIGIN: bindings.secret(),
      RESIS_PRIVATE_DATABASE_URL: bindings.secret(),
      DATABASE_URL: bindings.secret(),
      BETTER_AUTH_SECRET: bindings.secret(),
    },
  }),
});
