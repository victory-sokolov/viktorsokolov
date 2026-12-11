"use client";

import { useCallback, useState } from "react";
import type { FocusEvent, PointerEvent } from "react";

type Contribution = { date: string; level: number; count: number };

type TooltipPosition = { left: number; top: number };

type ShowTooltip = (day: Contribution, left: number, top: number) => void;

function formatFullDate(date: string) {
    return new Date(`${date}T00:00:00Z`).toLocaleDateString("en-US", {
        weekday: "long",
        month: "long",
        day: "numeric",
        year: "numeric",
        timeZone: "UTC",
    });
}

function formatShortDate(date: string) {
    return new Date(`${date}T00:00:00Z`).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        timeZone: "UTC",
    });
}

function ContributionDay({
    day,
    onShowTooltip,
    onHideTooltip,
}: {
    day: Contribution;
    onShowTooltip: ShowTooltip;
    onHideTooltip: () => void;
}) {
    const handlePointerMove = useCallback(
        (event: PointerEvent<HTMLTableCellElement>) => {
            if (event.pointerType !== "touch") onShowTooltip(day, event.clientX, event.clientY);
        },
        [day, onShowTooltip],
    );

    const handleFocus = useCallback(
        (event: FocusEvent<HTMLTableCellElement>) => {
            const bounds = event.currentTarget.getBoundingClientRect();
            onShowTooltip(day, bounds.left + bounds.width / 2, bounds.top);
        },
        [day, onShowTooltip],
    );

    return (
        <td
            tabIndex={0}
            className={`github-contributions-day level-${day.level}`}
            aria-label={`${day.count} contributions on ${formatFullDate(day.date)}`}
            onPointerMove={handlePointerMove}
            onPointerLeave={onHideTooltip}
            onFocus={handleFocus}
            onBlur={onHideTooltip}
        />
    );
}

export default function GitHubContributionGrid({ weeks }: { weeks: Contribution[][] }) {
    const [activeDay, setActiveDay] = useState<Contribution | null>(null);
    const [tooltipPosition, setTooltipPosition] = useState<TooltipPosition | null>(null);

    const showTooltip = useCallback<ShowTooltip>((day, left, top) => {
        setActiveDay(day);
        setTooltipPosition({
            left: Math.max(8, Math.min(left + 16, window.innerWidth - 260)),
            top: Math.max(32, Math.min(top, window.innerHeight - 32)),
        });
    }, []);

    const hideTooltip = useCallback(() => {
        setActiveDay(null);
        setTooltipPosition(null);
    }, []);

    return (
        <div className="github-contributions-chart">
            <table className="github-contributions-weeks" aria-label="Daily contributions">
                <tbody>
                    {weeks.map(week => (
                        <tr className="github-contributions-week" key={week[0].date}>
                            {week.map(day => (
                                <ContributionDay
                                    key={day.date}
                                    day={day}
                                    onShowTooltip={showTooltip}
                                    onHideTooltip={hideTooltip}
                                />
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
            <p className="sr-only" aria-live="polite" aria-atomic="true">
                {activeDay &&
                    `${activeDay.count} contributions on ${formatFullDate(activeDay.date)}`}
            </p>
            {activeDay && tooltipPosition && (
                <div
                    className="github-contributions-tooltip"
                    role="tooltip"
                    style={{ left: tooltipPosition.left, top: tooltipPosition.top }}
                >
                    {activeDay.count} contributions on {formatShortDate(activeDay.date)}
                </div>
            )}
        </div>
    );
}
