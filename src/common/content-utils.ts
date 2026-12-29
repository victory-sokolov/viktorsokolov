import fs from "node:fs";

import { slugify, toLongDate } from "@vsokolov/utils";
import matter from "gray-matter";
import { serialize } from "next-mdx-remote/serialize";
import rehypeSlug from "rehype-slug";

import type { PostFrontmatter, PostType, TipFrontmatter } from "@/types/Post";

const TAG_SPLIT_REGEX = /[, ]+/;

const isRecord = (value: unknown): value is Record<string, unknown> =>
    typeof value === "object" && value !== null;

export const isPostFrontmatter = (data: unknown): data is PostFrontmatter =>
    isRecord(data) &&
    typeof data.title === "string" &&
    typeof data.description === "string" &&
    typeof data.published === "boolean";

export const isTipFrontmatter = (data: unknown): data is TipFrontmatter =>
    isRecord(data) && typeof data.title === "string" && typeof data.description === "string";

export const getSerializedContent = async (content: string) => {
    const options = {
        mdxOptions: {
            rehypePlugins: [rehypeSlug],
        },
    };
    return serialize(content, options);
};

export const getPostData = async (posts: PostFrontmatter[] | TipFrontmatter[], slug: string) => {
    const currentIndex = posts.findIndex(post => post.slug === slug);

    if (currentIndex < 0) {
        return null;
    }

    const currentPost = posts[currentIndex];

    const mdxSource = await getSerializedContent(currentPost.content);

    return {
        currentPost: { frontmatter: currentPost, mdxSource },
        nextPost: posts[currentIndex + 1] || null,
        previousPost: posts[currentIndex - 1] || null,
    };
};

export const getContent = async (filePath: string) => {
    const fileContents = fs.readFileSync(`content/${filePath}.mdx`, "utf-8");
    const { data: frontmatter, content } = matter(fileContents);
    const mdxSource = await getSerializedContent(content);
    // Serialize date field
    frontmatter.date = toLongDate(frontmatter.date);
    return { frontmatter, mdxSource, content };
};

export const sortPostByDate = (posts: PostType[]): PostType[] => {
    return posts.toSorted(
        (post1: PostType, post2: PostType) => Date.parse(post2.date) - Date.parse(post1.date),
    );
};

const normalizeTag = (tag: string): string => tag.trim().toLowerCase();

export const parseTags = (tags?: string | string[]): string[] => {
    if (!tags) return [];

    const tagList = Array.isArray(tags) ? tags : tags.split(TAG_SPLIT_REGEX);
    const normalizedTags = tagList.map(normalizeTag).filter(Boolean);

    return Array.from(new Set(normalizedTags));
};

export const tagToSlug = (tag: string): string => slugify(normalizeTag(tag));

const toIso = (value: unknown): string | undefined => {
    if (typeof value !== "string" && !(value instanceof Date)) return undefined;
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? undefined : parsed.toISOString();
};

/** Use explicit content dates, never build timestamps or filesystem mtimes. */
export function getContentDates(
    date: unknown,
    updatedAt: unknown,
): {
    publishedAt?: string;
    lastModified?: string;
} {
    const publishedAt = toIso(date);
    const updated = toIso(updatedAt);
    const lastModified = updated && (!publishedAt || updated >= publishedAt) ? updated : undefined;
    return { publishedAt, lastModified };
}
