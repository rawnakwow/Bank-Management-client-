import * as React from "react";

import { Slot } from "@radix-ui/react-slot";

import {
    cva,
    type VariantProps
} from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
    "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors disabled:opacity-50",

    {
        variants: {
            variant: {
                default:
                    "border border-[#D4AF37]/20 bg-bank-green text-white shadow-[0_6px_16px_rgba(4,120,87,0.13)] hover:bg-bank-green-dark",

                outline:
                    "border border-[#D4AF37]/30 bg-white text-bank-navy hover:border-[#D4AF37] hover:bg-bank-gold-soft",

                destructive:
                    "bg-red-700 text-white hover:bg-red-800",

                ghost:
                    "text-bank-navy hover:bg-bank-gold-soft"
            }
        },

        defaultVariants: {
            variant: "default"
        }
    }
);

export function Button({
    className,
    variant,
    asChild = false,
    ...props
}: React.ComponentProps<"button"> &
    VariantProps<typeof buttonVariants> & {
        asChild?: boolean;
    }) {
    const Comp = asChild
        ? Slot
        : "button";

    return (
        <Comp
            className={cn(
                buttonVariants({ variant }),
                className
            )}
            {...props}
        />
    );
}