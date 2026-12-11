import React from "react";

import Footer from "@/components/Footer";
import Header from "@/components/Header";
import type { ReactProps } from "@/types/types";

const Layout: React.FC<ReactProps> = ({ children }) => {
    return (
        <div className="min-h-screen">
            <Header />
            <div className="page-shell">
                <main id="main-content">{children}</main>
                <Footer />
            </div>
        </div>
    );
};

export default Layout;
