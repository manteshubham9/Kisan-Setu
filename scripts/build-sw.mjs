import { existsSync } from "node:fs";
import { generateSW } from "workbox-build";

if (!existsSync(".next/static")) {
  console.log("Skipping Workbox SW build: .next/static not found.");
  process.exit(0);
}

const { count, size, warnings } = await generateSW({
  swDest: "public/sw.js",
  globDirectory: "public",
  globPatterns: ["manifest.webmanifest", "icons/*.svg", "audio/*.wav"],
  skipWaiting: true,
  clientsClaim: true,
  cleanupOutdatedCaches: true,
  navigateFallback: null,
  runtimeCaching: [
    {
      urlPattern: /\/api\/v1\/eligibility\/rulesets\/.*/i,
      handler: "StaleWhileRevalidate",
      options: {
        cacheName: "kisansetu-rulesets-v1",
        expiration: { maxEntries: 40, maxAgeSeconds: 60 * 60 * 24 * 14 },
      },
    },
    {
      urlPattern: /\/_next\/static\/.*/i,
      handler: "CacheFirst",
      options: {
        cacheName: "kisansetu-next-static-v1",
        expiration: { maxEntries: 120, maxAgeSeconds: 60 * 60 * 24 * 30 },
      },
    },
    {
      urlPattern: ({ request }) => request.mode === "navigate",
      handler: "NetworkFirst",
      options: {
        cacheName: "kisansetu-pages-v1",
        networkTimeoutSeconds: 4,
        expiration: { maxEntries: 30, maxAgeSeconds: 60 * 60 * 24 * 7 },
      },
    },
  ],
});

if (warnings.length > 0) {
  console.warn("Workbox warnings:", warnings);
}
console.log(`Generated public/sw.js (${count} precached files, ${(size / 1024).toFixed(1)} KB).`);
