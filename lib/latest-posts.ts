import fs from "node:fs";

import { parseStringPromise } from "xml2js";

import { config } from "@/common/appconfig";

import { fetchResponse } from "./fetch-response";

const FEED_URL = `${config.siteUrl}/rss.xml`;
const TEMPLATE: Array<{ open: string; close: string; type: ContentType }> = [
    {
        open: "<!-- POST-START -->",
        close: "<!-- POST-END -->",
        type: "post",
    },
    {
        open: "<!-- TIP-START -->",
        close: "<!-- TIP-END -->",
        type: "tip",
    },
];
const LATEST_N_POSTS = 5;

type FeedItem = {
    title: string;
    link: string;
};

type ContentType = "post" | "tip";

const isRecord = (value: unknown): value is Record<string, unknown> =>
    typeof value === "object" && value !== null && !Array.isArray(value);

const toRecord = (value: unknown): Record<string, unknown> | undefined => {
    if (Array.isArray(value)) return toRecord(value[0]);
    return isRecord(value) ? value : undefined;
};

const readText = (value: unknown): string | undefined => {
    if (Array.isArray(value)) return readText(value[0]);
    return typeof value === "string" ? value : undefined;
};

const toFeedItem = (value: unknown): FeedItem | undefined => {
    const record = toRecord(value);
    if (!record) return undefined;

    const title = readText(record.title);
    const link = readText(record.link);

    return title !== undefined && link !== undefined ? { title, link } : undefined;
};

const extractFeedItems = (parsed: unknown): FeedItem[] => {
    const channel = toRecord(toRecord(parsed)?.rss)?.channel;
    const items = toRecord(channel)?.item;
    const itemList = Array.isArray(items) ? items : [items];

    return itemList.map(toFeedItem).filter((item): item is FeedItem => item !== undefined);
};

const toMarkDownLinks = (links: FeedItem[]) => {
    return links
        .slice(0, LATEST_N_POSTS)
        .map(({ title, link }) => `- [${title}](${link})`)
        .join("\n");
};

const fetchLatestContent = async () => {
    const response = await fetchResponse(FEED_URL);
    const articlesText = await response.text();
    const articlesJSON: unknown = await parseStringPromise(articlesText);
    const items = extractFeedItems(articlesJSON);
    const posts = items.filter(item => !item.link.includes("/tips/"));
    const tips = items.filter(item => item.link.includes("/tips/"));

    return {
        post: toMarkDownLinks(posts),
        tip: toMarkDownLinks(tips),
    };
};

async function main() {
    const content = await fetchLatestContent();

    TEMPLATE.forEach(tag => {
        const readme = fs.readFileSync("./README.md", "utf8");

        const indexBefore = readme.indexOf(tag.open) + tag.open.length;
        const indexAfter = readme.indexOf(tag.close);
        const readmeContentChunkBreakBefore = readme.substring(0, indexBefore);
        const readmeContentChunkBreakAfter = readme.substring(indexAfter);
        const latestContent = `
${readmeContentChunkBreakBefore}
${content[tag.type]}
${readmeContentChunkBreakAfter}
    `;

        fs.writeFileSync("./README.md", latestContent.trim());
    });
}

main().catch(error => {
    console.error(error);
});
