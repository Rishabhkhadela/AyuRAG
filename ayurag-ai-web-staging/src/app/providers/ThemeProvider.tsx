"use client";

import { HeroUIProvider, ToastProvider } from "@heroui/react";
import { ThemeProvider as NextThemesProvider } from "next-themes";

export function ThemeProvider({ children }: { children: React.ReactNode }) {
    return (
        <NextThemesProvider attribute="class" defaultTheme="system">
            <HeroUIProvider>
                <ToastProvider placement="top-right"
                    toastProps={{
                        radius: "full",
                        classNames: {
                            base: "bg-white dark:bg-abbey text-tuatara dark:text-white shadow-lg border-none rounded-full px-4 py-[15px]",
                            title: "font-semibold text-sm",
                            description: "text-sm opacity-80",
                        },
                    }} />
                {children}
            </HeroUIProvider>
        </NextThemesProvider>
    );
}
