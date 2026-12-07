import { prisma } from "../lib/prisma.js";

/**
 * Human friendly, unique-ish order reference e.g. CRV-8F3K2M.
 * Collisions are retried by the caller through the unique index.
 */
export function generateOrderNumber() {
  const alphabet = "0123456789ABCDEFGHJKLMNPQRSTUVWXYZ";
  let code = "";
  for (let index = 0; index < 6; index += 1) {
    code += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return `CRV-${code}`;
}

export function slugify(value) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export async function uniqueSlug(name, ignoreRestaurantId) {
  const base = slugify(name) || "restaurant";
  let candidate = base;
  let suffix = 1;

  // eslint-disable-next-line no-await-in-loop
  while (
    await prisma.restaurant.findFirst({
      where: {
        slug: candidate,
        ...(ignoreRestaurantId ? { id: { not: ignoreRestaurantId } } : {}),
      },
      select: { id: true },
    })
  ) {
    suffix += 1;
    candidate = `${base}-${suffix}`;
  }

  return candidate;
}

export function pagination(query) {
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(query.limit) || 12));
  return { page, limit, skip: (page - 1) * limit, take: limit };
}
