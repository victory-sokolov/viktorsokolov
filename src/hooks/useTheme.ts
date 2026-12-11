"use client";

import { useCallback, useEffect, useSyncExternalStore } from "react";

type Theme = "dark" | "light";

const STORAGE_KEY = "theme";
const THEME_EVENT = "themechange";

function getTheme(): Theme {
    return localStorage.getItem(STORAGE_KEY) === "light" ? "light" : "dark";
}

function applyTheme(theme: Theme) {
    document.documentElement.classList.toggle("light", theme === "light");
}

function subscribe(onStoreChange: () => void) {
    const handler = () => {
        onStoreChange();
    };

    window.addEventListener("storage", handler);
    window.addEventListener(THEME_EVENT, handler);

    return () => {
        window.removeEventListener("storage", handler);
        window.removeEventListener(THEME_EVENT, handler);
    };
}

function subscribeMounted() {
    return () => {};
}

export function useTheme() {
    const theme = useSyncExternalStore<Theme>(subscribe, getTheme, () => "dark");
    const mounted = useSyncExternalStore(
        subscribeMounted,
        () => true,
        () => false,
    );

    useEffect(() => {
        applyTheme(theme);
    }, [theme]);

    const toggleTheme = useCallback(() => {
        const newTheme = getTheme() === "dark" ? "light" : "dark";
        localStorage.setItem(STORAGE_KEY, newTheme);
        applyTheme(newTheme);
        window.dispatchEvent(new Event(THEME_EVENT));
    }, []);

    return {
        theme,
        toggleTheme,
        mounted,
    };
}
