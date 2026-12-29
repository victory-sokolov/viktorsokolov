import fs from "node:fs";
import path from "node:path";
import process from "node:process";

import { slugify, toLongDate } from "@vsokolov/utils";
import matter from "gray-matter";

import { calculateReadTime } from "@/common/readTime";
import type { PostFrontmatter } from "@/types/Post";

import {
    getContentDates,
    getPostData,
    isPostFrontmatter,
    parseTags,
    sortPostByDate,
    tagToSlug,
} from "./content-utils";

export const getAllPosts = async (): Promise<PostFrontmatter[]> => {
    "use cache";

    const contentPath = "content/posts";
    const articlePath = path.join(process.cwd(), contentPath);
    const postData = await fs.promises.readdir(articlePath);
    const filteredPostData = postData.filter(file => !file.startsWith("."));

    const posts = filteredPostData.map(async (postSlug): Promise<PostFrontmatter | undefined> => {
        const filePath = `${articlePath}/${postSlug}/${postSlug}.mdx`;
        const file = matter.read(filePath);
        const post = file.data;
        if (!isPostFrontmatter(post)) {
            throw new Error(`Invalid frontmatter in ${filePath}`);
        }
        const slug = slugify(postSlug);
        const imgPath = post.featureImage ? `/posts/${slug}/${post.featureImage}` : undefined;
        const tags = parseTags(post.tags);

        if (post.published) {
            const { publishedAt, lastModified } = getContentDates(post.date, file.data.updatedAt);
            return {
                title: post.title,
                seoTitle: typeof post.seoTitle === "string" ? post.seoTitle : undefined,
                description: post.description,
                tags,
                published: post.published,
                content: file.content,
                date: toLongDate(post.date),
                publishedAt,
                lastModified,
                slug,
                excerpt: `${file.content.substring(0, 150)}...`,
                featureImage: imgPath,
                readTime: calculateReadTime(file.content),
            };
        }

        return undefined;
    });

    const allPosts = (await Promise.all(posts)).filter(
        (post): post is PostFrontmatter => post !== undefined,
    );
    const sortedPosts = sortPostByDate(allPosts);
    return JSON.parse(JSON.stringify(sortedPosts));
};

export const getRecentPosts = async (amount = 3): Promise<PostFrontmatter[]> => {
    const posts = await getAllPosts();
    return posts.splice(0, amount);
};

export const getPostBySlug = async (slug: string) => {
    "use cache";

    const posts = await getAllPosts();
    return getPostData(posts, slug);
};

export const getAllPostTags = async (): Promise<string[]> => {
    const posts = await getAllPosts();
    const tagSet = new Set<string>();

    posts.forEach(post => post.tags?.forEach(tag => tagSet.add(tag)));

    return Array.from(tagSet);
};

export const getPostsByTag = async (tag: string): Promise<PostFrontmatter[]> => {
    const posts = await getAllPosts();
    const tagSlug = tagToSlug(tag);

    return posts.filter(post => post.tags?.some(currentTag => tagToSlug(currentTag) === tagSlug));
};
