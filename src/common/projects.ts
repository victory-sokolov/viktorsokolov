export type Project = {
    name: string;
    description: string;
    website: string;
    publishedAt: string;
    screenshot: {
        src: string;
        alt: string;
        width: number;
        height: number;
    };
};

export const projects: Project[] = [
    {
        name: "MindsBrawl",
        description:
            "A real-time multiplayer trivia game with fast 1v1 quiz battles, timed questions, and a global leaderboard.",
        website: "https://mindsbrawl.com/",
        publishedAt: "2026-07",
        screenshot: {
            src: "/projects/mindsbrawl.jpg",
            alt: "MindsBrawl website showing the trivia game and its mobile screens",
            width: 1348,
            height: 926,
        },
    },
];

export function groupProjectsByYear(entries: readonly Project[]) {
    const sortedProjects = entries.toSorted((a, b) => b.publishedAt.localeCompare(a.publishedAt));
    return Map.groupBy(sortedProjects, project => project.publishedAt.slice(0, 4));
}
