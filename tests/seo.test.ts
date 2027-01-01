import { describe, expect, it } from "vitest";

import sitemap from "@/app/sitemap";
import { getContentDates } from "@/common/content-utils";
import { buildCanonicalAlternates } from "@/common/metadata";
import { getAllPosts } from "@/common/posts";
import { getAllTips } from "@/common/tips";

describe("SEO metadata", () => {
    it("advertises the real RSS feed alongside each canonical", () => {
        expect(buildCanonicalAlternates("/about")).toEqual({
            canonical: "https://viktorsokolov.com/about",
            types: { "application/rss+xml": "https://viktorsokolov.com/rss.xml" },
        });
    });

    it("uses only valid content dates, never filesystem timestamps", () => {
        expect(getContentDates(new Date("2023-07-10"), "2026-12-29")).toEqual({
            publishedAt: "2023-07-10T00:00:00.000Z",
            lastModified: "2026-12-29T00:00:00.000Z",
        });
        expect(getContentDates("2023-07-10", "2020-01-01").lastModified).toBeUndefined();
        expect(getContentDates("invalid", undefined).publishedAt).toBeUndefined();
    });

    it("includes each content route with a stable date and omits unknown dates", async () => {
        const [routes, posts, tips] = await Promise.all([sitemap(), getAllPosts(), getAllTips()]);
        expect(new Set(routes.map(route => route.url)).size).toBe(routes.length);
        for (const [prefix, entries] of [
            ["blog", posts],
            ["tips", tips],
        ] as const) {
            for (const entry of entries) {
                expect(
                    routes.find(route => route.url.endsWith(`/${prefix}/${entry.slug}`))
                        ?.lastModified,
                ).toBe(entry.lastModified ?? entry.publishedAt);
                expect(entry.publishedAt).toBeDefined();
            }
        }
        expect(routes.find(route => route.url.endsWith("/about"))?.lastModified).toBeUndefined();
        expect(routes).toContainEqual({ url: "https://viktorsokolov.com/projects" });
    });

    it("keeps duplicate article headings out of FZF clone content", async () => {
        const tips = await getAllTips();
        const clone = tips.find(tip => tip.slug === "interactively-clone-repositories-with-fzf");
        expect(clone?.content).not.toContain("# Clone repositories interactively with FZF");
        expect(clone?.featureImage).toBe(
            "/tips/interactively-clone-repositories-with-fzf/clone-repos-interactively.webp",
        );
    });
});
