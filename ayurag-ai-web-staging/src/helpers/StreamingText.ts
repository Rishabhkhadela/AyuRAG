import { useEffect, useState, ReactNode } from "react";

export default function StreamingText({
    text,
    speed,
    disableAnimation = false,
    skipInitialAnimation = false,
    children,
    onTypingComplete
}: {
    text: string;
    speed?: number;
    disableAnimation?: boolean;
    skipInitialAnimation?: boolean;
    children?: (displayedText: string) => ReactNode;
    onTypingComplete?: () => void;
}) {
    const [displayedText, setDisplayedText] = useState(() => {
        if (disableAnimation || skipInitialAnimation) return text;
        return "";
    });
    const [currentIndex, setCurrentIndex] = useState(() => {
        if (disableAnimation || skipInitialAnimation) return text.length;
        return 0;
    });
    const [isVisible, setIsVisible] = useState(true);

    useEffect(() => {
        if (typeof document === "undefined") return;
        const handleVisibilityChange = () => setIsVisible(!document.hidden);
        document.addEventListener("visibilitychange", handleVisibilityChange);
        return () => document.removeEventListener("visibilitychange", handleVisibilityChange);
    }, []);

    useEffect(() => {
        // If animation is disabled or we reached the end, trigger completion. 
        // We ensure text.length > 0 so we don't trigger on initial empty state while waiting for stream.
        if (disableAnimation || (currentIndex >= text.length && text.length > 0)) {
            if (onTypingComplete) onTypingComplete();
        }
    }, [currentIndex, text.length, disableAnimation, onTypingComplete]);

    useEffect(() => {
        if (disableAnimation) {
            setDisplayedText(text);
            setCurrentIndex(text.length || 0);
            return;
        }

        if (currentIndex < text.length) {
            // If the tab is hidden, sync immediately to stay in line with the background fetch stream
            if (!isVisible) {
                setDisplayedText(text);
                setCurrentIndex(text.length);
                return;
            }

            const timeoutId = setTimeout(() => {
                setDisplayedText((prev) => prev + text[currentIndex]);
                setCurrentIndex((prev) => prev + 1);
            }, speed);
            return () => clearTimeout(timeoutId);
        }
    }, [currentIndex, text, speed, disableAnimation, isVisible]);

    // If text prop changes, sync without necessarily restarting
    useEffect(() => {
        if (disableAnimation) {
            setDisplayedText(text);
            setCurrentIndex(text.length);
            return;
        }

        // If target text changed (e.g. streaming update or final response)
        // Only reset if it's a completely different message or significantly shorter.
        // If it still starts with or contains our current displayed text, we just keep going.
        if (!text.startsWith(displayedText)) {
            // Check if this is a "minor" update (like the backend final response being trimmed)
            // or a "major" update (new message entirely).
            const isMinorUpdate = text.length > 0 && text.includes(displayedText.slice(0, 20).trim());

            if (!isMinorUpdate || text.length === 0) {
                setDisplayedText("");
                setCurrentIndex(0);
            } else {
                // If it's a minor update, we just stay where we are and let the 
                // animation continue from the current index if possible,
                // or just skip to the end if the index is now invalid.
                if (currentIndex > text.length) {
                    setDisplayedText(text);
                    setCurrentIndex(text.length);
                }
            }
        }
    }, [text, disableAnimation]);

    if (children) {
        return children(displayedText);
    }

    return displayedText as any;
}
