import "../src/config/env.js";
import { prisma } from "../src/lib/prisma.js";
import fs from "fs";

const def = JSON.parse(fs.readFileSync(new URL("./cravely_kitchen.json", import.meta.url)));

async function main() {
  const existing = await prisma.restaurant.findUnique({ where: { slug: def.slug } });
  if (existing) {
    console.log("CRAVELY Kitchen already exists, skipping");
    return;
  }

  const ownerUser = await prisma.user.findUnique({ where: { email: def.ownerEmail } });
  const owner = ownerUser
    ? await prisma.restaurantOwner.findUnique({ where: { userId: ownerUser.id } })
    : null;

  const restaurant = await prisma.restaurant.create({
    data: {
      ownerId: owner?.id,
      name: def.name,
      slug: def.slug,
      description: def.description,
      image: def.image,
      coverImage: def.coverImage,
      address: def.address,
      city: def.city,
      area: def.area,
      phone: def.phone,
      cuisine: def.cuisine,
      priceRange: def.priceRange,
      deliveryFee: def.deliveryFee,
      minOrder: def.minOrder,
      deliveryMinMinutes: def.deliveryMinMinutes,
      deliveryMaxMinutes: def.deliveryMaxMinutes,
      openingTime: def.openingTime,
      closingTime: def.closingTime,
      isApproved: true,
      isActive: true,
    },
  });

  const categoryIds = new Map();
  let sortOrder = 0;
  for (const name of def.categories) {
    const category = await prisma.menuCategory.create({
      data: { restaurantId: restaurant.id, name, sortOrder },
    });
    categoryIds.set(name, category.id);
    sortOrder += 1;
  }

  for (const item of def.items) {
    const { customizations, category, ...rest } = item;
    await prisma.menuItem.create({
      data: {
        ...rest,
        restaurantId: restaurant.id,
        categoryId: categoryIds.get(category),
        customizationGroups: customizations
          ? {
              create: customizations.map((group) => ({
                name: group.name,
                type: group.type,
                isRequired: group.isRequired,
                minSelect: group.minSelect,
                maxSelect: group.maxSelect,
                options: { create: group.options },
              })),
            }
          : undefined,
      },
    });
  }

  console.log("CRAVELY Kitchen seeded");
}

main()
  .catch((e) => { console.error(e); process.exitCode = 1; })
  .finally(async () => { await prisma.$disconnect(); });
