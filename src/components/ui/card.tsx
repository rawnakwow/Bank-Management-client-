import type {
    ComponentProps
} from "react";

import { cn } from "@/lib/utils";

export function Card({
    className,
    ...props
}: ComponentProps<"div">) {
    return (
        <div
            className={cn(
                "panel p-5 md:p-6",
                className
            )}
            {...props}
        />
    );
}

export function CardHeader({
    className,
    ...props
}: ComponentProps<"div">) {
    return (
        <div
            className={cn(
                "mb-4",
                className
            )}
            {...props}
        />
    );
}

export function CardTitle({
    className,
    ...props
}: ComponentProps<"h2">) {
    return (
        <h2
            className={cn(
                "text-lg font-semibold",
                className
            )}
            {...props}
        />
    );
}

export function CardContent({
    className,
    ...props
}: ComponentProps<"div">) {
    return (
        <div
            className={cn(
                "space-y-3",
                className
            )}
            {...props}
        />
    );
}