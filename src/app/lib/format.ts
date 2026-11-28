import { format } from "date-fns";

export const money = (value: unknown) => {
    const raw = String(value ?? 0);

    if (!/^-?\d+(\.\d+)?$/.test(raw)) {
        return "—";
    }

    const [
        whole,
        frac = ""
    ] = raw.split(".");

    return (
        "৳" +
        whole.replace(
            /\B(?=(\d{3})+(?!\d))/g,
            ","
        ) +
        "." +
        frac.padEnd(2, "0").slice(0, 2)
    );
};

export const date = (value: unknown) => {
    try {
        return format(
            new Date(String(value)),
            "dd MMM yyyy, HH:mm"
        );
    } catch {
        return "—";
    }
};