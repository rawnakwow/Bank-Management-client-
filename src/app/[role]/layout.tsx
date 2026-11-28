
import type { ReactNode } from "react";

import { actor } from "@/server/authorization";

import {
    notFound,
    redirect
} from "next/navigation";

import DashboardShell from "@/components/layout/dashboard-shell";

import {
    nav,
    type Portal
} from "@/lib/navigation";

export const dynamic = "force-dynamic";

export default async function RoleLayout({
    children,
    params
}: {
    children: ReactNode;

    params: Promise<{
        role: string;
    }>;
}) {

    const { role } = await params;

    const portal = role.toLowerCase();

    // Validate requested portal.

    if (!Object.hasOwn(nav, portal)) {
        notFound();
    }

    // Verify authentication.

    const user = await actor().catch(() => null);

    if (!user) {
        redirect("/login");
    }

    // Verify database role.

    if (user.role.toLowerCase() !== portal) {
        redirect("/workspace");
    }

    return (

        <DashboardShell
            portal={portal as Portal}
            name={user.name}
            userId={user.id}
        >

            {children}

        </DashboardShell>

    );

}
