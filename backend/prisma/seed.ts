import { PrismaClient } from "@prisma/client";
import { buildSeedSnapshot } from "../src/db/seedData.js";

const prisma = new PrismaClient();

async function main() {
  const seed = buildSeedSnapshot(10);

  for (const user of seed.users) {
    await prisma.user.upsert({
      where: { email: user.email },
      update: {},
      create: user,
    });
  }

  for (const cat of seed.categories) {
    await prisma.category.upsert({
      where: { slug: cat.slug },
      update: { name: cat.name, description: cat.description, imageUrl: cat.imageUrl, sortOrder: cat.sortOrder },
      create: cat,
    });
  }

  for (const prod of seed.products) {
    await prisma.product.upsert({
      where: { slug: prod.slug },
      update: { name: prod.name, basePricePaise: prod.basePricePaise },
      create: prod,
    });
  }

  for (const des of seed.designs) {
    await prisma.design.upsert({
      where: { id: des.id },
      update: {},
      create: des,
    });
  }

  for (const variant of seed.variants) {
    await prisma.productVariant.upsert({
      where: { sku: variant.sku },
      update: {},
      create: variant,
    });
  }

  for (const mapping of seed.podMappings) {
    await prisma.pODMapping.upsert({
      where: {
        variantId_provider: {
          variantId: mapping.variantId,
          provider: mapping.provider,
        },
      },
      update: {},
      create: mapping,
    });
  }

  for (const coupon of seed.coupons) {
    await prisma.coupon.upsert({
      where: { code: coupon.code },
      update: {},
      create: coupon,
    });
  }

  for (const review of seed.reviews) {
    await prisma.review.upsert({
      where: { id: review.id },
      update: {},
      create: review,
    });
  }

  console.log("PostgreSQL seed complete:", {
    users: seed.users.length,
    categories: seed.categories.length,
    products: seed.products.length,
    variants: seed.variants.length,
    podMappings: seed.podMappings.length,
  });
}

main()
  .catch((err) => {
    console.error("Seed error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
