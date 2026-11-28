
import Brand from "@/components/brand";

import LoginForm from "@/components/forms/login-form";

import { ShieldCheck } from "lucide-react";

export default function Login() {

    const googleEnabled = Boolean(
        process.env.AUTH_GOOGLE_ID &&
        process.env.AUTH_GOOGLE_SECRET
    );

    return (

        <main className="grid min-h-screen lg:grid-cols-2">

            <section className="relative hidden flex-col justify-between overflow-hidden bg-bank-navy p-14 text-white lg:flex">

                <Brand light/>

                <div className="relative z-10">

                    <p className="mb-5 text-xs font-bold tracking-[.2em] text-bank-mint">
                        BANKING, SIMPLIFIED.
                    </p>

                    <h1 className="max-w-lg text-6xl font-semibold leading-tight tracking-tight">
                        Your next chapter starts here.
                    </h1>

                    <p className="mt-5 max-w-sm text-lg text-slate-300">
                        All your finances. One thoughtful, secure experience.
                    </p>

                    <div className="mt-10 max-w-sm rounded-2xl border border-white/20 bg-white/10 p-6">

                        <p className="text-sm text-slate-300">
                            A better way to bank
                        </p>

                        <p className="mt-2 text-3xl font-semibold">
                            Clarity. Control.
                        </p>

                        <ShieldCheck
                            className="mt-5 text-bank-mint"
                            size={32}
                        />

                    </div>

                </div>

                <p className="text-sm text-slate-300">
                    Educational banking simulation
                </p>

                <div className="absolute -bottom-56 -right-56 size-[700px] rounded-full border-[100px] border-white/5"/>

            </section>

            <section className="flex items-center justify-center bg-white p-6 md:p-12">

                <div className="w-full max-w-md">

                    <div className="mb-8 lg:hidden">
                        <Brand/>
                    </div>

                    <p className="eyebrow">
                        Secure account access
                    </p>

                    <h2 className="mt-3 text-4xl font-semibold tracking-tight">
                        Welcome back.
                    </h2>

                    <p className="mb-8 mt-3 text-slate-500">
                        Sign in to your NexaBank workspace.
                    </p>

                    <LoginForm
                        googleEnabled={googleEnabled}
                    />

                </div>

            </section>

        </main>

    );

}
