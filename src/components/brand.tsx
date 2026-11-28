import Link from "next/link";
import { Landmark } from "lucide-react";

export default function Brand({ light = false }: { light?: boolean }) {
    return (
        <Link
            href="/"
            aria-label="NexaBank home"
            className="inline-flex shrink-0 items-center gap-2.5"
        >
            <span
                className={`flex size-10 items-center justify-center rounded-xl border shadow-sm ${
                    light
                        ? "border-white/15 bg-[#006C4E] text-white"
                        : "border-[#006C4E]/15 bg-gradient-to-br from-[#000D23] to-[#006C4E] text-white"
                }`}
            >
                <Landmark size={22} strokeWidth={2.2} />
            </span>
            <span className="leading-tight">
                <span
                    className={`block text-lg font-extrabold tracking-tight ${
                        light ? "text-white" : "text-[#000D23]"
                    }`}
                >
                    Nexa<span className={light ? "text-[#97F5CC]" : "text-[#006C4E]"}>Bank</span>
                </span>
                <span
                    className={`mt-0.5 block text-[9px] font-bold uppercase tracking-[0.14em] ${
                        light ? "text-[#B9D8CF]" : "text-[#64748B]"
                    }`}
                >
                    Excellence in banking
                </span>
            </span>
        </Link>
    );
}
