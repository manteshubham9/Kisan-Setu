import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const isHttpBuild =
  process.env.API_MODE === "http" || process.env.NEXT_PUBLIC_API_MODE === "http";

export default withNextIntl({
  images: {
    formats: ["image/avif", "image/webp"],
  },
  turbopack: isHttpBuild
    ? {
        resolveAlias: {
          "@/lib/api/mock-client": "./src/lib/api/mock-disabled.ts",
          "@/lib/api/mock-hints": "./src/lib/api/mock-disabled.ts",
          "@/mocks/browser": "./src/lib/api/mock-disabled.ts",
          "@/mocks/handlers": "./src/lib/api/mock-disabled.ts",
          "@fixtures/schemes.fixture": "./src/lib/api/mock-disabled.ts",
          "@fixtures/states.fixture": "./src/lib/api/mock-disabled.ts",
          "@fixtures/user.fixture": "./src/lib/api/mock-disabled.ts",
        },
      }
    : undefined,
  webpack: (config) => {
    if (isHttpBuild) {
      config.resolve = config.resolve || {};
      config.resolve.alias = {
        ...config.resolve.alias,
        "@/lib/api/mock-client": false,
        "@/lib/api/mock-hints": false,
        "@/mocks/browser": false,
        "@/mocks/handlers": false,
      };
    }
    return config;
  },
});
