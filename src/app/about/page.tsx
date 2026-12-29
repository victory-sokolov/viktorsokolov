import type { Metadata } from "next";

import { getContent } from "@/common/content-utils";
import { buildCanonicalAlternates } from "@/common/metadata";
import { MdxRemote } from "@/components/Mdx";

export const metadata: Metadata = {
    title: "About",
    description:
        "Learn about Viktor Sokolov, a software engineer from Latvia, his development journey, side projects, and technical interests.",
    alternates: buildCanonicalAlternates("/about"),
};

const AboutPage: React.FC = async () => {
    const { mdxSource } = await getContent("pages/about");

    return <MdxRemote source={mdxSource} />;
};

export default AboutPage;
