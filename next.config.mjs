/** @type {import('next').NextConfig} */
const nextConfig = {
  async redirects() {
    return ["codesark.me", "www.codesark.me", "www.savinaykumar.com"].map((host) => ({
      source: "/:path*",
      has: [{ type: "host", value: host.replaceAll(".", "\\.") }],
      destination: "https://savinaykumar.com/:path*",
      permanent: true,
    }));
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          { key: "X-DNS-Prefetch-Control", value: "on" },
        ],
      },
    ];
  },
  reactStrictMode: true,
  output: "standalone",
};

export default nextConfig;
