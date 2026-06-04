// tailwind.config.js
const { heroui } = require('@heroui/react')

/** @type {import('tailwindcss').Config} */
module.exports = {
    content: [
        '../components/**/*.{js,ts,jsx,tsx,mdx}',
        './src/**/*.{js,ts,jsx,tsx,mdx}',
        './app/**/*.{js,ts,jsx,tsx,mdx}',
        './node_modules/@heroui/theme/dist/**/*.{js,ts,jsx,tsx}',
    ],
    theme: {
        extend: {
            colors: {
                sushi: "#6CAF3C",
                mineral_green: "#466263",
                tea_green: "#D6F3C2",
                beryl_green: "#C9E5B5",
                barley_corn: "#A28A63",
                pampas: "#F7F6F2",
                mineshaft: "#2D2D2D",
                domino: "#99865F",
                success: "#6CAF3C",
                secondary: "#99865F",
                tuatara: "#2C2C2B",
                jumbo: "#71717A",
                alabaster: "#FCFCFC",
                woodsmoke: "#18181B",
                coral_red: "#FF383C",
                athens_gray: "#EBEBEC",
                shark: "#242626",
                dark_primary: "#0C0C0E",
                dark_secondary: "#202025",
                dark_border: "#A3A3A3",
                abbey: "#47474B"
            },
        },
    },
    darkMode: 'class',
    plugins: [
        heroui(),
        require('@tailwindcss/typography'),
    ],
}