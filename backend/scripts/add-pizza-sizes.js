import "../src/config/env.js";
import { prisma } from "../src/lib/prisma.js";

const SIZES = [
  { name: "Small", priceDelta: -300 },
  { name: "Medium", priceDelta: 0 },
  { name: "Large", priceDelta: 400 },
];

async function main() {
  const items = await prisma.menuItem.findMany({
    where: {
      restaurant: { slug: "cravely-kitchen" },
      category: { name: "Pizza" },
    },
    include: { customizationGroups: { include: { options: true } } },
  });

  if (!items.length) {
    console.log("No pizza items found");
    return;
  }

  for (const item of items) {
    const existing = item.customizationGroups.find((g) => /size/i.test(g.name));
    if (existing) {
      console.log(`Skip ${item.name}: size group already exists`);
      continue;
    }
    // eslint-disable-next-line no-await-in-loop
    await prisma.customizationGroup.create({
      data: {
        menuItemId: item.id,
        name: "Size",
        type: "SINGLE",
        isRequired: true,
        minSelect: 1,
        maxSelect: 1,
        options: { create: SIZES },
      },
    });
    console.log(`Added sizes: ${item.name}`);
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
