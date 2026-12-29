import type { Metadata } from "next";

import { buildCanonicalAlternates } from "@/common/metadata";
import { getAllTips } from "@/common/tips";
import { PostItem } from "@/components/Post";
import type { TipFrontmatter } from "@/types/Post";

export const metadata: Metadata = {
    title: "Development tips",
    description:
        "Practical development tips and code snippets covering Python, Docker, shell scripting, fzf, and developer productivity.",
    alternates: buildCanonicalAlternates("/tips"),
};

const Tips = async () => {
    const tips = await getAllTips();
    if (!tips) return <p className="not-found-text">No Tips found!</p>;

    return (
        <div className="w-full">
            <div className="section-header">
                <h1 className="section-title mb-6">🔥 Hot Development Tips</h1>
                <p className="text-lg text-[rgb(var(--color-text-primary))] md:text-xl">
                    Development tips and snippets that i share on my&nbsp;
                    <a
                        href="https://twitter.com/VictorySokolov"
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="Twitter account"
                        className="text-[rgb(var(--color-secondary))] underline underline-offset-4"
                    >
                        Twitter account
                    </a>
                </p>
            </div>
            <h2 className="mb-8 text-2xl font-semibold">Recent tips</h2>
            <div className="post-list">
                {tips.map((tip: TipFrontmatter) => (
                    <PostItem key={tip.slug} post={tip} type="tips" />
                ))}
            </div>
        </div>
    );
};

export default Tips;
