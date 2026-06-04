import "./globals.css";
import type { Metadata } from "next";
import { ThemeProvider } from "./providers/ThemeProvider";
import { Urbanist } from "next/font/google";
import FullScreenModal from "@/components/modals/FullScreenModal";
import StoreProvider from "./providers/StoreProviders";

const urbanist = Urbanist({
    subsets: ["latin"],
    variable: "--font-urbanist",
    display: "swap",
});

export const metadata: Metadata = {
    title: "Ayurag AI",
    description: "Ayurag AI",
    icons: {
        icon: "/ayurag_logo.svg",
    },
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html suppressHydrationWarning lang="en">
            <body suppressHydrationWarning className={`antialiased ${urbanist.className}`}>
                <ThemeProvider>
                    <StoreProvider>
                        {children}
                    </StoreProvider>
                </ThemeProvider>
                <FullScreenModal />
            </body>
        </html>
    );
}