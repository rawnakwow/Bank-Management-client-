import PublicNavbar from "@/components/layout/public-navbar";
import HeroCarousel from "@/components/home/hero-carousel";
import HomepageSections from "@/components/home/homepage-sections";

export default function Home() {
    return (
        <main className="overflow-hidden bg-[#F8F9FF] text-[#0B1C30]">
            <PublicNavbar />
            <HeroCarousel />
            <HomepageSections />
        </main>
    );
}
