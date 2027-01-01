import type { Metadata } from "next";
import Image from "next/image";
import { FiArrowUpRight } from "react-icons/fi";

import { config } from "@/common/appconfig";
import { buildCanonicalAlternates, buildCanonicalUrl } from "@/common/metadata";
import { groupProjectsByYear, projects } from "@/common/projects";
import type { Project } from "@/common/projects";

const title = "Projects";
const description = "An archive of the products I've built and launched.";

export const metadata: Metadata = {
    title,
    description,
    alternates: buildCanonicalAlternates("/projects"),
    openGraph: {
        title,
        description,
        url: buildCanonicalUrl("/projects"),
        type: "website",
        siteName: config.siteName,
        images: [config.ogImage],
    },
    twitter: {
        card: "summary_large_image",
        title,
        description,
        images: [config.ogImage],
    },
};

const launchDateFormatter = new Intl.DateTimeFormat("en-US", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
});

function ProjectRow({ project }: { project: Project }) {
    return (
        <li className="grid gap-4 py-6 md:grid-cols-[minmax(0,1fr)_auto_minmax(0,36%)] md:items-start md:gap-6">
            <div className="min-w-0">
                <h3 className="mb-2 text-xl font-semibold">
                    <a
                        className="inline-flex items-center gap-2 transition-colors hover:text-[rgb(var(--color-secondary))]"
                        href={project.website}
                    >
                        {project.name}
                        <FiArrowUpRight aria-hidden="true" className="size-5 shrink-0" />
                    </a>
                </h3>
                <p className="text-base leading-relaxed text-[rgb(var(--color-text-primary)/80%)]">
                    {project.description}
                </p>
            </div>
            <time
                className="text-sm whitespace-nowrap text-[rgb(var(--color-text-primary)/70%)] md:pt-2"
                dateTime={project.publishedAt}
            >
                {launchDateFormatter.format(new Date(project.publishedAt))}
            </time>
            <Image
                {...project.screenshot}
                sizes="(max-width: 767px) 100vw, 300px"
                className="h-auto w-full rounded-lg border border-[rgb(var(--color-text-primary)/15%)]"
            />
        </li>
    );
}

export default function ProjectsPage() {
    return (
        <div className="w-full">
            <header className="mb-10">
                <h1 className="section-title mb-4">{title}</h1>
                <p className="text-base leading-relaxed text-[rgb(var(--color-text-primary)/80%)]">
                    {description}
                </p>
            </header>
            <div className="space-y-10">
                {[...groupProjectsByYear(projects)].map(([year, entries]) => (
                    <section key={year} aria-labelledby={`projects-${year}`}>
                        <h2
                            id={`projects-${year}`}
                            className="border-b border-[rgb(var(--color-text-primary)/20%)] pb-3 text-xl font-semibold"
                        >
                            {year}
                        </h2>
                        <ul className="divide-y divide-[rgb(var(--color-text-primary)/15%)] border-b border-[rgb(var(--color-text-primary)/15%)]">
                            {entries.map(project => (
                                <ProjectRow key={project.website} project={project} />
                            ))}
                        </ul>
                    </section>
                ))}
            </div>
        </div>
    );
}
