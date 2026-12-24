import type { NextConfig } from "next";

const config: NextConfig = {
  // Unlisted until a Greek reader has checked some of the drafts.
  headers: async () => [{ source: "/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] }],
};
export default config;
