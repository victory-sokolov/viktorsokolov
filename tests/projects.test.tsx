import { existsSync } from "node:fs";
import { join } from "node:path";

import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import ProjectsPage, { metadata } from "@/app/projects/page";
import { groupProjectsByYear, projects } from "@/common/projects";

describe("projects archive", () => {
    it("groups launches by year and sorts newest first without mutating the input", () => {
        const first = { ...projects[0], publishedAt: "2025-01" };
        const second = { ...projects[0], publishedAt: "2026-02" };
        const third = { ...projects[0], publishedAt: "2026-12" };
        const entries = [first, second, third];

        expect([...groupProjectsByYear(entries)]).toEqual([
            ["2026", [third, second]],
            ["2025", [first]],
        ]);
        expect(entries).toEqual([first, second, third]);
    });

    it("renders the launched projects with dates, website links, and local screenshots", () => {
        const html = renderToStaticMarkup(<ProjectsPage />);

        expect(html).toContain("MindsBrawl");
        expect(html).toContain('href="https://mindsbrawl.com/"');
        expect(html).toContain('dateTime="2026-07"');
        expect(html).toContain("Jul 2026");
        expect(html).toContain("MindsBrawl website showing the trivia game");
        expect(existsSync(join(process.cwd(), "public", projects[0].screenshot.src))).toBe(true);
        expect(metadata.alternates?.canonical).toBe("https://viktorsokolov.com/projects");
    });
});
