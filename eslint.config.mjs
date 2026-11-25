import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const __dirname = dirname(fileURLToPath(import.meta.url));

const eslintConfig = [
  ...nextVitals,
  ...nextTs,
  {
    ignores: [
      ".next/**",
      "out/**",
      "node_modules/**",
      "public/mockServiceWorker.js",
      "public/sw.js",
      "public/workbox-*.js",
      "src/lib/api/generated/**",
    ],
  },
  {
    rules: {
      "@typescript-eslint/no-explicit-any": "error",
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["@fixtures/*", "**/fixtures/**"],
              message:
                "Fixtures may only be imported inside src/lib/api/mock* or src/mocks/*. Production code must use ApiClient.",
            },
          ],
        },
      ],
    },
  },
  {
    files: [
      "src/lib/api/mock-client.ts",
      "src/mocks/**/*.ts",
      "fixtures/**/*.ts",
      "tests/**/*.ts",
    ],
    rules: {
      "no-restricted-imports": "off",
    },
  },
  {
    files: ["src/lib/rule-engine/**/*.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: [
                "react",
                "react-dom",
                "next",
                "next/*",
                "node:*",
                "fs",
                "path",
                "@fixtures/*",
              ],
              message: "rule-engine must stay pure TypeScript with zero UI, DOM, or Node imports.",
            },
          ],
        },
      ],
    },
  },
  {
    settings: {
      next: {
        rootDir: __dirname,
      },
    },
  },
];

export default eslintConfig;
