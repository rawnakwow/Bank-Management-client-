import type { Metadata } from "next";

import "./globals.css";

import StoreProvider from "@/redux/provider";

import { Toaster } from "sonner";

export const metadata: Metadata = {
    title: "NexaBank | Banking, simplified.",
    description: "Simulated digital banking management system"
};

export default function RootLayout({
    children
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="en">
            <body>
                <StoreProvider>
                    {children}

                    <Toaster
                        richColors
                        position="top-right"
                    />
                </StoreProvider>
            </body>
        </html>
    );
}