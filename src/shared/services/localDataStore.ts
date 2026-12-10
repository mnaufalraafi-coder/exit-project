
const REQUESTS_KEY = "exit_requests_v1";
const ACTIVITY_KEY = "exit_activity_v1";

export function readLocalList<T>(key: string, fallback: T[]): T[] {
    if (typeof window === "undefined") return fallback;

    try {
        const stored = window.localStorage.getItem(key);

        if (stored === null) {
            window.localStorage.setItem(key, JSON.stringify(fallback));
            return fallback;
        }

        const parsed: unknown = JSON.parse(stored);
        return Array.isArray(parsed) ? (parsed as T[]) : fallback;
    } catch {
        return fallback;
    }
}

export function writeLocalList<T>(key: string, items: T[]): void {
    if (typeof window === "undefined") return;

    window.localStorage.setItem(key, JSON.stringify(items));
    window.dispatchEvent(new Event("exit-data-updated"));
}

export const localDataKeys = {
    requests: REQUESTS_KEY,
    activity: ACTIVITY_KEY,
};
