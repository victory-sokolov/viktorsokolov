"use client";

import type { ReactProps } from "@/types/types";
import React from "react";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import { usePathname } from "next/navigation";

const Layout: React.FC<ReactProps> = ({ children }) => {
    const isHomePage = usePathname() === "/";

    return (
        <div className="min-h-screen">
            <Header />
            <div className="page-shell">
                <main id="main-content">
                    {isHomePage && <Hero />}
                    {children}
                </main>
                <Footer />
            </div>
        </div>
    );
};

export default Layout;
