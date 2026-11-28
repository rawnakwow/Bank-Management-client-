import Link from "next/link";
import { Landmark } from "lucide-react";

export default function Brand({ light = false }: { light?: boolean }) {
    return (
        <Link href="/" aria-label="NexaBank home" className="inline-flex items-center gap-2.5">
            <span className={`flex size-10 items-center justify-center rounded-xl border ${
                light
                    ? "border-[#D4AF37]/35 bg-[#D4AF37]/10 text-[#E5C158]"
                    : "border-[#D4AF37]/30 bg-[#F7F0D7] text-[#047857]"
            }`}>
                <Landmark size={22} />
            </span>
            <span>
                <span className={`block text-lg font-extrabold tracking-tight ${
                    light ? "text-white" : "text-[#0A192F]"
                }`}>
                    NexaBank
                </span>
                <span className={`block text-[9px] font-bold uppercase tracking-[0.12em] ${
                    light ? "text-[#E5C158]" : "text-[#967116]"
                }`}>
                    Banking, simplified.
                </span>
            </span>
        </Link>
    );
}
