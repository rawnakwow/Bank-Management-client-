
import {
    notFound,
    redirect
} from "next/navigation";

import { actor } from "@/server/authorization";

import {
    nav,
    type Portal
} from "@/lib/navigation";

import PortalPage from "@/components/portal/portal-page";

export default async function Page({
    params
}: {
    params: Promise<{
        role: string;
        section: string;
    }>;
}) {

    const {
        role,
        section
    } = await params;

    const portal = role.toLowerCase();

    // Validate role and section.

    if (
        !Object.hasOwn(nav, portal) ||
        !nav[portal as Portal].some(
            item => item.section === section
        )
    ) {

        notFound();

    }

    // Verify current user.

    const user = await actor().catch(() => null);

    if (!user) {

        redirect("/login");

    }

    // Prevent cross-role access.

    if (user.role.toLowerCase() !== portal) {

        redirect("/workspace");

    }

    return (

        <PortalPage
            portal={portal as Portal}
            section={section}
        />

    );

}
