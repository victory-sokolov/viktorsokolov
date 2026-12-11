"use client";

import { useState } from "react";
import type { FocusEvent, PointerEvent } from "react";

type Contribution = { date: string; level: number; count: number };

export default function GitHubContributionGrid({ weeks }: { weeks: Contribution[][] }) {
    const [activeDay, setActiveDay] = useState<Contribution | null>(null);
    const [tooltipPosition, setTooltipPosition] = useState<{ left: number; top: number } | null>(
        null,
    );

    function showTooltip(day: Contribution, left: number, top: number) {
        setActiveDay(day);
        setTooltipPosition({
            left: Math.max(8, Math.min(left + 16, window.innerWidth - 260)),
            top: Math.max(32, Math.min(top, window.innerHeight - 32)),
        });
    }

    function handlePointerMove(event: PointerEvent<HTMLSpanElement>, day: Contribution) {
        if (event.pointerType !== "touch") showTooltip(day, event.clientX, event.clientY);
    }

    function handleFocus(event: FocusEvent<HTMLSpanElement>, day: Contribution) {
        const bounds = event.currentTarget.getBoundingClientRect();
        showTooltip(day, bounds.left + bounds.width / 2, bounds.top);
    }

    return (
        <div className="github-contributions-chart">
            <div className="github-contributions-weeks">
                {weeks.map(week => (
                    <div className="github-contributions-week" key={week[0].date}>
                        {week.map(day => {
                            const date = new Date(`${day.date}T00:00:00Z`);
                            const formattedDate = date.toLocaleDateString("en-US", {
                                weekday: "long",
                                month: "long",
                                day: "numeric",
                                year: "numeric",
                                timeZone: "UTC",
                            });
                            const description = `${day.count} contributions on ${formattedDate}`;

                            return (
                                <span
                                    key={day.date}
                                    tabIndex={0}
                                    className={`github-contributions-day level-${day.level}`}
                                    aria-label={description}
                                    onPointerMove={event => handlePointerMove(event, day)}
                                    onPointerLeave={() => {
                                        setActiveDay(null);
                                        setTooltipPosition(null);
                                    }}
                                    onFocus={event => handleFocus(event, day)}
                                    onBlur={() => {
                                        setActiveDay(null);
                                        setTooltipPosition(null);
                                    }}
                                />
                            );
                        })}
                    </div>
                ))}
            </div>
            <p className="sr-only" aria-live="polite" aria-atomic="true">
                {activeDay &&
                    `${activeDay.count} contributions on ${new Date(`${activeDay.date}T00:00:00Z`).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric", timeZone: "UTC" })}`}
            </p>
            {activeDay && tooltipPosition && (
                <div
                    className="github-contributions-tooltip"
                    role="tooltip"
                    style={{ left: tooltipPosition.left, top: tooltipPosition.top }}
                >
                    {activeDay.count} contributions on{" "}
                    {new Date(`${activeDay.date}T00:00:00Z`).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        timeZone: "UTC",
                    })}
                </div>
            )}
        </div>
    );
}
