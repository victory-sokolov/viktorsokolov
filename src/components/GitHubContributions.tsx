import { config } from "@/common/appconfig";
import GitHubContributionGrid from "@/components/GitHubContributionGrid";

type Contribution = { date: string; level: number; count: number };

async function getContributions() {
    const username = config.social.github.split("/").at(-1);
    if (!username) return null;

    try {
        const response = await fetch(`https://github.com/users/${username}/contributions`, {
            next: { revalidate: 3600 },
            headers: { "User-Agent": "viktorsokolov-blog" },
        });
        if (!response.ok) return null;

        const html = await response.text();
        const heading = html.match(
            /<h2[^>]*>\s*([\d,]+)\s*contributions\s*in\s*(the last year|\d{4})/i,
        );
        if (!heading) return null;

        const days: Contribution[] = [];
        const dayPattern =
            /<td\b([^>]*\bdata-date="(\d{4}-\d{2}-\d{2})"[^>]*)>[\s\S]*?<\/td>\s*<tool-tip[^>]*>([^<]*)/g;
        for (const match of html.matchAll(dayPattern)) {
            const level = Number(match[1].match(/\bdata-level="(\d)"/)?.[1] ?? 0);
            const count = Number(
                match[3].match(/([\d,]+) contribution/)?.[1].replaceAll(",", "") ?? 0,
            );
            days.push({ date: match[2], level, count });
        }
        return {
            total: heading[1],
            period: heading[2] === "the last year" ? "the last year" : heading[2],
            days,
        };
    } catch {
        return null;
    }
}

const dayLabels = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

function buildWeeks(days: Contribution[]): Contribution[][] {
    const dayMap = new Map(days.map(day => [day.date, day]));
    const dates = days.map(day => day.date).toSorted();
    const first = new Date(`${dates[0]}T00:00:00`);
    const last = new Date(`${dates[dates.length - 1]}T00:00:00`);
    const start = new Date(first);
    start.setDate(start.getDate() - start.getDay());

    const weeks: Contribution[][] = [];
    let cursor = new Date(start);
    while (cursor <= last) {
        const week: Contribution[] = [];
        for (let offset = 0; offset < 7; offset++) {
            const date = new Date(cursor);
            date.setDate(date.getDate() + offset);
            const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
            week.push(dayMap.get(key) ?? { date: key, level: 0, count: 0 });
        }
        weeks.push(week);
        cursor = new Date(cursor.getFullYear(), cursor.getMonth(), cursor.getDate() + 7);
    }

    return weeks;
}

export default async function GitHubContributions() {
    const data = await getContributions();
    if (!data || !data.days.length) return null;

    const weeks = buildWeeks(data.days);

    const monthLabels = weeks.map((week, index) => {
        const day = week.find(item => item.date.endsWith("-01"));
        return day ? (
            <span key={day.date} style={{ gridColumn: index + 1 }}>
                {new Date(`${day.date}T00:00:00`).toLocaleString("en", { month: "short" })}
            </span>
        ) : null;
    });

    return (
        <section className="github-contributions" aria-labelledby="github-contributions-title">
            <div className="github-contributions-header">
                <h2 id="github-contributions-title">
                    <strong>{data.total}</strong> contributions in {data.period}
                </h2>
                <a
                    href={config.social.github}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`${usernameFromUrl()} on GitHub`}
                >
                    <svg aria-hidden="true" viewBox="0 0 24 24">
                        <path
                            fill="currentColor"
                            d="M12 .9a11.1 11.1 0 0 0-3.51 21.63c.56.1.76-.24.76-.54v-2.08c-3.1.67-3.76-1.31-3.76-1.31-.5-1.28-1.24-1.62-1.24-1.62-1.01-.69.08-.68.08-.68 1.12.08 1.71 1.15 1.71 1.15 1 .1.67 2.08 3.32 1.58.1-.72.39-1.21.7-1.49-2.48-.28-5.08-1.24-5.08-5.52 0-1.22.44-2.22 1.15-3-.12-.28-.5-1.42.11-2.96 0 0 .94-.3 3.05 1.14a10.6 10.6 0 0 1 5.55 0c2.11-1.44 3.05-1.14 3.05-1.14.61 1.54.23 2.68.11 2.96.72.78 1.15 1.78 1.15 3 0 4.29-2.6 5.24-5.09 5.51.4.35.76 1.03.76 2.08v3.08c0 .3.2.65.77.54A11.1 11.1 0 0 0 12 .9Z"
                        />
                    </svg>
                    <span>{usernameFromUrl()}</span>
                    <span aria-hidden="true">↗</span>
                </a>
            </div>
            <div className="github-contributions-scroll">
                <fieldset
                    className="github-contributions-calendar"
                    aria-label={`Daily GitHub contributions in ${data.period}`}
                >
                    <div className="github-contributions-months" aria-hidden="true">
                        {monthLabels}
                    </div>
                    <div className="github-contributions-body">
                        <div className="github-contributions-weekdays" aria-hidden="true">
                            {dayLabels.map((label, index) => (
                                <span key={label}>
                                    {index % 2 === 1 && index < 6 ? label.slice(0, 3) : ""}
                                </span>
                            ))}
                        </div>
                        <GitHubContributionGrid weeks={weeks} />
                    </div>
                    <div
                        className="github-contributions-legend"
                        aria-label="Contribution levels: less to more"
                    >
                        <span>Less</span>
                        {[0, 1, 2, 3, 4].map(level => (
                            <i key={level} className={`github-contributions-day level-${level}`} />
                        ))}
                        <span>More</span>
                    </div>
                </fieldset>
            </div>
        </section>
    );
}

function usernameFromUrl() {
    return config.social.github.split("/").at(-1) ?? "GitHub";
}
