'use client';
import { Select, SelectItem } from "@heroui/react";
import { useTheme } from "next-themes";

export default function GeneralTab() {
    const { theme, setTheme } = useTheme();

    return (
        <section className="flex flex-col space-y-5 mt-10">
            {/* Appearance */}
            <Select
                className="max-w-xs"
                label="Appearance"
                labelPlacement={"outside"}
                placeholder="Select an Appearance"
                variant='bordered'
                radius='md'
                size='md'
                classNames={{
                    label: "!text-tuatara dark:!text-white !font-medium !text-sm",
                    trigger: "border border-domino text-domino dark:bg-dark_border/15 dark:border-dark_border dark:text-dark_border dark:hover:border-sushi dark:focus-within:border-sushi",
                    value: "text-domino",
                    popoverContent: "font-normal text-sm !text-domino",
                }}
                selectedKeys={[theme || "system"]}
                onSelectionChange={(keys) => {
                    const value = Array.from(keys)[0] as string;
                    setTheme(value);
                }}            >
                <SelectItem key="light">Light</SelectItem>
                <SelectItem key="dark">Dark</SelectItem>
                <SelectItem key="system">System</SelectItem>
            </Select>

            {/* Language */}
            {/* <Select
                className="max-w-xs"
                label="Language"
                labelPlacement={"outside"}
                placeholder="Select a Language"
                variant='bordered'
                radius='md'
                size='md'
                classNames={{
                    label: "!text-tuatara dark:!text-white !font-medium !text-sm",
                    trigger: "border border-domino text-domino dark:bg-dark_border/15 dark:border-dark_border dark:text-dark_border dark:hover:border-sushi dark:focus-within:border-sushi",
                    value: "text-domino",
                    popoverContent: "font-normal text-sm !text-domino",
                }}
                defaultSelectedKeys={["english"]}
            >
                <SelectItem key="english">English</SelectItem>
                <SelectItem key="hindi">Hindi</SelectItem>
            </Select> */}

            {/* Spoken Language */}
            {/* <Select
                className="max-w-xs"
                label="Spoken Language"
                labelPlacement={"outside"}
                placeholder="Select a Spoken Language"
                variant='bordered'
                radius='md'
                size='md'
                classNames={{
                    label: "!text-tuatara dark:!text-white !font-medium !text-sm",
                    trigger: "border border-domino text-domino dark:bg-dark_border/15 dark:border-dark_border dark:text-dark_border dark:hover:border-sushi dark:focus-within:border-sushi",
                    value: "text-domino",
                    popoverContent: "font-normal text-sm !text-domino",
                }}
                defaultSelectedKeys={["auto"]}
            >
                <SelectItem key="auto">Auto-detect</SelectItem>
                <SelectItem key="en-US">English (US)</SelectItem>
                <SelectItem key="en-IN">English (India)</SelectItem>
            </Select> */}
        </section>
    );
}
