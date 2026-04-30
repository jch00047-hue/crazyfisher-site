import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { fallback } from "@/lib/fallback";
import { Header } from "@/components/sections/Header";
import { Hero } from "@/components/sections/Hero";
import { Marquee } from "@/components/sections/Marquee";
import { Platforms } from "@/components/sections/Platforms";
import { Rotation } from "@/components/sections/Rotation";
import { Spotlight } from "@/components/sections/Spotlight";
import { Lore } from "@/components/sections/Lore";
import { ScheduleSection } from "@/components/sections/Schedule";
import { Merch } from "@/components/sections/Merch";
import { StoreSetup } from "@/components/sections/StoreSetup";
import { Newsletter } from "@/components/sections/Newsletter";
import { Footer } from "@/components/sections/Footer";

function useLanding() {
  const profile = useQuery({
    queryKey: ["profile"],
    queryFn: () => api<typeof fallback.profile>("/api/public/profile").catch(() => fallback.profile),
  });
  const links = useQuery({
    queryKey: ["links"],
    queryFn: () => api<typeof fallback.links>("/api/public/links").catch(() => fallback.links),
  });
  const games = useQuery({
    queryKey: ["games"],
    queryFn: () => api<typeof fallback.games>("/api/public/games").catch(() => fallback.games),
  });
  const schedule = useQuery({
    queryKey: ["schedule"],
    queryFn: () => api<typeof fallback.schedule>("/api/public/schedule").catch(() => fallback.schedule),
  });
  const products = useQuery({
    queryKey: ["products"],
    queryFn: () => api<typeof fallback.products>("/api/public/products").catch(() => fallback.products),
  });
  const shop = useQuery({
    queryKey: ["shop"],
    queryFn: () => api<typeof fallback.shop>("/api/public/shop").catch(() => fallback.shop),
  });
  return {
    profile: profile.data ?? fallback.profile,
    links: links.data ?? fallback.links,
    games: games.data ?? fallback.games,
    schedule: schedule.data ?? fallback.schedule,
    products: products.data ?? fallback.products,
    shop: shop.data ?? fallback.shop,
  };
}

export function LandingPage() {
  const data = useLanding();
  const fb = data.links.find((l) => l.platform === "facebook");
  const fbUrl = fb?.url ?? "https://facebook.com/gaming/crazyfisher";
  const isLive = !!(fb?.liveOverride);

  return (
    <div className="bg-base text-white min-h-screen">
      <Header watchUrl={fbUrl} />
      <main>
        <Hero
          isLive={isLive}
          tagline={data.profile.tagline}
          heroQuote={data.profile.heroQuote}
          watchUrl={fbUrl}
          statPrimary={data.profile.statPrimary}
          statVibe={data.profile.statVibe}
          statDrop={data.profile.statDrop}
        />
        <Marquee />
        <Lore />
        <Platforms links={data.links} isLive={isLive} />
        <Rotation games={data.games} />
        <Spotlight fbUrl={fbUrl} />
        <ScheduleSection schedule={data.schedule} />
        <Merch products={data.products} shop={data.shop} />
        {!data.shop.isLive && <StoreSetup />}
        <Newsletter />
      </main>
      <Footer links={data.links} />
    </div>
  );
}
