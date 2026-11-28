
import { actor } from "@/server/authorization";

import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function Workspace() {

    const user = await actor().catch(() => null);

    if (!user) {

        redirect("/login");

    }

    redirect(
        `/${user.role.toLowerCase()}/dashboard`
    );

}
