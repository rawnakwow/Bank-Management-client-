import Link from "next/link";

export default function NotFound() {
    return (
        <main className="grid min-h-screen place-items-center p-8">
            <div className="text-center">

                <h1 className="text-5xl font-semibold">
                    404
                </h1>

                <p className="my-5 text-slate-600">
                    This page is not available.
                </p>

                <Link
                    className="text-bank-green underline"
                    href="/workspace"
                >
                    Return to workspace
                </Link>

            </div>
        </main>
    );
}