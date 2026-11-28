import type {
    ComponentProps
} from "react";

import { cn } from "@/lib/utils";

export function Input({
    className,
    ...props
}: ComponentProps<"input">) {
    return (
        <input
            className={cn(
                "focus:border-bank-gold focus-visible:ring-2 focus-visible:ring-bank-gold/20",
                className
            )}
            {...props}
        />
    );
}