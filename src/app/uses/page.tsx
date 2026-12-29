import type { Metadata } from "next";

import { getContent } from "@/common/content-utils";
import { buildCanonicalAlternates } from "@/common/metadata";
import { MdxRemote } from "@/components/Mdx";

export const metadata: Metadata = {
    title: "Uses",
    description:
        "Explore Viktor Sokolov’s development setup, including his editor, terminal tools, browser extensions, and everyday equipment.",
    alternates: buildCanonicalAlternates("/uses"),
};

const UsesPage: React.FC = async () => {
    const { mdxSource } = await getContent("pages/uses");

    return (
        <>
            <MdxRemote source={mdxSource} />
        </>
    );
};

export default UsesPage;
