import type { Route } from "next";
import type { ImageProps } from "next/image";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { Blockquote } from "./Blockquote";
import { Code } from "./code";
import { H1, H2, H3, H4, H5, H6 } from "./Heading";
import { TechStackList } from "./TechStackList";

type MDXComponentsProp = {
    [key: string]: React.ComponentType<any>;
};

const isExternalLink = (href: string) => href.startsWith("http") || href.startsWith("//");

const isAppRoute = (href: string | undefined): href is Route =>
    typeof href === "string" && !isExternalLink(href);

const CustomLink = ({ href, children }: { href?: string; children: React.ReactNode }) => {
    if (isAppRoute(href)) {
        return (
            <Link href={href} className="mdx-link">
                {children}
            </Link>
        );
    }

    return (
        <a href={href} target="_blank" rel="noopener noreferrer" className="mdx-link">
            {children}
        </a>
    );
};

const MdxImg: React.FC<ImageProps> = ({ src, width, height, alt, blurDataURL, ...prop }) => {
    const pathname = usePathname();
    const blogPostUrl = pathname.replace("blog", "posts");
    const srcString = typeof src === "string" ? src : "src" in src ? src.src : src.default.src;
    const imgSrc = `${blogPostUrl}/${srcString}`;

    const props = {
        loading: "lazy",
        src: imgSrc,
        height: height || "500",
        width: width || "700",
        blurDataURL,
        placeholder: blurDataURL ? "blur" : "empty",
        ...prop,
    } as const;

    return <Image alt={alt} {...props} />;
};

const Ul = ({ children }: { children?: React.ReactNode }) => {
    return <ul style={{ paddingLeft: "3.5rem", paddingBottom: "2rem" }}>{children}</ul>;
};

const paragraph = ({ children }: { children?: React.ReactNode }) => {
    return <p style={{ paddingBottom: "2rem" }}>{children}</p>;
};

const MDXComponents: MDXComponentsProp = {
    img: MdxImg,
    pre: Code,
    h1: H1,
    h2: H2,
    h3: H3,
    h4: H4,
    h5: H5,
    h6: H6,
    a: CustomLink,
    ul: Ul,
    p: paragraph,
    TechStackList,
    Blockquote,
};

export default MDXComponents;
