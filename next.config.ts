import process from "node:process";

import NextBundleAnalyzer from "@next/bundle-analyzer";
import type { NextConfig } from "next";
import nextPWA from "next-pwa";
import runtimeCaching from "next-pwa/cache.js";

const withBundleAnalyzer = NextBundleAnalyzer({
    enabled: process.env.ANALYZE === "true",
});

const withPWA = nextPWA({
    dest: "public",
    runtimeCaching,
    register: true,
    skipWaiting: true,
    disable: process.env.NODE_ENV === "development",
});

const ContentSecurityPolicy = `
    default-src 'self';
    img-src * self blob: data:;
    script-src 'self' 'unsafe-eval' 'unsafe-inline' cdn.vercel-insights.com vercel.live va.vercel-scripts.com utteranc.es;
    style-src 'self' 'unsafe-inline';
    frame-src *.substack.com utteranc.es;
    frame-ancestors 'none';
    form-action 'self';
    font-src 'self' data:;
    base-uri 'self';
    connect-src *;
`;

const securityHeaders = [
    {
        key: "Content-Security-Policy",
        value: ContentSecurityPolicy.replace(/\n/g, "").trim(),
    },
    {
        key: "X-Frame-Options",
        value: "DENY",
    },
    {
        key: "X-Content-Type-Options",
        value: "nosniff",
    },
    {
        key: "Referrer-Policy",
        value: "origin-when-cross-origin",
    },
    {
        key: "Strict-Transport-Security",
        value: "max-age=63072000; includeSubDomains; preload",
    },
    {
        key: "Permissions-Policy",
        value: "camera=(), geolocation=(), microphone=()",
    },
    {
        key: "X-XSS-Protection",
        value: "1; mode=block",
    },
    {
        key: "X-DNS-Prefetch-Control",
        value: "on",
    },
];

const config: NextConfig = {
    async headers() {
        return [
            {
                source: "/(.*)",
                headers: securityHeaders,
            },
        ];
    },
    turbopack: {
        resolveExtensions: [".mdx", ".tsx", ".ts", ".jsx", ".js", ".mjs", ".json"],
    },
    typedRoutes: true,
    poweredByHeader: false,
    cacheComponents: true,
    partialPrefetching: true,
    experimental: {
        typedEnv: true,
        webVitalsAttribution: ["CLS", "LCP"],
        serverSourceMaps: true,
        turbopackFileSystemCacheForDev: true,
        optimizePackageImports: ["prism-react-renderer"],
    },
    modularizeImports: {
        "react-icons": {
            transform: "react-icons/{{member}}",
        },
    },
    images: {
        formats: ["image/webp", "image/avif"],
        minimumCacheTTL: 60,
        remotePatterns: [
            {
                protocol: "https",
                hostname: "cdn.buymeacoffee.com",
            },
        ],
    },
    compiler: {
        removeConsole: {
            exclude: ["error"],
        },
    },
    transpilePackages: ["next-mdx-remote"],
    async redirects() {
        return [
            {
                source: "/rss",
                destination: "/rss.xml",
                permanent: true,
            },
            {
                source: "/index",
                destination: "/",
                permanent: true,
            },
            {
                source: "/tip/:slug",
                destination: "/tips/:slug",
                permanent: true,
            },
            {
                source: "/post/:slug",
                destination: "/blog/:slug",
                permanent: true,
            },
        ];
    },
};

export default withBundleAnalyzer(withPWA(config));
