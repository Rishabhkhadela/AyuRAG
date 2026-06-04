import { DateValue, getLocalTimeZone } from "@internationalized/date";

export function formatDate(value: DateValue | null): string | null {
    if (!value) return null;
    const d = value.toDate(getLocalTimeZone());
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
}