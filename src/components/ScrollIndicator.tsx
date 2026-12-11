"use client";

import { useCallback, useEffect, useState } from "react";

export const ScrollIndicator = () => {
    const [progress, setProgress] = useState<number>(0);

    const updateProgressIndicator = useCallback(() => {
        const winScroll = document.body.scrollTop || document.documentElement.scrollTop;
        // Full height
        const height =
            document.documentElement.scrollHeight - document.documentElement.clientHeight;
        // Percentage scrolled
        const scrolledPercentage = (winScroll / height) * 100;
        setProgress(scrolledPercentage);
    }, []);

    useEffect(() => {
        const frame = requestAnimationFrame(updateProgressIndicator);
        window.addEventListener("scroll", updateProgressIndicator, { passive: true });
        return () => {
            cancelAnimationFrame(frame);
            window.removeEventListener("scroll", updateProgressIndicator);
        };
    }, [updateProgressIndicator]);

    return (
        <div
            className="absolute bottom-0 left-0 h-0.75 transition-all duration-500 ease-[cubic-bezier(0.075,0.82,0.165,1)]"
            style={{
                width: `${progress}%`,
                background:
                    "linear-gradient(60deg, hsl(224, 85%, 66%), hsl(269, 85%, 66%), hsl(314, 85%, 66%), hsl(359, 85%, 66%), hsl(44, 85%, 66%), hsl(89, 85%, 66%), hsl(134, 85%, 66%), hsl(179, 85%, 66%))",
            }}
        />
    );
};
