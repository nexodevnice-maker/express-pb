import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* Le commit de ce build, pour que la page sache si une version plus récente
     est en ligne (`FreshVersion`, `/version`). */
  env: {
    NEXT_PUBLIC_RS_BUILD: process.env.VERCEL_GIT_COMMIT_SHA ?? "local",
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
