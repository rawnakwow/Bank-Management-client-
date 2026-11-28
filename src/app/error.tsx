"use client";

import { Button } from "@/components/ui/button";

export default function ErrorPage({
    reset
}: {
    reset: () => void;
}) {
    return (
        <div className="p-10">

            <h1 className="text-2xl font-semibold">
                Something went wrong
            </h1>

            <p className="my-4">
                Please try again. Check transaction history before retrying a financial action.
            </p>

            <Button onClick={reset}>
                Try again
            </Button>

        </div>
    );
}