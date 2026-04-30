import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const adminEmail = process.env.ADMIN_EMAIL ?? "owner@example.com";
  const adminPassword = process.env.ADMIN_PASSWORD ?? "ChangeThisOnFirstLogin!";
  const passwordHash = await bcrypt.hash(adminPassword, 12);

  await prisma.user.upsert({
    where: { email: adminEmail },
    create: { email: adminEmail, passwordHash, role: "admin" },
    update: {},
  });

  await prisma.profile.upsert({
    where: { id: 1 },
    create: {
      id: 1,
      name: "CrazyFisher",
      tagline: "Toxic-green gaming, fish-skeleton energy. Stream me on FB Gaming.",
      heroQuote: "Tap in. Watch me cook. No filter, no excuses.",
      statPrimary: "FB GAMING",
      statVibe: "TOXIC GREEN",
      statDrop: "MERCH SOON",
      seoTitle: "CrazyFisher — Live on FB Gaming",
      seoDesc: "Streamer CrazyFisher: Facebook Gaming, Twitch, YouTube, Instagram.",
    },
    update: {},
  });

  const links = [
    { platform: "facebook", url: "https://facebook.com/crazyfisher18", order: 0, liveOverride: false },
    { platform: "twitch", url: "https://twitch.tv/crazyfisher18", order: 1, liveOverride: false },
    { platform: "youtube", url: "https://youtube.com/@CRazyfisher18", order: 2, liveOverride: false },
    { platform: "instagram", url: "https://instagram.com/crazyfisher18_julio", order: 3, liveOverride: false },
    { platform: "discord", url: "https://discord.gg/NjjCBPH6Mx", order: 4, liveOverride: false },
  ];
  for (const l of links) {
    await prisma.link.upsert({
      where: { platform: l.platform },
      create: l,
      update: l,
    });
  }

  const games = [
    { name: "Escape from Tarkov", tag: "extraction" },
    { name: "Rainbow Six Siege", tag: "tactical" },
    { name: "Call of Duty: Warzone", tag: "battle royale" },
    { name: "Apex Legends", tag: "hero shooter" },
    { name: "Marvel Rivals", tag: "6v6" },
    { name: "Helldivers 2", tag: "co-op chaos" },
  ];
  // wipe + reseed for idempotency
  await prisma.game.deleteMany({});
  for (let i = 0; i < games.length; i++) {
    await prisma.game.create({ data: { ...games[i], order: i } });
  }

  const schedule = [
    { day: "Mon", time: "8:00 PM ET", label: "Tarkov grind", live: true },
    { day: "Tue", time: "—", label: "Off / VOD review", live: false },
    { day: "Wed", time: "9:00 PM ET", label: "Siege ranked", live: true },
    { day: "Thu", time: "8:00 PM ET", label: "Variety night", live: true },
    { day: "Fri", time: "10:00 PM ET", label: "Late drop", live: true },
    { day: "Sat", time: "3:00 PM ET", label: "Long stream", live: true },
    { day: "Sun", time: "—", label: "Family day", live: false },
  ];
  for (const s of schedule) {
    await prisma.schedule.upsert({
      where: { day: s.day },
      create: s,
      update: s,
    });
  }

  const products = [
    { name: "CrazyFisher Hoodie", category: "hoodie", imageUrl: "/uploads/seed-hoodie.svg" },
    { name: "Toxic Mousepad", category: "mousepad", imageUrl: "/uploads/seed-mousepad.svg" },
    { name: "Skull Tee", category: "tee", imageUrl: "/uploads/seed-tee.svg" },
    { name: "Fish-Skel Snapback", category: "cap", imageUrl: "/uploads/seed-cap.svg" },
    { name: "Sticker Pack", category: "sticker", imageUrl: "/uploads/seed-sticker.svg" },
    { name: "Glow Beanie", category: "beanie", imageUrl: "/uploads/seed-beanie.svg" },
  ];
  await prisma.product.deleteMany({});
  for (let i = 0; i < products.length; i++) {
    await prisma.product.create({
      data: { ...products[i], order: i, inStock: true, price: null },
    });
  }

  await prisma.shopSettings.upsert({
    where: { id: 1 },
    create: { id: 1, isLive: false, primaryUrl: null, ctaLabel: "Shop All Merch" },
    update: {},
  });

  // ── MerchProduct seed (only when Printful is not configured) ────────────────
  if (!process.env.PRINTFUL_API_KEY) {
    // Sizes for apparel
    const apparelSizes = ["S", "M", "L", "XL", "2XL"];

    const sampleProducts = [
      {
        printfulSyncProductId: 90001,
        title: "Killface Tee \u2014 Stealth Variant",
        slug: "killface-tee-stealth-variant",
        basePrice: 34.99,
        thumbnailUrl: "/uploads/merch-tee-killface.png",
        variants: apparelSizes.map((size, i) => ({
          printfulSyncVariantId: 9001000 + i,
          printfulVariantId: 9001000 + i,
          sku: `CF-TEE-${size}`,
          name: `Killface Tee — Stealth / ${size}`,
          size,
          color: "Black",
          retailPrice: 34.99,
          imageUrl: "/uploads/merch-tee-killface.png",
        })),
      },
      {
        printfulSyncProductId: 90002,
        title: "Hellspawn Pullover Hoodie",
        slug: "hellspawn-pullover-hoodie",
        basePrice: 64.99,
        thumbnailUrl: "/uploads/merch-hoodie-killface.png",
        variants: apparelSizes.map((size, i) => ({
          printfulSyncVariantId: 9002000 + i,
          printfulVariantId: 9002000 + i,
          sku: `CF-HOOD-${size}`,
          name: `Hellspawn Pullover Hoodie / ${size}`,
          size,
          color: "Black",
          retailPrice: 64.99,
          imageUrl: "/uploads/merch-hoodie-killface.png",
        })),
      },
      {
        printfulSyncProductId: 90003,
        title: "Sticker Pack \u2014 Field Kit",
        slug: "sticker-pack-field-kit",
        basePrice: 9.99,
        thumbnailUrl: "/uploads/merch-sticker-pack.png",
        variants: [
          {
            printfulSyncVariantId: 9003001,
            printfulVariantId: 9003001,
            sku: "CF-STICKER-PACK",
            name: "Sticker Pack \u2014 Field Kit",
            size: "One Size",
            color: "",
            retailPrice: 9.99,
            imageUrl: "/uploads/merch-sticker-pack.png",
          },
        ],
      },
      {
        printfulSyncProductId: 90004,
        title: "Trifocal Snapback",
        slug: "trifocal-snapback",
        basePrice: 29.99,
        thumbnailUrl: "/uploads/merch-snapback.png",
        variants: [
          {
            printfulSyncVariantId: 9004001,
            printfulVariantId: 9004001,
            sku: "CF-SNAP-OS",
            name: "Trifocal Snapback / One Size",
            size: "One Size",
            color: "Black",
            retailPrice: 29.99,
            imageUrl: "/uploads/merch-snapback.png",
          },
        ],
      },
    ];

    for (let pi = 0; pi < sampleProducts.length; pi++) {
      const sp = sampleProducts[pi];
      const { variants, ...productData } = sp;

      const dbProduct = await prisma.merchProduct.upsert({
        where: { printfulSyncProductId: productData.printfulSyncProductId },
        create: {
          ...productData,
          currency: "USD",
          isPublished: true,
          sortOrder: pi,
        },
        update: {
          title: productData.title,
          thumbnailUrl: productData.thumbnailUrl,
          isPublished: true,
          sortOrder: pi,
        },
      });

      for (const v of variants) {
        await prisma.merchVariant.upsert({
          where: { printfulSyncVariantId: v.printfulSyncVariantId },
          create: { ...v, productId: dbProduct.id, currency: "USD", inStock: true },
          update: { name: v.name, retailPrice: v.retailPrice, inStock: true },
        });
      }
    }
    console.log("   merch: seeded 4 sample products (Printful not configured)");
  }

  console.log("\u2705 seeded.");
  console.log(`   admin: ${adminEmail} / ${adminPassword}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
