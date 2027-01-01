import type { MetadataRoute } from "next/types";

import { config } from "@/common/appconfig";
import { tagToSlug } from "@/common/content-utils";
import { getAllPosts } from "@/common/posts";
import { getAllTips } from "@/common/tips";
import type { PostType } from "@/types/Post";

const latestContentDate = (entries: PostType[]): string | undefined =>
    entries
        .flatMap(entry => entry.lastModified ?? entry.publishedAt ?? [])
        .toSorted()
        .at(-1);

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const [allPosts, allTips] = await Promise.all([getAllPosts(), getAllTips()]);
    const posts = allPosts.map(post => ({
        url: `${config.siteUrl}/blog/${post.slug}`,
        lastModified: post.lastModified ?? post.publishedAt,
    }));
    const tips = allTips.map(tip => ({
        url: `${config.siteUrl}/tips/${tip.slug}`,
        lastModified: tip.lastModified ?? tip.publishedAt,
    }));
    const routes = [
        { url: config.siteUrl },
        { url: `${config.siteUrl}/tips`, lastModified: latestContentDate(allTips) },
        { url: `${config.siteUrl}/blog`, lastModified: latestContentDate(allPosts) },
        { url: `${config.siteUrl}/projects` },
        { url: `${config.siteUrl}/about` },
        { url: `${config.siteUrl}/uses` },
    ];
    const entries = [...allPosts, ...allTips];
    const tags = new Set(entries.flatMap(entry => entry.tags.map(tagToSlug)));
    const tagRoutes = [...tags].map(tag => ({
        url: `${config.siteUrl}/blog/tag/${tag}`,
        lastModified: latestContentDate(
            entries.filter(entry => entry.tags.some(value => tagToSlug(value) === tag)),
        ),
    }));
    return [...routes, ...posts, ...tips, ...tagRoutes];
}
