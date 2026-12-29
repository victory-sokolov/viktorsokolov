import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";

import { config } from "@/common/appconfig";
import { buildCanonicalUrl, generatePostMetadata } from "@/common/metadata";
import { getAllPosts, getPostBySlug } from "@/common/posts";
import Comments from "@/components/Comments";
import { MdxRemote } from "@/components/Mdx";
import { Modal } from "@/components/Modal";
import NewsLetterForm from "@/components/NewsLetter";
import NextNPrevious from "@/components/NextNPrevious";
import { PostMeta } from "@/components/Post/PostMeta";
import { JsonLd } from "@/components/Seo/JsonLd";
import ShareToSocialLink from "@/components/ShareToSocial";
import { DevToLink, GithubLink } from "@/components/Social/SocialMedia";
import TagList from "@/components/Tags";
import { POST_TYPE } from "@/types/enums";
import type { PageParams } from "@/types/types";

export const ensureStatic = "navigation";

export async function generateStaticParams() {
    const posts = await getAllPosts();
    return posts.map(({ slug }) => ({ id: slug }));
}

export async function generateMetadata({
    params,
}: {
    params: Promise<PageParams>;
}): Promise<Metadata | undefined> {
    const resolvedParams = await params;
    return generatePostMetadata(resolvedParams, getPostBySlug, "blog");
}

export default async function Page({ params }: { params: Promise<PageParams> }) {
    const resolvedParams = await params;
    const post = await getPostBySlug(resolvedParams.id);

    if (!post) {
        notFound();
    }

    const {
        currentPost: { frontmatter, mdxSource },
        nextPost,
        previousPost,
    } = post;

    const featureImage = frontmatter.featureImage;
    const date = frontmatter.date;
    const title = frontmatter.title;
    const readTime = frontmatter.readTime || "";

    return (
        <>
            <JsonLd
                id={`blog-post-${frontmatter.slug}-jsonld`}
                data={{
                    "@context": "https://schema.org",
                    "@type": "Article",
                    author: {
                        "@type": "Person",
                        name: config.author,
                    },
                    dateModified: frontmatter.lastModified,
                    datePublished: frontmatter.publishedAt,
                    description: frontmatter.description,
                    headline: title,
                    url: buildCanonicalUrl(`/blog/${frontmatter.slug}`),
                    ...(featureImage
                        ? {
                              image: buildCanonicalUrl(featureImage),
                          }
                        : {}),
                }}
            />
            <article className="mx-auto mt-8 w-full max-w-340 leading-relaxed max-sm:mt-4 md:mt-12">
                <Modal>
                    {featureImage ? (
                        <div className="relative mb-8 h-auto w-full overflow-hidden rounded-lg md:mb-12">
                            <Image
                                src={featureImage}
                                title={title}
                                alt={title}
                                width={800}
                                height={400}
                                loading="eager"
                                className="h-auto w-full object-cover"
                                sizes="(max-width: 640px) 100vw, (max-width: 768px) 90vw, 800px"
                            />
                        </div>
                    ) : null}
                    <h1
                        className="article-title mb-6 text-left text-3xl text-balance md:mb-8 md:text-4xl lg:text-5xl"
                        itemProp="headline"
                    >
                        {title}
                    </h1>
                    <div className="mb-8 flex flex-col items-start gap-3">
                        <PostMeta
                            date={date}
                            readTime={readTime}
                            style={{
                                justifyContent: "flex-start",
                                marginBottom: 0,
                                paddingLeft: 0,
                            }}
                        >
                            <GithubLink slug={frontmatter.slug} />
                            <DevToLink />
                            <ShareToSocialLink title={title} />
                        </PostMeta>
                        <TagList tags={frontmatter.tags} linkBase="/blog/tag" className="mt-0" />
                    </div>
                    <div className="mt-8 max-w-none md:mt-12">
                        <MdxRemote source={mdxSource} />
                    </div>
                    <NextNPrevious next={nextPost} prev={previousPost} postType={POST_TYPE.POST} />
                    <NewsLetterForm />
                </Modal>
            </article>
            <Comments />
        </>
    );
}
