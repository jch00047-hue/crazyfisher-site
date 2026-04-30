// Fallback content used when VITE_API_URL is empty/unreachable (e.g. static demo).
// Mirrors the seed data so the public landing page works without a backend.
export const fallback = {
  profile: {
    name: "CrazyFisher",
    tagline: "Real tactics. Real talk. Stealth-variant streams across FB Gaming, Twitch, and YouTube.",
    heroQuote: "Three green lights in the smoke. By the time you see them, it's already too late.",
    statPrimary: "FB GAMING",
    statVibe: "HELLSPAWN",
    statDrop: "V1 LIVE",
    logoUrl: null,
    ogImageUrl: null,
  },
  links: [
    { platform: "facebook", url: "https://facebook.com/crazyfisher18/", order: 0, liveOverride: true },
    { platform: "twitch", url: "https://twitch.tv/crazyfisher18", order: 1, liveOverride: false },
    { platform: "youtube", url: "https://youtube.com/@CRazyfisher18", order: 2, liveOverride: false },
    { platform: "instagram", url: "https://instagram.com/crazyfisher18_julio/", order: 3, liveOverride: false },
    { platform: "discord", url: "https://discord.gg/NjjCBPH6Mx", order: 4, liveOverride: false },
  ],
  games: [
    { id: "1", name: "Rainbow Six Siege", tag: "tactical", order: 0 },
    { id: "2", name: "Escape from Tarkov", tag: "extraction", order: 1 },
    { id: "3", name: "Madden NFL", tag: "gridiron", order: 2 },
    { id: "4", name: "Mortal Kombat", tag: "finishers", order: 3 },
  ],
  schedule: [
    { id: 1, day: "Mon", time: "8:00 PM ET", label: "Tarkov grind", live: true },
    { id: 2, day: "Tue", time: "—", label: "Off / VOD review", live: false },
    { id: 3, day: "Wed", time: "9:00 PM ET", label: "Siege ranked", live: true },
    { id: 4, day: "Thu", time: "8:00 PM ET", label: "Variety night", live: true },
    { id: 5, day: "Fri", time: "10:00 PM ET", label: "Late drop", live: true },
    { id: 6, day: "Sat", time: "3:00 PM ET", label: "Long stream", live: true },
    { id: 7, day: "Sun", time: "—", label: "Family day", live: false },
  ],
  products: [
    { id: "p1", name: "Killface Tee",          category: "tee",     imageUrl: "./merch/merch-tee-killface.png",     price: 34.99, productUrl: null, order: 0, inStock: true },
    { id: "p2", name: "Hellspawn Hoodie",      category: "hoodie",  imageUrl: "./merch/merch-hoodie-killface.png",  price: 64.99, productUrl: null, order: 1, inStock: true },
    { id: "p3", name: "Trifocal Snapback",     category: "cap",     imageUrl: "./merch/merch-snapback.png",         price: 29.99, productUrl: null, order: 2, inStock: true },
    { id: "p4", name: "Field Kit Stickers",    category: "stickers",imageUrl: "./merch/merch-sticker-pack.png",     price: 9.99,  productUrl: null, order: 3, inStock: true },
    { id: "p5", name: "Stealth Variant Mug",   category: "drinkware",imageUrl: "",                                  price: 19.99, productUrl: null, order: 4, inStock: true },
    { id: "p6", name: "Toxic Glow Mousepad",   category: "desk",    imageUrl: "",                                  price: 24.99, productUrl: null, order: 5, inStock: true },
  ],
  shop: { isLive: false, primaryUrl: null, ctaLabel: "Shop All Merch" },
};
