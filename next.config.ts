import { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

// Files in /public keep their name when replaced, so cache for a week and
// revalidate in the background instead of caching them forever.
const STATIC_ASSET_CACHE =
  "public, max-age=604800, stale-while-revalidate=2592000";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  async headers() {
    return ["/images/:path*", "/models/:path*", "/sounds/:path*"].map(
      (source) => ({
        source,
        headers: [{ key: "Cache-Control", value: STATIC_ASSET_CACHE }],
      }),
    );
  },
};

const withNextIntl = createNextIntlPlugin();
export default withNextIntl(nextConfig);
