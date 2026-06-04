"use client";

import { Images } from "@/constants";
import { Button } from "@heroui/button";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import Image from "next/image";
import { useEffect, useState } from "react";

export default function ThemeToggle() {
    const { resolvedTheme, setTheme } = useTheme();
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    if (!mounted) return null;

    return (
        <Button
            isIconOnly
            disableRipple
            disableAnimation
            className="p-0 m-0 bg-transparent shadow-none min-w-0 w-max h-max"
            onPress={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}>
            {resolvedTheme === "dark" ?
                <Moon size={16} className="text-tuatara dark:text-white" />
                : <Sun size={16} className="text-tuatara dark:text-white" />}
        </Button>
    );
}